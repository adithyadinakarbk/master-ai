import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genEngPrecisCore(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const curated = [
      {
        prompt: "Which set lists the '5 Cs' Essentials of a high-quality Précis (19TSH120A Slide 10)?",
        correct: "Completeness, Compactness, Conciseness, Clarity, Coherence",
        distractors: [
          "Creativity, Comedy, Complexity, Critique, Copia",
          "Copying, Color, Casualness, Criticism, Citation",
          "Climax, Dialogue, Fiction, Figurative Speech, Length",
        ],
        hint: "Complete, compact, concise, clear, coherent.",
        explanation: "Every essential point remains clear and unified in logical third-person flow within ~1/3rd length.",
      },
      {
        prompt: "Which tense and person must a standard Précis always adopt, even if the passage uses 'I' or present/direct quotes?",
        correct: "Third person, Indirect speech, and Past tense",
        distractors: [
          "First person ('I think...') in Present continuous",
          "Second person imperatives with direct speech quotes",
          "Any tense matching personal preference",
        ],
        hint: "Slides 5 & 12 grammatical rule.",
        explanation: "Third person + indirect speech + past tense maintain objective editorial distance.",
      },
      {
        prompt: "Which elements should deliberately be OMITTED when condensing a passage into a Précis (Slide 11)?",
        correct: "Examples, anecdotes, repetitions, ornamental figures of speech, and digressions",
        distractors: [
          "Core thesis statements and causal conclusions",
          "Logical connectors linking main points",
          "Brief thematic title",
        ],
        hint: "Strip illustrations while preserving core propositions.",
        explanation: "Keep essential logic and ideas; prune illustrative fluff and rhetorical embellishment.",
      },
      {
        prompt: "Why is reproducing verbatim sentences ('cut-and-paste summarizing') penalized in Précis writing (Slide 12)?",
        correct: "A précis must synthesize the core ideas concisely in your own clear, original wording rather than stitching quoted sentences",
        distractors: [
          "Verbatim quotes are always grammatically false",
          "Personal criticism must replace original facts",
          "Titles should be 50 words long",
        ],
        hint: "Condensation without losing clarity requires genuine paraphrasing.",
        explanation: "Original phrasing preserves logical flow and cuts redundant clauses far better than copy-pasting sentences.",
      },
    ];
    const item = curated[i % curated.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-core",
      tier,
      rotateIndex: i,
      prompt: `[Core Rule #${i}] ${item.prompt}`,
      correctAnswer: item.correct,
      distractors: item.distractors,
      hint: item.hint,
      explanation: item.explanation,
      misconceptionNote: "Maintain completeness, clarity, and neutral 3rd-person past tense throughout.",
    });
  }

  if (tier === "application") {
    const sourceWords = (i % 8 + 4) * 30; // 120 .. 330 divisible cleanly by 3
    const targetWords = Math.round(sourceWords / 3);
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-core",
      tier,
      rotateIndex: i,
      prompt: `Following the 19TSH120A one-third condensation rule, what is the ideal word limit for a Précis summarizing a ${sourceWords}-word technical passage?`,
      correctAnswer: `${targetWords} words`,
      distractors: numericDistractors(targetWords, "words", 0),
      hint: `Divide ${sourceWords} by 3.`,
      explanation: `${sourceWords} / 3 = ${targetWords} words keeps only core thesis and logic without bloat.`,
      misconceptionNote: "Never compress below meaning or bloat toward 50%+ of the original word count.",
    });
  }

  if (tier === "synthesis") {
    const shifts = [
      {
        direct: "He said, \"I am conducting the circuit test today.\"",
        indirect: "He said that he was conducting the circuit test that day.",
        wrongs: [
          "He said I am conducting the circuit test today.",
          "He told that he is conduct the test tomorrow.",
          "He says that you conducted the circuit test.",
        ],
      },
      {
        direct: "The lead engineer said, \"We will deploy the patch tomorrow.\"",
        indirect: "The lead engineer said that they would deploy the patch the next day.",
        wrongs: [
          "The lead engineer said I will deploy the patch yesterday.",
          "The lead engineer asks if we deploy patch today.",
          "The lead engineer said we deploy it now.",
        ],
      },
      {
        direct: "She noted, \"I have verified all safety limits.\"",
        indirect: "She noted that she had verified all safety limits.",
        wrongs: [
          "She noted that I verified safety limit.",
          "She notes that she will verify limits.",
          "She told that they verify limits now.",
        ],
      },
    ];
    const s = shifts[i % shifts.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-core",
      tier,
      rotateIndex: i,
      prompt: `Convert this sentence into Third-Person Indirect Past-Tense Précis style: ${s.direct}`,
      correctAnswer: s.indirect,
      distractors: s.wrongs,
      hint: "Shift pronouns ('I'/'we' -> 'he/she/they'), backshift tense, and convert 'today'/'tomorrow'.",
      explanation: `Reported speech backshifts present/future verbs and converts first-person pronouns cleanly: "${s.indirect}"`,
      misconceptionNote: "Retaining direct quotation marks or 'I/we' violates précis voice rules.",
    });
  }

  // challenge
  const challengeItems = [
    {
      prompt: "A writer condenses a 240-word ethical essay into 78 words, uses 3rd-person past tense cleanly, but omits the author's decisive concluding counter-argument. Which 5 Cs rule was violated?",
      correct: "Completeness — all essential propositions must remain represented faithfully",
      distractors: [
        "Conciseness — 78 words exceeded the 1/3rd limit of 80 words",
        "Indirect Speech — conclusions must use first person",
        "Visual Design — bullet charts were missing",
      ],
      hint: "78 <= 80 satisfies conciseness, so ask what content criterion failed.",
      explanation: "A concise summary that drops key premises fails Completeness.",
    },
    {
      prompt: "When crafting the Title of a précis before drafting, what characterizes an effective title per 19TSH120A?",
      correct: "A short, non-sentence thematic phrase capturing the central thesis (not a decorative proverb)",
      distractors: [
        "A 30-word complete paragraph repeating the first line",
        "A question criticizing the original author's bias",
        "The exact filename or date of publication only",
      ],
      hint: "Think thematic anchor phrased crisply.",
      explanation: "A tight thematic title anchors every sentence you retain during condensation.",
    },
  ];
  const c = challengeItems[i % challengeItems.length];
  return buildChoiceQuestion({
    id,
    topicId: "eng-precis-core",
    tier,
    rotateIndex: i,
    prompt: `[Challenge #${i}] ${c.prompt}`,
    correctAnswer: c.correct,
    distractors: c.distractors,
    hint: c.hint,
    explanation: c.explanation,
    misconceptionNote: "Balance all 5 Cs together rather than optimizing word count blindly.",
  });
}

