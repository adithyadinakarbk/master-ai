import type { AssessmentQuestion, QuestionTier } from "../types.ts";
import { buildChoiceQuestion, numericDistractors, TIER_PLAN } from "./helpers.ts";

function genCsFound(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const exp = (i % 10) + 6; // 6..15
  const n = Math.pow(2, exp);

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-found",
      tier,
      rotateIndex: i,
      prompt: `Binary search on a sorted array of ${n.toLocaleString()} elements requires at most about how many comparisons?`,
      correctAnswer: `~${exp}`,
      distractors: [`~${n / 2}`, `~${exp * exp}`, `~${n}`],
      hint: `Compute log₂(${n}).`,
      explanation: `2^${exp} = ${n.toLocaleString()}, so binary search finishes in O(log n) ≈ ${exp} steps.`,
      misconceptionNote: "Linear search is O(n); binary search cuts the array in half every step.",
    });
  }

  if (tier === "application") {
    const patterns = [
      { code: "for (i=0..n) { for (j=0..n) sum++; }", bigO: "O(n²)" },
      { code: "for (i=0..n) sum++; for (j=0..n) sum++;", bigO: "O(n)" },
      { code: "for (i=0..n) { for (j=n; j>1; j/=2) count++; }", bigO: "O(n log n)" },
      { code: "return arr[0] + arr[arr.length - 1];", bigO: "O(1)" },
    ];
    const p = patterns[i % patterns.length];
    return buildChoiceQuestion({
      id,
      topicId: "cs-found",
      tier,
      rotateIndex: i,
      prompt: `What is the tightest Big-O time complexity of: \`${p.code}\`?`,
      correctAnswer: p.bigO,
      distractors: patterns.filter((x) => x.bigO !== p.bigO).map((x) => x.bigO),
      hint: "Multiply nested loop counts; add sequential loop counts and drop constants.",
      explanation: `Analyzing iteration counts gives ${p.bigO}.`,
      misconceptionNote: "Sequential loops add (O(n) + O(n) = O(n)), whereas nested loops multiply.",
    });
  }

  if (tier === "synthesis") {
    const depth = (i % 5) + 4;
    return buildChoiceQuestion({
      id,
      topicId: "cs-found",
      tier,
      rotateIndex: i,
      prompt: `A recursive function makes 1 recursive call on size (n - 1) down to base case n = 0. For n = ${depth * 100}, what is its auxiliary call-stack space complexity?`,
      correctAnswer: "O(n)",
      distractors: ["O(1)", "O(log n)", "O(2^n)"],
      hint: "Count the maximum depth of active stack frames at once.",
      explanation: `With ${depth * 100} active frames before returning, recursion depth is O(n).`,
      misconceptionNote: "Even if each call does O(1) work, call-stack frames accumulate in memory.",
    });
  }

  // challenge
  return buildChoiceQuestion({
    id,
    topicId: "cs-found",
    tier,
    rotateIndex: i,
    prompt: `By the Master Theorem, what is the solution to T(n) = 2T(n/2) + O(n) (e.g. Merge Sort)?`,
    correctAnswer: "O(n log n)",
    distractors: ["O(n)", "O(n²)", "O(log n)"],
    hint: "Here a = 2, b = 2, so n^(log_b a) = n^1 matches the combine cost f(n) = O(n).",
    explanation: `Case 2 of the Master Theorem applies: T(n) = Θ(n log n).`,
    misconceptionNote: "Halving inputs does not make Merge Sort O(log n) because all n elements are merged per level.",
  });
}

