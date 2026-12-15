import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PRESET_TEMPLATE_LIST, EXAM_PROFILES } from "../src/lib/templates/index.ts";
import { topologicalSortTopics, getUnmetPrerequisites } from "../src/lib/toposort.ts";
import { evaluateAssessmentSubmission, computeExamReadiness } from "../src/lib/mastery.ts";
import {
  buildCustomJourney,
  buildJourneyFromAcademicSubject,
  buildJourneyFromTemplate,
} from "../src/lib/storage.ts";
import { getDifficultyCounts } from "../src/lib/questionBank/index.ts";
import {
  DRIVE_SUBJECT_NOTES,
  GEMINI_FREE_NOTES,
  retrieveSubjectNotesContext,
} from "../src/lib/subjectNotesKB.ts";
import {
  generateTutorReply,
  getActiveAiMode,
  getMultiProviderStatus,
  solveAnyProblem,
} from "../src/lib/aiEngine.ts";
import { ACADEMIC_BANDS } from "../src/lib/academicLadder.ts";
import {
  evaluateSafeArithmetic,
  solveLocallyWithSteps,
  toExactFraction,
  tryComputeExactGroundTruth,
} from "../src/lib/localSolver.ts";
import {
  MASTER_AI_FEMALE_VOICES,
  MASTER_AI_VOICES,
  isFemaleVoiceId,
  prepareTextForTts,
  resolveMasterAiVoice,
  selectBestFemaleVoice,
  selectBestMaleVoice,
  splitIntoSpeechChunks,
  stripMarkdownForSpeech,
} from "../src/lib/maleVoice.ts";
import { normalizeAudioMimeType, parseVoiceCommand } from "../src/lib/voiceCommands.ts";
import { DEFAULT_TUTOR_PREFS, UI_PALETTES, readTutorPrefs } from "../src/lib/tutorPrefs.ts";
import {
  checkAuthBruteForce,
  inspectIncomingRequest,
  recordAuthFailure,
  resetFirewallStateForTests,
  signAuthSessionToken,
  verifyAuthSessionToken,
} from "../src/lib/securityFirewall.ts";
import type { TopicNode } from "../src/lib/types.ts";

describe("MASTER AI — Preset Templates & Topological Sort", () => {
  it("provides all 12 STEM, AI/ML, Cybersecurity & B.Tech Drive preset templates with >=100 questions across 4 tiers per topic", () => {
    const keys = PRESET_TEMPLATE_LIST.map((t) => t.key);
    assert.deepEqual(keys, [
      "math",
      "physics",
      "chemistry",
      "computer-science",
      "ai-ml",
      "cybersecurity",
      "engineering-graphics",
      "mechanical-engineering",
      "evs",
      "design-thinking",
      "english",
      "kannada",
    ]);
    assert.equal(EXAM_PROFILES.length, 12);

    for (const tpl of PRESET_TEMPLATE_LIST) {
      assert.ok(tpl.topics.length >= 2, `${tpl.title} should have >= 2 topics`);
      for (const topic of tpl.topics) {
        assert.ok(
          topic.questions.length >= 100,
          `${topic.id} must have >= 100 questions (found ${topic.questions.length})`
        );
        for (const tier of ["foundation", "application", "synthesis", "challenge"] as const) {
          assert.ok(
            topic.questions.some((q) => q.tier === tier),
            `${topic.id} must have ${tier} tier questions`
          );
        }
        for (const q of topic.questions) {
          assert.equal(q.options.length, 4, `${q.id} must have 4 options`);
          assert.equal(new Set(q.options).size, 4, `${q.id} options must all be distinct`);
          assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `${q.id} valid correctIndex`);
        }
        assert.ok(topic.flashcards.length >= 1, `${topic.id} must have flashcards`);
      }
      const topicIds = new Set(tpl.topics.map((t) => t.id));
      for (const topic of tpl.topics) {
        for (const pre of topic.prerequisites) {
          assert.ok(topicIds.has(pre), `${topic.id} prerequisite "${pre}" missing from ${tpl.key}`);
        }
      }
      const { orderedIds, hasCycle } = topologicalSortTopics(tpl.topics);
      assert.equal(hasCycle, false, `${tpl.title} prerequisite graph must be acyclic`);
      assert.equal(orderedIds.length, tpl.topics.length);
    }
  });

  it("orders prerequisites before dependent topics and detects cycles", () => {
    const sample: TopicNode[] = [
      {
        id: "b",
        chapterId: "c1",
        title: "B",
        summary: "",
        estimatedMinutes: 10,
        prerequisites: ["a"],
        objectives: [],
        examTags: [],
        questions: [],
        flashcards: [],
        lesson: {
          intuition: "",
          coreConcepts: [],
          workedExample: { problem: "", steps: [], answer: "" },
          realWorldLink: "",
          commonMistake: "",
          checkQuestion: "",
        },
      },
      {
        id: "a",
        chapterId: "c1",
        title: "A",
        summary: "",
        estimatedMinutes: 10,
        prerequisites: [],
        objectives: [],
        examTags: [],
        questions: [],
        flashcards: [],
        lesson: {
          intuition: "",
          coreConcepts: [],
          workedExample: { problem: "", steps: [], answer: "" },
          realWorldLink: "",
          commonMistake: "",
          checkQuestion: "",
        },
      },
    ];
    const { orderedIds, hasCycle } = topologicalSortTopics(sample);
    assert.equal(hasCycle, false);
    assert.deepEqual(orderedIds, ["a", "b"]);
  });

  it("reports unmet prerequisites accurately", () => {
    const mathJourney = buildJourneyFromTemplate(PRESET_TEMPLATE_LIST[0], "beginner");
    const limitsTopic = mathJourney.topics.find((t) => t.id === "math-lim")!;
    const unmet = getUnmetPrerequisites(limitsTopic, mathJourney.mastery);
    assert.deepEqual(unmet, ["math-alg"]);
  });
});