function genEngPrecisPractice(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const substitutions = [
    { clause: "People who look at the bright side of every event", oneWord: "Optimists", wrongs: ["Pessimists", "Agnostics", "Recluses"] },
    { clause: "That which cannot be read clearly due to poor handwriting", oneWord: "Illegible", wrongs: ["Indelible", "Infallible", "Incorrigible"] },
    { clause: "A solution or remedy for all diseases or technical difficulties", oneWord: "Panacea", wrongs: ["Placebo", "Paradox", "Preamble"] },
    { clause: "Someone who writes or compiles dictionaries", oneWord: "Lexicographer", wrongs: ["Calligrapher", "Cartographer", "Choreographer"] },
    { clause: "Lasting for only a very brief moment in time", oneWord: "Ephemeral", wrongs: ["Perennial", "Empirical", "Ubiquitous"] },
    { clause: "Capable of being interpreted in more than one unclear way", oneWord: "Ambiguous", wrongs: ["Unanimous", "Anonymous", "Meticulous"] },
    { clause: "Present everywhere at the exact same moment", oneWord: "Ubiquitous", wrongs: ["Elusive", "Obsolete", "Arbitrary"] },
    { clause: "Expressing much meaning in remarkably few words", oneWord: "Laconic (or Succinct)", wrongs: ["Verbose", "Loquacious", "Redundant"] },
  ];

  if (tier === "foundation") {
    const curated = [
      {
        prompt: "In 19TSH120A Passage 1 ('A life of action and danger moderates the dread of death'), what rational cure for fear of death is proposed?",
        correct: "Setting a just value on life by cherishing usefulness rather than clinging selfishly to endless existence",
        distractors: [
          "Sitting still indoors avoiding all outdoor action",
          "Memorizing philosophical definitions without living purposefully",
          "Ignoring physical fortitude completely",
        ],
        hint: "Contrast Dr. Johnson's sedentary anxiety vs active service.",
        explanation: "Living courageously and valuing life moderately removes extreme fear at parting (Slide 7).",
      },
      {
        prompt: "According to 19TSH120A Slide 12, should you critique or correct the author's controversial claim inside your Précis?",
        correct: "No — never introduce personal views or alter the original author's theme",
        distractors: [
          "Yes — add a paragraph debating the author",
          "Yes — rewrite ironic passages to support the opposite thesis",
          "Yes — include external statistical footnotes",
        ],
        hint: "Faithfulness is mandatory even when you disagree.",
        explanation: "A précis faithfully mirrors only the original passage's message with strict neutrality.",
      },
      {
        prompt: "In 19TSH120A Slide 11, which structural technique tightens word count without dropping meaning?",
        correct: "Replacing clauses by phrases and phrases by single-word substitutions",
        distractors: [
          "Expanding nouns into long relative clauses",
          "Repeating every key point twice for emphasis",
          "Breaking 1 paragraph into 10 short bullet fragments",
        ],
        hint: "Grammar compression step by step.",
        explanation: "Clause -> phrase -> one-word substitution trims wordiness cleanly.",
      },
    ];
    const item = curated[i % curated.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-practice",
      tier,
      rotateIndex: i,
      prompt: `[Passage Method #${i}] ${item.prompt}`,
      correctAnswer: item.correct,
      distractors: item.distractors,
      hint: item.hint,
      explanation: item.explanation,
      misconceptionNote: "Compress structure syntactically without injecting outside claims.",
    });
  }

  if (tier === "application") {
    const s = substitutions[i % substitutions.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-practice",
      tier,
      rotateIndex: i,
      prompt: `Replace the highlighted verbose clause with the best single-word substitution: "${s.clause}".`,
      correctAnswer: s.oneWord,
      distractors: s.wrongs,
      hint: "Select the single precise noun or adjective preserving full meaning.",
      explanation: `"${s.clause}" condenses accurately to "${s.oneWord}".`,
      misconceptionNote: "One-word substitution eliminates 6–9 unnecessary words per sentence.",
    });
  }

  if (tier === "synthesis") {
    const reductions = [
      {
        verbose: "At this exact present point in time, the team made a decision to initiate the deployment.",
        concise: "Now, the team decided to deploy.",
        wrongs: [
          "At this moment right now, the team has been deciding about initiation of deployment.",
          "In the current timeframe presently, deployment was initiated by the team's decision.",
          "During these present times, deciding happened for deployment.",
        ],
      },
      {
        verbose: "Due to the fact that the server experienced high latency, we were unable to proceed further.",
        concise: "Because server latency rose, we stalled.",
        wrongs: [
          "For the reason that server latency was high in nature, proceeding was stopped.",
          "Owing to the factual situation of server latency, inability occurred.",
          "The server, which had latency problems at that time, caused stoppage.",
        ],
      },
    ];
    const r = reductions[i % reductions.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-precis-practice",
      tier,
      rotateIndex: i,
      prompt: `Choose the cleanest concise condensation preserving full meaning of: "${r.verbose}"`,
      correctAnswer: r.concise,
      distractors: r.wrongs,
      hint: "Cut dummy phrases ('at this exact point', 'due to the fact that') and nominalizations ('made a decision' -> 'decided').",
      explanation: `"${r.concise}" trims redundant prepositions and noun clutter by over 60%.`,
      misconceptionNote: "Strong verbs replace weak noun+verb pairs ('make a decision' -> 'decide').",
    });
  }

  // challenge: word count compression percentage math
  const orig = 180 + (i % 5) * 30;
  const draft = Math.round(orig / 3);
  const reductionPct = +(((orig - draft) / orig) * 100).toFixed(1);
  return buildChoiceQuestion({
    id,
    topicId: "eng-precis-practice",
    tier,
    rotateIndex: i,
    prompt: `A ${orig}-word editorial is edited down to an exact ${draft}-word précis. By what percentage was its word count reduced?`,
    correctAnswer: `${reductionPct}%`,
    distractors: numericDistractors(reductionPct, "%", 1),
    hint: "Compute ((original - draft) / original) * 100.",
    explanation: `((${orig} - ${draft}) / ${orig}) * 100 = ${reductionPct}% reduction.`,
    misconceptionNote: "A 1/3rd target length equals a ~66.7% reduction, leaving 33.3%.",
  });
}