function genCsDsa(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const ops = [
    { ds: "Hash Table (average lookup)", cost: "O(1)" },
    { ds: "Min-Heap (extract-min)", cost: "O(log n)" },
    { ds: "Sorted Array (binary search)", cost: "O(log n)" },
    { ds: "Dynamic Array (append, amortized)", cost: "O(1)" },
    { ds: "Linked List (search by value)", cost: "O(n)" },
  ];
  const op = ops[i % ops.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-dsa",
      tier,
      rotateIndex: i,
      prompt: `What is the time complexity of ${op.ds}?`,
      correctAnswer: op.cost,
      distractors: ["O(1)", "O(log n)", "O(n)", "O(n²)"].filter((c) => c !== op.cost),
      hint: "Recall how elements are indexed or traversed in this structure.",
      explanation: `${op.ds} runs in ${op.cost} time.`,
      misconceptionNote: "Check whether lookups use direct addressing, tree height, or linear scanning.",
    });
  }

  if (tier === "application") {
    const k = (i % 5) + 5;
    return buildChoiceQuestion({
      id,
      topicId: "cs-dsa",
      tier,
      rotateIndex: i,
      prompt: `You want the Top-${k} largest items from a stream of 50 million events using O(${k}) memory. Which structure is optimal?`,
      correctAnswer: `Size-${k} Min-Heap`,
      distractors: [`Size-${k} Max-Heap`, `Unsorted Linked List`, `Adjacency Matrix`],
      hint: "To evict the smallest member of the top-K set in O(1)/O(log k), keep the minimum at the root.",
      explanation: `A Min-Heap of size ${k} lets you compare incoming items against the k-th largest root in O(1) and replace in O(log k).`,
      misconceptionNote: "A Max-Heap gives the largest at the root, making it harder to evict the smallest of the top-K.",
    });
  }

  if (tier === "synthesis") {
    const travs = [
      { goal: "sorted ascending keys in a BST", t: "In-order (Left, Root, Right)" },
      { goal: "cloning/serializing tree structure from root down", t: "Pre-order (Root, Left, Right)" },
      { goal: "safe bottom-up deletion / freeing child nodes first", t: "Post-order (Left, Right, Root)" },
      { goal: "shortest distance in levels from root", t: "Level-order (BFS Queue)" },
    ];
    const tr = travs[i % travs.length];
    return buildChoiceQuestion({
      id,
      topicId: "cs-dsa",
      tier,
      rotateIndex: i,
      prompt: `Which binary tree traversal is best suited for: ${tr.goal}?`,
      correctAnswer: tr.t,
      distractors: travs.filter((x) => x.t !== tr.t).map((x) => x.t),
      hint: "Match when the parent node needs to be processed relative to its children.",
      explanation: `${tr.t} achieves ${tr.goal}.`,
      misconceptionNote: "Only In-order traversal produces sorted keys on a Binary Search Tree.",
    });
  }

  // challenge
  const v = ((i % 4) + 1) * 1000;
  return buildChoiceQuestion({
    id,
    topicId: "cs-dsa",
    tier,
    rotateIndex: i,
    prompt: `A sparse social graph has V = ${v} nodes and E = ${v * 3} edges. Which representation minimizes memory while supporting fast neighbor iteration?`,
    correctAnswer: "Adjacency List — O(V + E) space",
    distractors: [
      "Adjacency Matrix — O(V²) space",
      "Complete Edge Matrix — O(E²) space",
      "Fixed Binary Heap — O(V log V) space",
    ],
    hint: `Compare ${v + v * 3} entries vs. ${v * v} entries.`,
    explanation: `An adjacency list stores only existing edges in O(V + E), avoiding millions of empty matrix zeros.`,
    misconceptionNote: "Adjacency matrices win only for dense graphs or O(1) edge-existence queries.",
  });
}

function genCsAlgo(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const algos = [
    { name: "BFS", use: "Shortest path in an unweighted graph", bad: "Negative-weight cycles" },
    { name: "Dijkstra's Algorithm", use: "Single-source shortest path with non-negative weights", bad: "Negative edge weights" },
    { name: "Kahn's Algorithm / Topological Sort", use: "Ordering tasks in a Directed Acyclic Graph (DAG)", bad: "Graphs containing cycles" },
    { name: "Bellman-Ford", use: "Shortest paths even with negative edge weights (and cycle detection)", bad: "Fastest on unweighted graphs" },
  ];
  const al = algos[i % algos.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-algo",
      tier,
      rotateIndex: i,
      prompt: `What is the primary strength of ${al.name}?`,
      correctAnswer: al.use,
      distractors: algos.filter((x) => x.use !== al.use).map((x) => x.use),
      hint: "Consider edge weights, directionality, and traversal order.",
      explanation: `${al.name} is specifically designed for: ${al.use}.`,
      misconceptionNote: `Watch out: ${al.name} is NOT suitable when dealing with ${al.bad}.`,
    });
  }

  if (tier === "application") {
    const coins = (i % 5) + 10;
    return buildChoiceQuestion({
      id,
      topicId: "cs-algo",
      tier,
      rotateIndex: i,
      prompt: `When solving minimum coin change for arbitrary denominations (e.g. [1, 3, 4] for target ${coins}), why does Greedy fail while Dynamic Programming succeeds?`,
      correctAnswer: "Greedy commits locally (4+1+1 = 3 coins for 6) instead of exploring optimal subproblems (3+3 = 2 coins)",
      distractors: [
        "Greedy algorithms cannot handle arrays",
        "Dynamic Programming runs in O(1) space without states",
        "Coin change has no overlapping subproblems",
      ],
      hint: "Test target = 6 with coins [1, 3, 4].",
      explanation: `Greedy picks 4 first (needing 4+1+1 = 3 coins), whereas DP finds 3+3 = 2 coins via optimal substructure.`,
      misconceptionNote: "Greedy only works when the greedy-choice property provably holds.",
    });
  }

  if (tier === "synthesis") {
    const nodes = (i % 4) + 5;
    return buildChoiceQuestion({
      id,
      topicId: "cs-algo",
      tier,
      rotateIndex: i,
      prompt: `Running Kahn's topological sort on a ${nodes}-node curriculum graph finishes with only ${nodes - 2} nodes in the output. What does this prove?`,
      correctAnswer: "The prerequisite graph contains a directed cycle",
      distractors: [
        "The graph is disconnected but acyclic",
        "All nodes had in-degree 0",
        "BFS would also fail to visit any node",
      ],
      hint: "Nodes inside a cycle never drop to in-degree 0.",
      explanation: `If fewer than V nodes reach in-degree 0, a cyclic dependency exists among the remaining nodes.`,
      misconceptionNote: "Disconnected DAGs still sort all V nodes cleanly; only cycles stall Kahn's algorithm.",
    });
  }

  // challenge
  return buildChoiceQuestion({
    id,
    topicId: "cs-algo",
    tier,
    rotateIndex: i,
    prompt: `Which two properties must hold to convert exponential naive recursion into polynomial-time Dynamic Programming?`,
    correctAnswer: "Optimal Substructure and Overlapping Subproblems",
    distractors: [
      "Greedy Choice and Strict Monotonicity",
      "Acyclic Weights and Constant Branching",
      "Sorted Input and Zero Auxiliary Memory",
    ],
    hint: "Why does memoization reuse subproblem results?",
    explanation: "DP caches repeated (overlapping) subproblems and combines optimal sub-solutions.",
    misconceptionNote: "Divide-and-conquer like Merge Sort has optimal substructure but NON-overlapping subproblems.",
  });
}