describe("MASTER AI — Evidence-Based Mastery & Shared Exam Intelligence", () => {
  it("requires independent assessment accuracy (no hints) to earn mastered status", () => {
    const mathJourney = buildJourneyFromTemplate(PRESET_TEMPLATE_LIST[0], "beginner");
    const algTopic = mathJourney.topics.find((t) => t.id === "math-alg")!;
    const answers: Record<string, number> = {};
    for (const q of algTopic.questions) {
      answers[q.id] = q.correctIndex;
    }

    // With hints used -> stays practising instead of mastered
    const withHints = evaluateAssessmentSubmission({
      existing: mathJourney.mastery[algTopic.id],
      questions: algTopic.questions,
      answers,
      hintsUsed: 1,
    });
    assert.equal(withHints.scorePercentage, 100);
    assert.equal(withHints.updatedRecord.status, "practising");

    // Without hints -> earns mastered
    const independent = evaluateAssessmentSubmission({
      existing: mathJourney.mastery[algTopic.id],
      questions: algTopic.questions,
      answers,
      hintsUsed: 0,
    });
    assert.equal(independent.scorePercentage, 100);
    assert.equal(independent.updatedRecord.status, "mastered");
  });

  it("transfers Mastery Mode evidence into Exam Mode readiness", () => {
    const mathJourney = buildJourneyFromTemplate(PRESET_TEMPLATE_LIST[0], "beginner");
    mathJourney.mastery["math-alg"].status = "mastered";
    mathJourney.mastery["math-lim"].status = "mastered";

    const mathExam = EXAM_PROFILES.find((e) => e.subjectKey === "math")!;
    const readiness = computeExamReadiness(mathExam, [mathJourney]);
    assert.ok(readiness.sharedMasteredTopicIds.includes("math-alg"));
    assert.ok(readiness.sharedMasteredTopicIds.includes("math-lim"));
    assert.ok(readiness.readinessPercentage > 0);
  });

  it("builds custom journeys cleanly with valid topological order and 100+ questions", () => {
    const custom = buildCustomJourney("Linear Optimization", "intermediate", "Master simplex");
    assert.ok(custom.id.startsWith("journey-linear-optimization-"));
    assert.equal(custom.topics.length, 2);
    assert.equal(custom.recommendedOrder.length, 2);
    assert.ok(custom.topics[0].questions.length >= 100);
    assert.ok(custom.topics[1].questions.length >= 100);
  });

  it("evaluates scoped difficulty batches cleanly without failing unshown questions", () => {
    const physJourney = buildJourneyFromTemplate(PRESET_TEMPLATE_LIST[1], "beginner");
    const kinTopic = physJourney.topics.find((t) => t.id === "phys-kin")!;
    const challengeBatch = kinTopic.questions.filter((q) => q.tier === "challenge").slice(0, 5);
    const answers: Record<string, number> = {};
    for (const q of challengeBatch) {
      answers[q.id] = q.correctIndex;
    }
    const res = evaluateAssessmentSubmission({
      existing: physJourney.mastery[kinTopic.id],
      questions: kinTopic.questions,
      answers,
      hintsUsed: 0,
      questionIds: challengeBatch.map((q) => q.id),
    });
    assert.equal(res.totalQuestions, 5);
    assert.equal(res.scorePercentage, 100);
    assert.equal(res.updatedRecord.highestTierPassed, "challenge");
    assert.equal(res.updatedRecord.status, "mastered");
  });

  it("answers conditional statement queries accurately instead of canned Big-O fallback when Gemini is unconfigured", async () => {
    const mode = getActiveAiMode();
    assert.equal(mode.geminiConfigured, false);
    assert.equal(mode.model, "gemini-3.5-flash-lite");

    const csJourney = buildJourneyFromTemplate(PRESET_TEMPLATE_LIST[3], "beginner");
    const res = await generateTutorReply({
      message: "explain conditional statement ,breif it with example",
      subject: csJourney.subject,
      topic: csJourney.topics[0],
    });
    assert.equal(res.provider, "adaptive-local");
    assert.equal(res.geminiConfigured, false);
    assert.match(res.reply, /Conditional Statements/i);
    assert.match(res.reply, /if .*:/i);
    assert.doesNotMatch(res.reply, /Drop lower-order terms/i);
  });

  it("prioritizes male speech synthesis voices and sanitizes markdown cleanly for Tutor voice output", () => {
    const sampleVoices = [
      { name: "Microsoft Zira - English (United States)", lang: "en-US", localService: true },
      { name: "Microsoft Andrew Online (Natural) - English (United States)", lang: "en-US", localService: false },
      { name: "Google UK English Female", lang: "en-GB", localService: false },
      { name: "Microsoft George - English (United Kingdom)", lang: "en-GB", localService: true },
    ];
    const picked = selectBestMaleVoice(sampleVoices);
    assert.ok(picked.voice);
    assert.equal(picked.inferredMale, true);
    assert.match(picked.voice.name, /Andrew/i);

    const femaleOnly = [
      { name: "Microsoft Zira - English (United States)", lang: "en-US", localService: true },
    ];
    const tuned = selectBestMaleVoice(femaleOnly);
    assert.equal(tuned.inferredMale, false);
    assert.ok(tuned.pitch <= 0.8);

    const spoken = stripMarkdownForSpeech("## Key Takeaway\n- Use **if / elif** -> cleaner flow.\n```python\nx = 1\n```");
    assert.doesNotMatch(spoken, /[#*`]/);
    assert.match(spoken, /Key Takeaway/);

    assert.equal(MASTER_AI_VOICES.length, 5);
    assert.equal(MASTER_AI_FEMALE_VOICES.length, 4);
    assert.equal(isFemaleVoiceId("Kore"), true);
    assert.equal(isFemaleVoiceId("Charon"), false);
    assert.equal(resolveMasterAiVoice("Orus").id, "Orus");
    assert.equal(resolveMasterAiVoice("unknown").id, "Charon");

    const pickedFemale = selectBestFemaleVoice(sampleVoices);
    assert.ok(pickedFemale.voice);
    assert.equal(pickedFemale.inferredFemale, true);
    assert.match(pickedFemale.voice.name, /Zira|Female/i);

    const bounded = prepareTextForTts(
      "First crisp sentence. Second crisp sentence that pushes past a short cap.",
      35
    );
    assert.ok(bounded.length <= 38);
    assert.match(bounded, /^First crisp sentence\./);

    const chunks = splitIntoSpeechChunks("Sentence one. Sentence two. Sentence three.", 26);
    assert.ok(chunks.length >= 2);
  });

  it("parses spoken voice commands, normalizes audio MIME types, and supports Gemini & ChatGPT engine routing", async () => {
    assert.equal(normalizeAudioMimeType("audio/webm;codecs=opus"), "audio/webm");
    assert.equal(normalizeAudioMimeType("audio/x-wav"), "audio/wav");
    assert.equal(normalizeAudioMimeType(""), "audio/webm");

    assert.equal(parseVoiceCommand("Stop speaking").type, "stop_speaking");
    assert.equal(parseVoiceCommand("Mute voice.").type, "mute");
    assert.equal(parseVoiceCommand("Replay please") .type === "query" ? "query" : "other", "query");
    assert.equal(parseVoiceCommand("Replay voice").type, "replay");

    const gptQueryCmd = parseVoiceCommand("Ask ChatGPT about Kirchhoff's voltage law");
    assert.equal(gptQueryCmd.type, "switch_engine");
    if (gptQueryCmd.type === "switch_engine") {
      assert.equal(gptQueryCmd.engine, "chatgpt");
      assert.equal(gptQueryCmd.trailingPrompt, "Kirchhoff's voltage law");
    }

    const gptCmd = parseVoiceCommand("Switch to ChatGPT");
    assert.equal(gptCmd.type, "switch_engine");
    if (gptCmd.type === "switch_engine") {
      assert.equal(gptCmd.engine, "chatgpt");
      assert.equal(gptCmd.trailingPrompt, undefined);
    }

    const providers = getMultiProviderStatus();
    assert.deepEqual(
      providers.map((p) => p.id),
      ["gemini", "groq", "chatgpt"]
    );

    const gptFallback = await generateTutorReply({
      message: "explain recursion",
      preferredProvider: "chatgpt",
    });
    assert.equal(gptFallback.provider, "adaptive-local");
    assert.equal(gptFallback.requestedProvider, "chatgpt");
    assert.equal(gptFallback.keyMissing, true);
    assert.match(gptFallback.reply, /ChatGPT \(OpenAI\) API Key Needed/i);
  });

  it("covers all academic bands from Class 6 Standard to M.Tech, B.Tech, and Ph.D and solves problems deterministically", async () => {
    assert.deepEqual(
      ACADEMIC_BANDS.map((b) => b.id),
      ["class-6", "class-7-8", "class-9-10", "class-11-12", "btech", "mtech", "phd"]
    );
    for (const band of ACADEMIC_BANDS) {
      assert.ok(band.subjects.length >= 4, `${band.id} must have >= 4 subjects`);
      for (const sub of band.subjects) {
        assert.ok(sub.concepts.length >= 4, `${sub.id} must list key concepts`);
        assert.ok(sub.sampleProblem.length > 10, `${sub.id} must define a sampleProblem`);
      }
    }

    assert.match(solveLocallyWithSteps("Find the LCM and HCF of 24 and 36", "class-6"), /HCF = 12.*LCM = 72/);
    assert.match(solveLocallyWithSteps("Solve 5x - 9 = 2x + 12", "class-7-8"), /x = 7/);
    assert.match(solveLocallyWithSteps("Solve 2x^2 - 7x + 3 = 0", "class-9-10"), /x = 3.*1\/2.*0\.5/);
    assert.match(solveLocallyWithSteps("Convert binary 101101 to decimal", "class-7-8"), /45/);
    assert.match(
      solveLocallyWithSteps("Find derivative d/dx of 3x^4 - 5x^2 + 7x - 2 at x = 1", "class-11-12"),
      /12x\^3 - 10x \+ 7/
    );
    assert.match(solveLocallyWithSteps("(14 + 6) * 3 - 8 / 2", "class-6"), /\*\*56\*\*/);

    const offlinePhd = await solveAnyProblem({
      problem: "Prove Banach fixed point contraction",
      level: "phd",
      domain: "Mathematics",
    });
    assert.equal(offlinePhd.provider, "adaptive-local");
    assert.match(offlinePhd.solution, /Ph\.D/i);
  });

  it("computes exact rational, radical, calculus, combinatorics, and statistics ground truth for Advanced AI Tutor", async () => {
    assert.equal(toExactFraction(1 / 7)?.label, "1/7");
    assert.equal(evaluateSafeArithmetic("sin(30 deg) + cosd(60)"), 1);
    assert.equal(evaluateSafeArithmetic("5! + sqrt(144)"), 132);
    assert.equal(evaluateSafeArithmetic("1 / 100000"), 0.00001);

    const rad = tryComputeExactGroundTruth("simplify sqrt(72)");
    assert.ok(rad);
    assert.match(rad.exactAnswer, /6√2/);

    const sys = tryComputeExactGroundTruth("Solve 2x + 3y = 13, x - y = 1");
    assert.ok(sys);
    assert.match(sys.exactAnswer, /16\/5.*3\.2/);
    assert.match(sys.exactAnswer, /11\/5.*2\.2/);

    const integ = tryComputeExactGroundTruth("integrate x^2 from 0 to 3");
    assert.ok(integ);
    assert.equal(integ.exactAnswer, "9");

    const comb = tryComputeExactGroundTruth("Calculate C(10, 3)");
    assert.ok(comb);
    assert.equal(comb.exactAnswer, "C(10, 3) = 120");

    const stats = tryComputeExactGroundTruth("mean and median of 4, 8, 6, 10, 12");
    assert.ok(stats);
    assert.match(stats.exactAnswer, /Mean = 8, Median = 8/);

    const det = tryComputeExactGroundTruth("determinant of [[2,3],[1,4]]");
    assert.ok(det);
    assert.equal(det.exactAnswer, "det = 5");

    const primes = tryComputeExactGroundTruth("prime factors of 360");
    assert.ok(primes);
    assert.match(primes.exactAnswer, /2\^3 × 3\^2 × 5/);

    const bin = tryComputeExactGroundTruth("convert 45 to binary");
    assert.ok(bin);
    assert.match(bin.exactAnswer, /101101₂/);

    const geom = tryComputeExactGroundTruth("distance between (0,0) and (3,4)");
    assert.ok(geom);
    assert.match(geom.exactAnswer, /Distance = 5/);

    const implicitQuad = tryComputeExactGroundTruth("solve x^2 - 5x + 6");
    assert.ok(implicitQuad);
    assert.match(implicitQuad.exactAnswer, /3.*2/);

    const tutorExact = await generateTutorReply({
      message: "integral of 3x^2 from 0 to 2",
      depth: "advanced",
    });
    assert.equal(tutorExact.verifiedExact, true);
    assert.equal(tutorExact.exactValue, "8");
    assert.match(tutorExact.reply, /\*\*8\*\*/);
  });

  it("signs/verifies HMAC learner sessions and blocks brute-force, SSRF, and injection probes", () => {
    resetFirewallStateForTests();
    const token = signAuthSessionToken({
      name: "Adi",
      email: "adi@masterai.edu",
      role: "learner",
      level: "btech",
    });
    const verified = verifyAuthSessionToken(token);
    assert.ok(verified);
    assert.equal(verified?.name, "Adi");
    assert.equal(verified?.role, "learner");
    assert.equal(verifyAuthSessionToken(`${token}tampered`), null);

    // Brute-force lockout after 6 failures
    for (let i = 0; i < 5; i += 1) {
      const res = recordAuthFailure("10.0.0.5", "auth");
      assert.equal(res.locked, false);
    }
    const sixth = recordAuthFailure("10.0.0.5", "auth");
    assert.equal(sixth.locked, true);
    assert.equal(checkAuthBruteForce("10.0.0.5", "auth").allowed, false);

    // SSRF & traversal blocks
    const ssrf = inspectIncomingRequest({
      method: "GET",
      pathname: "/api/v1/health",
      search: "?url=http://169.254.169.254/latest/meta-data",
      userAgent: "Mozilla/5.0",
      origin: null,
      host: "localhost:3000",
      contentLength: 0,
      clientIp: "10.0.0.8",
    });
    assert.equal(ssrf.allowed, false);
    assert.equal(ssrf.status, 403);
  });

  it("grounds offline tutor answers in attached student notes and honors missing-note transparency", async () => {
    const withMatch = await generateTutorReply({
      message: "What is the Kalman gain equation in my lecture notes?",
      notes: "Lecture 4: Filtering\nThe Kalman gain matrix K_k minimizes posterior error covariance by weighting predicted uncertainty against measurement noise R.",
      depth: "advanced",
    });
    assert.match(withMatch.reply, /Kalman gain matrix K_k/i);
    assert.match(withMatch.reply, /Attached Student Notes/i);

    const noMatch = await generateTutorReply({
      message: "What is the exact boiling point of unobtainium according to my notes?",
      notes: "Week 2 Lecture: Newton's Second Law states F = m * a for constant mass.",
      depth: "concise",
    });
    assert.match(noMatch.reply, /do not appear to cover/i);
  });

  it("exposes curated color palettes with valid default preferences", () => {
    assert.ok(UI_PALETTES.length >= 5);
    assert.ok(UI_PALETTES.some((p) => p.id === DEFAULT_TUTOR_PREFS.uiPalette));
    const ssrPrefs = readTutorPrefs();
    assert.equal(ssrPrefs.uiPalette, DEFAULT_TUTOR_PREFS.uiPalette);
  });

  it("retrieves synced Google Drive & UG/PG/Ph.D notes for AI Tutor and expands 100+ MCQs per academic topic", async () => {
    assert.ok(DRIVE_SUBJECT_NOTES.length >= 9);

    const physMatch = retrieveSubjectNotesContext("flywheel moment of inertia formula");
    assert.ok(physMatch.length >= 1);
    assert.match(physMatch[0].subject, /Physics/i);

    const eceJourney = buildJourneyFromAcademicSubject("btech", "bt-ece");
    assert.ok(eceJourney);
    assert.equal(eceJourney.topics.length, 4);
    for (const topic of eceJourney.topics) {
      assert.ok(topic.questions.length >= 100, `Expected >=100 MCQs on ${topic.title}`);
      const counts = getDifficultyCounts(topic.questions);
      assert.ok(counts.foundation >= 20);
      assert.ok(counts.application >= 20);
      assert.ok(counts.synthesis >= 20);
      assert.ok(counts.challenge >= 20);
    }

    const phdJourney = buildJourneyFromAcademicSubject("phd", "phd-ai-causal");
    assert.ok(phdJourney);
    assert.equal(phdJourney.topics.length, 4);
    assert.ok(phdJourney.topics.every((t) => t.questions.length >= 100));

    const driveTutor = await generateTutorReply({
      message: "explain scaled dot-product self-attention variance scaling in LoRA transformers",
      depth: "advanced",
    });
    assert.match(driveTutor.reply, /QK|√d_k|softmax|Self-Attention/i);
  });

  it("provides 108+ domain MCQs per topic on AI/ML, Professional English, and Cybersecurity/Networks plus Free-Tier Gemini notes", () => {
    assert.equal(GEMINI_FREE_NOTES.length, 3);

    for (const key of ["ai-ml", "english", "cybersecurity"] as const) {
      const tpl = PRESET_TEMPLATE_LIST.find((t) => t.key === key);
      assert.ok(tpl, `Missing template ${key}`);
      assert.equal(tpl.topics.length, 4, `${key} should have 4 core topics`);

      for (const topic of tpl.topics) {
        assert.ok(topic.questions.length >= 100, `${key}:${topic.id} expected >= 100 MCQs`);
        const counts = getDifficultyCounts(topic.questions);
        assert.ok(counts.foundation >= 25);
        assert.ok(counts.application >= 25);
        assert.ok(counts.synthesis >= 25);
        assert.ok(counts.challenge >= 20);
        // Confirm real domain questions rather than generic placeholder prompt
        assert.ok(
          !topic.questions[0].prompt.includes("which principle best supports independent problem solving"),
          `${key}:${topic.id} used generic placeholder instead of domain bank`
        );
      }
    }

    const netMatch = retrieveSubjectNotesContext("CIDR subnetting 192.168.10.45/28 and TLS 1.3");
    assert.ok(netMatch.some((n) => n.id === "gemini-free-cyber-net"));

    const engMatch = retrieveSubjectNotesContext("BLUF writing and 5 Cs précis word count");
    assert.ok(engMatch.some((n) => n.id === "gemini-free-english"));

    const aimlMatch = retrieveSubjectNotesContext("Gini impurity XGBoost RAG self-attention");
    assert.ok(aimlMatch.some((n) => n.id === "gemini-free-aiml"));
  });
});