function genEngGrammarVoice(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const activePassive = [
    {
      active: "The security team deployed the zero-trust firewall.",
      passive: "The zero-trust firewall was deployed by the security team.",
      wrongs: [
        "The zero-trust firewall has been deploying by security team.",
        "The zero-trust firewall deploys security team.",
        "The security team was deployed by zero-trust firewall.",
      ],
    },
    {
      active: "Automated pipelines validate every pull request.",
      passive: "Every pull request is validated by automated pipelines.",
      wrongs: [
        "Every pull request was validating automated pipelines.",
        "Automated pipelines are validated every pull request.",
        "Every pull request will have validated pipelines.",
      ],
    },
    {
      active: "The compiler optimized the recursive loop.",
      passive: "The recursive loop was optimized by the compiler.",
      wrongs: [
        "The compiler was optimized the recursive loop.",
        "The recursive loop had optimizing by compiler.",
        "The recursive loop is optimize by the compiler.",
      ],
    },
  ];

  const parallelErrors = [
    {
      prompt: "Select the sentence demonstrating flawless grammatical PARALLELISM:",
      correct: "The engineer benchmarks latency, profiles memory allocations, and patches regressions.",
      distractors: [
        "The engineer benchmarks latency, profiling memory allocations, and to patch regressions.",
        "The engineer is benchmarking latency, profiles memory, and patched regressions.",
        "Benchmarking latency, the engineer profiled memory, and to patch regressions.",
      ],
      hint: "Keep all coordinated verbs in matching simple-present form.",
      explanation: "'benchmarks ..., profiles ..., and patches ...' aligns all three verbs cleanly.",
    },
    {
      prompt: "Select the sentence with ZERO dangling modifier ambiguity:",
      correct: "After reviewing the telemetry logs, the SRE restarted the failing worker node.",
      distractors: [
        "After reviewing the telemetry logs, the failing worker node was restarted immediately.",
        "Having deployed at midnight, the firewall alerts calmed down quickly.",
        "Walking into the lab, the oscilloscope screen flashed bright blue.",
      ],
      hint: "The subject right after the introductory clause must be the human/actor doing the opening action.",
      explanation: "An SRE reviews logs; a worker node cannot review logs.",
    },
  ];

  if (tier === "foundation") {
    const ap = activePassive[i % activePassive.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-grammar-voice",
      tier,
      rotateIndex: i,
      prompt: `Select the grammatically accurate Passive Voice equivalent of: "${ap.active}"`,
      correctAnswer: ap.passive,
      distractors: ap.wrongs,
      hint: "Promote the direct object to subject, match tense with 'be + past participle', and avoid changing meaning.",
      explanation: `"${ap.passive}" preserves tense and actor roles cleanly.`,
      misconceptionNote: "Prefer active voice in executive writing unless highlighting the object/system result objectively.",
    });
  }

  if (tier === "application") {
    const p = parallelErrors[i % parallelErrors.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-grammar-voice",
      tier,
      rotateIndex: i,
      prompt: `[Grammar Drill #${i}] ${p.prompt}`,
      correctAnswer: p.correct,
      distractors: p.distractors,
      hint: p.hint,
      explanation: p.explanation,
      misconceptionNote: "Maintain parallel verb forms across lists and align opening participles with their true subject.",
    });
  }

  if (tier === "synthesis") {
    const sv = [
      {
        sentence: "Neither the backend architects nor the lead QA engineer ___ approved the schema change yet.",
        correct: "has",
        wrongs: ["have", "were", "are"],
        why: "With 'neither ... nor', the verb agrees with the CLOSER noun ('lead QA engineer' -> singular 'has').",
      },
      {
        sentence: "Each of the distributed microservice replicas ___ health checks every 10 seconds.",
        correct: "reports",
        wrongs: ["report", "are reporting", "were report"],
        why: "The indefinite subject 'Each' is strictly singular -> 'reports' (ignore prepositional object 'replicas').",
      },
      {
        sentence: "The committee, along with three external auditors, ___ finalizing the SOC-2 compliance dossier.",
        correct: "is",
        wrongs: ["are", "were", "have"],
        why: "'along with ...' is parenthetical; singular collective subject 'The committee' takes singular 'is'.",
      },
    ];
    const item = sv[i % sv.length];
    return buildChoiceQuestion({
      id,
      topicId: "eng-grammar-voice",
      tier,
      rotateIndex: i,
      prompt: `Choose the correct verb for subject-verb agreement: "${item.sentence}"`,
      correctAnswer: item.correct,
      distractors: item.wrongs,
      hint: "Identify the true grammatical head subject before picking singular vs plural verb.",
      explanation: item.why,
      misconceptionNote: "Do not let plural nouns inside 'of ...' or 'along with ...' override a singular subject.",
    });
  }

  // challenge: comma splice vs semicolon / subordination
  const punct = [
    {
      prompt: "Which punctuation choice fixes the comma splice in: 'Latency spiked at 09:00, our autoscaler added four pods'?",
      correct: "Replace the comma with a semicolon (';') or add a coordinating conjunction (', so') / subordinator ('When latency spiked...')",
      distractors: [
        "Delete all punctuation completely to form an unpunctuated run-on",
        "Insert an exclamation mark after '09:00' inside lowercase prose",
        "Replace 'at' with a colon ':'",
      ],
      hint: "Two independent clauses cannot join with only a comma.",
      explanation: "Independent clauses require a period, semicolon, or comma + FANBOYS conjunction.",
    },
    {
      prompt: "When distinguishing 'affect' vs 'effect' in technical incident reports, which statement is accurate?",
      correct: "'affect' is usually a verb ('latency affected checkout'); 'effect' is usually a noun ('a measurable side effect')",
      distractors: [
        "'effect' is always a past participle of 'affect'",
        "'affect' and 'effect' are interchangeable spellings like grey/gray",
        "'affect' can only refer to emotions in literary prose",
      ],
      hint: "Remember Action = Affect (Verb); End Result = Effect (Noun).",
      explanation: "Standard prose uses 'affect' as the action verb and 'effect' as the noun outcome.",
    },
  ];
  const item = punct[i % punct.length];
  return buildChoiceQuestion({
    id,
    topicId: "eng-grammar-voice",
    tier,
    rotateIndex: i,
    prompt: `[Challenge Grammar #${i}] ${item.prompt}`,
    correctAnswer: item.correct,
    distractors: item.distractors,
    hint: item.hint,
    explanation: item.explanation,
    misconceptionNote: "Comma splices weaken technical credibility; link clauses explicitly.",
  });
}