function genCsSys(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  if (tier === "foundation") {
    const proto = i % 2 === 0 ? "TCP" : "UDP";
    return buildChoiceQuestion({
      id,
      topicId: "cs-sys",
      tier,
      rotateIndex: i,
      prompt: `In transport networking, which statement accurately describes ${proto}?`,
      correctAnswer:
        proto === "TCP"
          ? "Connection-oriented, ordered, reliable byte stream with retransmissions"
          : "Connectionless, low-overhead datagrams without guaranteed ordering",
      distractors:
        proto === "TCP"
          ? ["Unordered fire-and-forget packets", "Encrypts HTML payloads automatically without TLS", "Operates only at Layer 1 physical cables"]
          : ["Guarantees zero packet loss via 3-way handshake", "Requires synchronous ACKs for every packet", "Replaces DNS resolution"],
      hint: `Compare reliability/handshake (${proto === "TCP" ? "TCP" : "UDP"}) vs. minimal latency.`,
      explanation: `${proto} trades reliability overhead vs. low-latency simplicity.`,
      misconceptionNote: "TCP provides reliability, NOT encryption (TLS provides encryption).",
    });
  }

  if (tier === "application") {
    const coffman = ["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"];
    const chosen = coffman[i % coffman.length];
    return buildChoiceQuestion({
      id,
      topicId: "cs-sys",
      tier,
      rotateIndex: i,
      prompt: `Enforcing a global lock-acquisition order (always lock Resource A before Resource B) directly breaks which Coffman deadlock condition?`,
      correctAnswer: "Circular Wait",
      distractors: coffman.filter((c) => c !== "Circular Wait").concat(["Starvation"]),
      hint: `Consistent ordering prevents A → B → A cycles (note: ${chosen} is one of the 4 conditions).`,
      explanation: `Global lock ordering makes a circular wait cycle mathematically impossible.`,
      misconceptionNote: "Breaking ANY ONE of the 4 Coffman conditions prevents deadlock.",
    });
  }

  if (tier === "synthesis") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-sys",
      tier,
      rotateIndex: i,
      prompt: `Why is context switching between two threads of the SAME process generally faster than between two separate processes?`,
      correctAnswer: "Threads share the same virtual address space / page tables (no TLB flush needed)",
      distractors: [
        "Threads do not have their own CPU registers or call stack",
        "Processes cannot run on multi-core CPUs",
        "Threads bypass OS scheduling completely",
      ],
      hint: "What memory mapping changes when switching processes vs. threads?",
      explanation: `Sharing virtual memory keeps page tables and TLB entries intact across thread switches.`,
      misconceptionNote: "Threads DO have separate stacks and registers, even though they share heap memory.",
    });
  }

  // challenge
  const steps = ["DNS lookup → TCP 3-way handshake → TLS handshake → HTTP request/response"];
  return buildChoiceQuestion({
    id,
    topicId: "cs-sys",
    tier,
    rotateIndex: i,
    prompt: `In what exact order does a cold browser request establish an HTTPS API call?`,
    correctAnswer: steps[0],
    distractors: [
      "HTTP request → TLS handshake → DNS lookup → TCP handshake",
      "TLS handshake → DNS lookup → UDP broadcast → HTTP response",
      "TCP handshake → HTTP request → DNS lookup → TLS handshake",
    ],
    hint: "You need an IP address first, then a TCP connection, then encryption, then HTTP.",
    explanation: `Cold HTTPS flows: DNS (name→IP) → TCP (socket) → TLS (encrypted session) → HTTP.`,
    misconceptionNote: "TLS wraps the HTTP payload inside TCP, so TCP must connect before TLS negotiates.",
  });
}

