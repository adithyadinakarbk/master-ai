import type { SubjectTemplate } from "../types.ts";

export const ENGLISH_TEMPLATE: SubjectTemplate = {
  key: "english",
  title: "Professional English",
  subtitle: "Precis Writing, 5 Cs of Condensation, Indirect Speech Grammar & Technical Précis",
  badge: "19TSH120A & Comm • 4 Topics",
  accentColor: "teal",
  iconName: "BookText",
  defaultGoal: "Master clear, concise executive and technical summarization using the 5 Cs and 1/3rd length précis principles.",
  recommendedExamId: "exam-eng-core",
  chapters: [
    {
      id: "eng-ch-1",
      title: "Precis Writing & Professional Condensation",
      description: "Qualities, 5 Essentials (5 Cs), step-by-step condensation workflow, and passage comprehension.",
      order: 1,
    },
  ],
  topics: [
    {
      id: "eng-precis-core",
      chapterId: "eng-ch-1",
      title: "Precis Writing: 5 Cs & Rules of Condensation",
      summary: "Completeness, Compactness, Conciseness, Clarity, Coherence; 1/3rd rule; third person & indirect speech.",
      estimatedMinutes: 20,
      prerequisites: [],
      objectives: [
        "Define a précis as a faithful, self-contained, lucid narrative rather than loose sentence cut-and-paste.",
        "Apply the 5 Essentials: Completeness, Compactness, Conciseness, Clarity, Coherence.",
        "Enforce grammatical rules: One-third original length, Third Person, Indirect Speech, Past Tense, and zero personal commentary.",
      ],
      examTags: ["19TSH120A Lecture 6", "Business Communication"],
      lesson: {
        intuition:
          "A great engineering précis strips away ornamental filler, illustrations, and digressions so busy leaders grasp 100% of an argument in one-third of the words—without distorting the author's meaning.",
        coreConcepts: [
          "5 Essentials of a Precis: Completeness (keep all core ideas), Compactness (unified whole), Conciseness (~1/3rd word count), Clarity (no ambiguity), Coherence (logical flow).",
          "Mandatory Voice & Tense Rules: Always write in Third Person, Indirect Speech, and Past Tense (even if the passage uses 'I', 'we', or direct quotes).",
          "Content Discipline: Assign a brief thematic Title; omit anecdotes, figures of speech, repetitions, and DO NOT insert personal opinions or criticism.",
        ],
        workedExample: {
          problem: "If a 195-word source passage is condensed into an ideal précis, what should the target word count and voice be?",
          steps: [
            "Compute target ceiling: 195 / 3 = 65 words (approx. 60–65 words).",
            "Write an evocative title capturing the central theme.",
            "Draft in original plain English using Third Person, Indirect Speech, and Past Tense.",
          ],
          answer: "~65 words in Third Person, Indirect Speech, Past Tense with a thematic title.",
        },
        realWorldLink: "Directly strengthens executive summaries, SRS problem abstracts, research paper abstracts, and sprint standups.",
        commonMistake: "Copying sentences verbatim ('cut-and-paste summarizing') or retaining first-person pronouns ('I believe...') inside the précis.",
        checkQuestion: "Why should examples, figures of speech, and digressions be omitted during précis drafting?",
      },
      questions: [
        {
          id: "eng-pc-q1",
          topicId: "eng-precis-core",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Approximately what fraction of the original passage's length should a standard précis contain?",
          options: ["One-half (50%)", "One-third (33%)", "Two-thirds (67%)", "One-tenth (10%)"],
          correctIndex: 1,
          hint: "Standard condensation target highlighted in 19TSH120A Slide 11.",
          explanation: "A précis should not exceed roughly one-third (1/3rd) of the original word count while keeping every essential point.",
          misconceptionNote: "Brevity must never sacrifice Completeness or Clarity.",
        },
      ],
      flashcards: [
        { id: "fc-eng-1", topicId: "eng-precis-core", front: "Grammatical Voice of a Precis", back: "Always Third Person, Indirect Speech, and Past Tense.", tag: "Grammar" },
      ],
    },
    {
      id: "eng-precis-practice",
      chapterId: "eng-ch-1",
      title: "Passage Condensation, Title & One-Word Substitution",
      summary: "Clause-to-phrase compression, one-word substitution, and analyzing Bertrand Russell & Dr. Johnson passages.",
      estimatedMinutes: 25,
      prerequisites: ["eng-precis-core"],
      objectives: [
        "Condense verbose clauses into tight phrases and phrases into single precise words.",
        "Identify the central theme and write an accurate title from reading passages.",
        "Extract factual answers from classical prose (e.g., dread of death passage & Russell's 'good man' irony) without adding external opinion.",
      ],
      examTags: ["19TSH120A Passage Analysis", "Verbal Precision"],
      lesson: {
        intuition:
          "Condensation is an active syntactic craft: turning a 10-word relative clause into a single noun or participle cuts noise while sharpening technical authority.",
        coreConcepts: [
          "Syntax Compression: Replace wordy clauses with phrases and phrases with single words (e.g., 'people who live sedentary lives without adventure' -> 'sedentary scholars').",
          "9-Step Workflow: Identify purpose -> Skim -> Re-read for main vs supporting ideas -> Underline -> Name Title -> Draft points -> Link smoothly -> Check 1/3rd length -> Edit.",
          "Objective Faithfulness: When summarizing ironic or argumentative prose (like Russell's critique of conventional morality), faithfully report the author's point without editorializing.",
        ],
        workedExample: {
          problem: "Summarize why sedentary, studious individuals fear death more than active individuals (19TSH120A Passage 1).",
          steps: [
            "Skim core contrast: Action/danger breeds fortitude and awareness of life's fragile tenure.",
            "Studious men (like Dr. Johnson) lack daily physical contrast, so years feel too brief relative to vast intellectual aims.",
            "Rational cure: Value life by constructive goodness rather than clinging greedily to survival.",
          ],
          answer: "Active courage tempers fear of death, whereas sedentary contemplation magnifies it unless life is valued purposefully (~60 words).",
        },
        realWorldLink: "Trains crisp API documentation, bug-report executive summaries, and GRE/placement verbal comprehension.",
        commonMistake: "Matching the exact number of paragraphs in the source text—a single well-linked précis paragraph is usually best.",
        checkQuestion: "Does a précis have to preserve the exact number of paragraphs from the original passage?",
      },
      questions: [
        {
          id: "eng-pp-q1",
          topicId: "eng-precis-practice",
          tier: "application",
          source: "official-syllabus",
          prompt: "Which technique is explicitly recommended in 19TSH120A to achieve concise phrasing?",
          options: [
            "Insert vivid metaphors and rhetorical questions",
            "Replace clauses with phrases and phrases with one-word substitutions",
            "Copy topic sentences verbatim from each paragraph",
            "Add your personal critique in the closing sentence",
          ],
          correctIndex: 1,
          hint: "Compress grammar structurally rather than quoting verbatim.",
          explanation: "Converting clauses to phrases and phrases to single precise words achieves condensation without losing meaning.",
          misconceptionNote: "Never insert personal opinions or copy sentences verbatim.",
        },
      ],
      flashcards: [
        { id: "fc-eng-2", topicId: "eng-precis-practice", front: "Paragraph Rule for Precis", back: "Need NOT match source paragraph count; merge connected points into one cohesive narrative.", tag: "Structure" },
      ],
    },
    {
      id: "eng-grammar-voice",
      chapterId: "eng-ch-1",
      title: "Professional Grammar: Voice, Speech & Parallelism",
      summary: "Active vs Passive voice control, indirect reported speech shifts, subject-verb agreement, and parallelism.",
      estimatedMinutes: 25,
      prerequisites: ["eng-precis-core"],
      objectives: [
        "Transform active executive sentences cleanly to passive voice and vice versa without changing tense.",
        "Eliminate comma splices, dangling modifiers, and faulty parallelism in technical drafts.",
      ],
      examTags: ["19TSH120A", "Workplace Grammar", "Placement Verbal"],
      lesson: {
        intuition: "Crisp grammar removes cognitive friction: matched parallel verbs and clear subjects let readers verify meaning on first glance.",
        coreConcepts: [
          "Subject-Verb Agreement ignores prepositional phrases ('Each of the servers reports...').",
          "With 'neither A nor B', the verb agrees with the closer subject B.",
          "Dangling modifiers happen when the opening participle's implied agent differs from the main clause subject.",
        ],
        workedExample: {
          problem: "Fix: 'Latency spiked at 09:00, our autoscaler added four pods.'",
          steps: [
            "Spot the comma splice joining two independent clauses.",
            "Insert a coordinator (', so') or replace comma with a semicolon (';').",
          ],
          answer: "Latency spiked at 09:00, so our autoscaler added four pods.",
        },
        realWorldLink: "Eliminates ambiguity in incident postmortems, RFC design reviews, and architecture proposals.",
        commonMistake: "Allowing plural nouns inside 'of ...' phrases to pull a singular head noun into a plural verb.",
        checkQuestion: "Why is 'Having crashed at midnight, the engineer restarted the node' ambiguous or incorrect?",
      },
      questions: [],
      flashcards: [
        { id: "fc-eng-3", topicId: "eng-grammar-voice", front: "Parallelism Rule", back: "Items linked by 'and/or' in lists or comparisons must share matching grammatical structure.", tag: "Syntax" },
      ],
    },
    {
      id: "eng-tech-writing",
      chapterId: "eng-ch-1",
      title: "Technical Writing, BLUF Emails & Abstracts",
      summary: "Bottom-Line-Up-Front executive messaging, SRS precision, quantified engineering claims, and paper abstracts.",
      estimatedMinutes: 20,
      prerequisites: ["eng-grammar-voice"],
      objectives: [
        "Lead stakeholder emails using Bottom Line Up Front (BLUF) clarity.",
        "Replace subjective adjectives with measurable engineering thresholds and testable acceptance criteria.",
      ],
      examTags: ["Technical Writing", "Executive Communication"],
      lesson: {
        intuition: "Professional writing prioritizes decision speed and verifiability—lead with the headline metric or ask, then show evidence.",
        coreConcepts: [
          "BLUF opens with decision/impact/action before background chronology.",
          "Engineering claims replace 'much faster' with measured latency/throughput ('p95 dropped from 420 ms to 95 ms').",
          "Abstracts standalone (~150–250 words) covering problem, method, key result, and impact.",
        ],
        workedExample: {
          problem: "Upgrade vague status note 'We fixed the slow server' into an executive engineering bullet.",
          steps: [
            "Add specific component and measured quantitative improvement.",
            "Include deployment verification scope.",
          ],
          answer: "Reduced checkout API p95 latency from 420 ms to 95 ms at 1,000 RPS via Postgres composite indexing (verified in production).",
        },
        realWorldLink: "Directly governs Jira RFCs, IEEE/ACM paper abstracts, client updates, and B.Tech project reports.",
        commonMistake: "Writing ambiguous requirements ('should run fast sometimes') that QA cannot turn into pass/fail tests.",
        checkQuestion: "Why must a technical abstract never contain dangling section pointers like 'seen later in Section 4'?",
      },
      questions: [],
      flashcards: [
        { id: "fc-eng-4", topicId: "eng-tech-writing", front: "BLUF Structure", back: "Bottom Line Up Front: place the core decision, status, or impact in sentence 1.", tag: "Communication" },
      ],
    },
  ],
};