function genEngTechWriting(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const items = [
    {
      prompt: "What opening structure maximizes executive clarity in technical status emails and incident summaries (BLUF)?",
      correct: "Bottom Line Up Front (BLUF): lead sentence states exact impact, decision needed, or current status before supporting logs",
      distractors: [
        "Bury the main decision in paragraph 5 after chronological greetings",
        "Attach raw 10,000-line stack traces without an executive sentence",
        "Use informal slang and rhetorical suspense to keep readers guessing",
      ],
      hint: "Busy stakeholders scan the first 2 lines first.",
      explanation: "BLUF places actionable conclusions and timelines at the top, followed by structured evidence.",
    },
    {
      prompt: "Which revision turns vague subjective praise into verifiable engineering documentation?",
      correct: "'Cut p95 API latency from 420 ms to 95 ms across 1,000 RPS' instead of 'Made the server super fast'",
      distractors: [
        "'Greatly improved vibes and speed hugely'",
        "'Achieved awesome synergy everywhere'",
        "'Hopefully much better soon'",
      ],
      hint: "Replace vague adjectives with measured before/after metrics.",
      explanation: "Quantified metrics communicate exact engineering impact clearly.",
    },
    {
      prompt: "In Software Requirements Specifications (SRS) and Technical Abstracts, why are weak qualifiers like 'might work fast enough sometimes' forbidden?",
      correct: "Requirements must be unambiguous, testable, and verifiable with measurable acceptance criteria",
      distractors: [
        "Because verbs cannot follow 'might' in standard English",
        "Because technical reports forbid numerical tables",
        "To increase sentence word count for formatting margins",
      ],
      hint: "If QA cannot write a pass/fail test from the sentence, it is ambiguous.",
      explanation: "Clear modal precision ('shall', specific latency/threshold numbers) ensures testability.",
    },
    {
      prompt: "What belongs strictly in a formal Research Abstract (~150–250 words)?",
      correct: "Problem motivation, proposed methodology, key quantitative results, and conclusion — written concisely as a standalone summary",
      distractors: [
        "Full bibliography citations, raw code dumps, and future thank-you notes",
        "First-person diary reflections on sleepless debugging",
        "Placeholder sentences saying 'results will be discussed inside section 4'",
      ],
      hint: "An abstract must stand alone independently of the full paper.",
      explanation: "Summarize objective, method, concrete findings, and impact in compact prose.",
    },
  ];
  const item = items[i % items.length];
  const tag =
    tier === "foundation"
      ? `[Comm Core #${i}]`
      : tier === "application"
      ? `[Business Writing #${i}]`
      : tier === "synthesis"
      ? `[Technical Spec #${i}]`
      : `[Executive Critique #${i}]`;

  return buildChoiceQuestion({
    id,
    topicId: "eng-tech-writing",
    tier,
    rotateIndex: i,
    prompt: `${tag} ${item.prompt}`,
    correctAnswer: item.correct,
    distractors: item.distractors,
    hint: item.hint,
    explanation: item.explanation,
    misconceptionNote: "Clarity + brevity + verifiable facts form the backbone of professional communication.",
  });
}

export function generateEnglishQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;

  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-${tier}-${k + 1}`;
      if (topicId === "eng-precis-core") {
        out.push(genEngPrecisCore(tier, seq, id));
      } else if (topicId === "eng-precis-practice") {
        out.push(genEngPrecisPractice(tier, seq, id));
      } else if (topicId === "eng-grammar-voice") {
        out.push(genEngGrammarVoice(tier, seq, id));
      } else {
        out.push(genEngTechWriting(tier, seq, id));
      }
    }
  }
  return out;
}