function genCsDb(tier: QuestionTier, i: number, id: string): AssessmentQuestion {
  const acid = [
    { letter: "Atomicity", desc: "All operations in a transaction succeed together or all roll back" },
    { letter: "Consistency", desc: "Transactions move the database from one valid constraint-satisfying state to another" },
    { letter: "Isolation", desc: "Concurrent transactions do not corrupt each other's intermediate views" },
    { letter: "Durability", desc: "Committed data survives power loss or server restarts" },
  ];
  const a = acid[i % acid.length];

  if (tier === "foundation") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-db",
      tier,
      rotateIndex: i,
      prompt: `In ACID transactions, what does '${a.letter}' guarantee?`,
      correctAnswer: a.desc,
      distractors: acid.filter((x) => x.letter !== a.letter).map((x) => x.desc),
      hint: `Focus on the meaning of ${a.letter} in database transactions.`,
      explanation: `${a.letter}: ${a.desc}.`,
      misconceptionNote: "In-memory storage lacks Durability because restarts wipe data.",
    });
  }

  if (tier === "application") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-db",
      tier,
      rotateIndex: i,
      prompt: `Adding a B-Tree index on a PostgreSQL column \`user_id\` generally has what performance effect?`,
      correctAnswer: "Speeds up WHERE/JOIN read lookups on user_id while adding slight write/storage overhead",
      distractors: [
        "Speeds up INSERT/UPDATE writes while slowing down SELECT reads",
        "Removes the need for primary keys or migrations",
        "Automatically shards tables across continents",
      ],
      hint: "Indexes must be updated whenever rows are inserted or modified.",
      explanation: "B-Tree indexes turn O(n) table scans into O(log n) lookups, at the cost of updating the index on writes.",
      misconceptionNote: "Over-indexing write-heavy tables can degrade INSERT/UPDATE throughput.",
    });
  }

  if (tier === "synthesis") {
    return buildChoiceQuestion({
      id,
      topicId: "cs-db",
      tier,
      rotateIndex: i,
      prompt: `In a RAG (Retrieval-Augmented Generation) pipeline over user-uploaded PDFs, what is the primary security defense against prompt injection?`,
      correctAnswer: "Treat retrieved text as untrusted data, isolate system prompts, and enforce strict output validation",
      distractors: [
        "Paste user PDFs directly into the system prompt with admin privileges",
        "Disable HTTPS so payloads cannot be intercepted",
        "Execute embedded code snippets from PDFs on the backend server",
      ],
      hint: "Uploaded files may contain malicious instructions aimed at hijacking the LLM.",
      explanation: "Untrusted document text must never be trusted as system-level instructions or executed as code.",
      misconceptionNote: "Never run arbitrary learner-uploaded code directly on the application server.",
    });
  }

  // challenge
  return buildChoiceQuestion({
    id,
    topicId: "cs-db",
    tier,
    rotateIndex: i,
    prompt: `Why does storing user journeys in an unbacked in-memory Map fail production reliability requirements?`,
    correctAnswer: "Server restarts, crashes, or horizontal scaling across multiple workers lose or fragment state",
    distractors: [
      "RAM is slower to access than network disk storage",
      "JSON objects cannot be serialized in memory",
      "Browsers reject responses served from in-memory caches",
    ],
    hint: "Consider durability across restarts and multi-instance deployments.",
    explanation: "Durable persistence (e.g., PostgreSQL) ensures user data survives restarts and stays consistent across instances.",
    misconceptionNote: "Thread-safety in RAM does NOT provide persistence across restarts.",
  });
}

export function generateCsQuestions(topicId: string): AssessmentQuestion[] {
  const out: AssessmentQuestion[] = [];
  let seq = 0;
  for (const { tier, count } of TIER_PLAN) {
    for (let k = 0; k < count; k++) {
      seq += 1;
      const id = `${topicId}-bank-${tier}-${k + 1}`;
      if (topicId === "cs-found") out.push(genCsFound(tier, seq, id));
      else if (topicId === "cs-dsa") out.push(genCsDsa(tier, seq, id));
      else if (topicId === "cs-algo") out.push(genCsAlgo(tier, seq, id));
      else if (topicId === "cs-sys") out.push(genCsSys(tier, seq, id));
      else out.push(genCsDb(tier, seq, id));
    }
  }
  return out;
}
