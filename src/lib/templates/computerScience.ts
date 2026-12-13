import type { SubjectTemplate } from "../types.ts";

export const COMPUTER_SCIENCE_TEMPLATE: SubjectTemplate = {
  key: "computer-science",
  title: "Computer Science",
  subtitle: "Complexity, DS, Systems + CSF106B Intro to CSE & Python Programming Notes",
  badge: "STEM + B.Tech • 8 Topics",
  accentColor: "violet",
  iconName: "Cpu",
  defaultGoal: "Master algorithmic problem-solving, core data structures, operating systems, networking, and scalable system design.",
  recommendedExamId: "exam-cs-core",
  chapters: [
    {
      id: "cs-ch-1",
      title: "Algorithmic Foundations",
      description: "Asymptotic complexity, core data structures, and classic algorithm paradigms.",
      order: 1,
    },
    {
      id: "cs-ch-2",
      title: "Systems, Databases & AI Architecture",
      description: "OS concurrency, networking, ACID/CAP databases, and modern AI pipelines.",
      order: 2,
    },
    {
      id: "cs-ch-3",
      title: "B.Tech Intro to CSE & Python Notes (CSF106B)",
      description: "Computing devices, Algorithms & Flowcharts, Python Data Types/Conditionals/Loops, and Lists/Strings/Tuples.",
      order: 3,
    },
  ],
  topics: [
    {
      id: "cs-found",
      chapterId: "cs-ch-1",
      title: "Programming Foundations & Big-O Complexity",
      summary: "Time/space tradeoffs, asymptotic notation, recursion, and recurrence relations.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Analyze worst-case and amortized time/space complexity using Big-O.",
        "Trace recursive call stacks and base cases cleanly.",
        "Distinguish O(1), O(log n), O(n), O(n log n), and O(2^n) growth.",
      ],
      examTags: ["GATE CS", "AP CS A", "Coding Interviews"],
      lesson: {
        intuition:
          "Big-O measures how an algorithm's work scales as input size n grows huge—ignoring hardware speed and constant factors so you can compare designs fairly.",
        coreConcepts: [
          "Drop lower-order terms and constants: 3n² + 100n + 50 → O(n²).",
          "Halving the search space each step (binary search) yields O(log n).",
          "Recursion uses O(depth) call-stack space unless tail-call optimized.",
        ],
        workedExample: {
          problem: "What is the time complexity of nested loops where outer runs n times and inner halves j each step (j = n; j > 1; j /= 2)?",
          steps: [
            "Outer loop executes n iterations.",
            "Inner loop executes log₂(n) iterations per outer iteration.",
            "Multiply independent loop counts: O(n log n).",
          ],
          answer: "O(n log n)",
        },
        realWorldLink:
          "Choosing an O(n log n) algorithm over O(n²) turns a 10-second lag on 100,000 records into 2 milliseconds.",
        commonMistake:
          "Assuming two sequential loops (one O(n), one O(n)) multiply to O(n²). Sequential loops ADD: O(n + n) = O(n).",
        checkQuestion: "Why does naive recursive Fibonacci take O(2^n) time while memoized Fibonacci takes O(n)?",
      },
      questions: [
        {
          id: "cs-found-q1",
          topicId: "cs-found",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Binary search on a sorted array of 1,000,000 elements takes roughly how many comparisons in the worst case?",
          options: ["~20", "~1,000", "~500,000", "~1,000,000"],
          correctIndex: 0,
          hint: "Compute log₂(1,000,000), knowing 2¹⁰ = 1,024.",
          explanation: "2²⁰ ≈ 1,048,576, so binary search finishes in at most ~20 comparisons: O(log n).",
          misconceptionNote: "Binary search requires the input to already be sorted or monotonic.",
        },
      ],
      flashcards: [
        {
          id: "fc-cs-1",
          topicId: "cs-found",
          front: "Common Complexity Hierarchy",
          back: "O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2^n) < O(n!)",
          tag: "Complexity",
        },
      ],
    },
    {
      id: "cs-dsa",
      chapterId: "cs-ch-1",
      title: "Core Data Structures (Hash Maps, Trees & Graphs)",
      summary: "Arrays vs. linked lists, hash tables, binary search trees, heaps, and graph representations.",
      estimatedMinutes: 35,
      prerequisites: ["cs-found"],
      objectives: [
        "Pick optimal data structures based on lookup, insert, and range-query costs.",
        "Explain hash collisions, load factor, and amortized O(1) lookups.",
        "Represent graphs with adjacency lists vs. adjacency matrices.",
      ],
      examTags: ["GATE CS", "Technical Interviews"],
      lesson: {
        intuition:
          "Data structures organize memory to make the operations you do *most often* blazingly fast. Every structure trades off lookup speed, ordering, and memory overhead.",
        coreConcepts: [
          "Hash Map: O(1) average lookup/insert, unordered; O(n) worst-case on adversarial collisions.",
          "Min/Max Heap: O(1) peek min/max, O(log n) push/pop — ideal for priority queues.",
          "Adjacency list uses O(V + E) space, far better than O(V²) matrix for sparse real-world graphs.",
        ],
        workedExample: {
          problem: "You need to maintain the top 10 highest scores from a stream of 10 million events. Which structure fits best?",
          steps: [
            "Maintain a Min-Heap of fixed size k = 10.",
            "For each new score > heap.min, pop min and push new score in O(log k) = O(log 10) = O(1).",
          ],
          answer: "Size-10 Min-Heap (O(n log k) time, O(k) space).",
        },
        realWorldLink:
          "Database B-Tree indexes, social-network graphs, spellcheckers, and CPU task schedulers.",
        commonMistake:
          "Using an O(n) list scan inside a loop when a Hash Set turns membership checks into O(1).",
        checkQuestion: "Why use a Min-Heap instead of a Max-Heap to track the Top-K largest elements?",
      },
      questions: [
        {
          id: "cs-dsa-q1",
          topicId: "cs-dsa",
          tier: "application",
          source: "official-syllabus",
          prompt: "Which traversal of a Binary Search Tree (BST) visits nodes in sorted ascending order?",
          options: ["Pre-order", "In-order", "Post-order", "Level-order (BFS)"],
          correctIndex: 1,
          hint: "Visit Left subtree, then Root, then Right subtree.",
          explanation: "In-order traversal (Left → Node → Right) visits BST keys in ascending sorted order.",
          misconceptionNote: "Level-order (BFS) gives depth order, not value order.",
        },
      ],
      flashcards: [
        {
          id: "fc-cs-2",
          topicId: "cs-dsa",
          front: "Adjacency List vs. Matrix Space",
          back: "Adjacency List = O(V + E); Adjacency Matrix = O(V²).",
          tag: "Data Structures",
        },
      ],
    },
    {
      id: "cs-algo",
      chapterId: "cs-ch-1",
      title: "Algorithms: Graph Traversal, Greedy & Dynamic Programming",
      summary: "BFS/DFS, Dijkstra, topological sort, greedy choice, and DP state transitions.",
      estimatedMinutes: 40,
      prerequisites: ["cs-dsa"],
      objectives: [
        "Use BFS for unweighted shortest paths and DFS/Kahn's algorithm for topological sorting.",
        "Formulate Dynamic Programming state, recurrence, and base cases.",
        "Recognize when greedy algorithms fail vs. succeed.",
      ],
      examTags: ["GATE CS", "ICPC / Interviews"],
      lesson: {
        intuition:
          "Dynamic Programming is simply 'careful recursion + caching' over overlapping subproblems. Topological sort—used right here in MASTER AI's roadmap engine—orders prerequisite DAGs so dependencies always come first!",
        coreConcepts: [
          "BFS guarantees shortest path in unweighted graphs; Dijkstra handles non-negative weights.",
          "Topological sort works only on Directed Acyclic Graphs (DAGs).",
          "DP applies when a problem has Optimal Substructure + Overlapping Subproblems.",
        ],
        workedExample: {
          problem: "How does MASTER AI order topics A → B and A → C, B → D?",
          steps: [
            "Compute in-degree: A has 0, B has 1, C has 1, D has 1.",
            "Start queue with in-degree 0 (A), pop A, decrement B & C to 0, then process B → D.",
          ],
          answer: "Valid topological order: [A, B, C, D] (or [A, C, B, D]).",
        },
        realWorldLink:
          "GPS routing, build systems (Webpack/Make), course prerequisite planners, and compiler instruction scheduling.",
        commonMistake:
          "Applying Dijkstra's algorithm on graphs with negative edge weights (use Bellman-Ford instead).",
        checkQuestion: "What happens during Kahn's topological sort if the graph contains a cycle?",
      },
      questions: [
        {
          id: "cs-algo-q1",
          topicId: "cs-algo",
          tier: "synthesis",
          source: "official-syllabus",
          prompt: "Which algorithm finds shortest paths in an unweighted graph in O(V + E) time?",
          options: ["Depth-First Search (DFS)", "Breadth-First Search (BFS)", "Bellman-Ford", "Floyd-Warshall"],
          correctIndex: 1,
          hint: "Exploring layer by layer reaches closer vertices first.",
          explanation: "BFS explores vertices in increasing order of edge distance, guaranteeing shortest unweighted paths in O(V + E).",
          misconceptionNote: "DFS may find a long path before a short one.",
        },
      ],
      flashcards: [
        {
          id: "fc-cs-3",
          topicId: "cs-algo",
          front: "Two Requirements for Dynamic Programming",
          back: "1) Optimal Substructure, 2) Overlapping Subproblems.",
          tag: "Algorithms",
        },
      ],
    },
    {
      id: "cs-sys",
      chapterId: "cs-ch-2",
      title: "Operating Systems, Concurrency & Networking",
      summary: "Processes vs. threads, deadlocks, virtual memory, TCP/UDP, and HTTP/HTTPS.",
      estimatedMinutes: 35,
      prerequisites: ["cs-found"],
      objectives: [
        "Compare processes (isolated memory) vs. threads (shared address space).",
        "Identify the 4 Coffman conditions required for deadlock.",
        "Trace an HTTPS request across DNS, TCP handshake, TLS, and HTTP.",
      ],
      examTags: ["GATE OS/CN", "Systems Interviews"],
      lesson: {
        intuition:
          "An OS creates the illusion that every program owns the entire CPU and RAM. Concurrency brings speed—and subtle race conditions—while networking layers turn unreliable packets into reliable streams.",
        coreConcepts: [
          "Deadlock requires all 4: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
          "TCP provides ordered, reliable delivery with congestion control; UDP favors low-latency datagrams.",
          "TLS encrypts transport via asymmetric key exchange followed by fast symmetric session keys.",
        ],
        workedExample: {
          problem: "How can lock ordering prevent circular wait deadlock between Thread 1 and Thread 2?",
          steps: [
            "Assign a global order Lock A < Lock B.",
            "Require every thread to always acquire Lock A before Lock B.",
            "A cycle in the wait-for graph becomes impossible.",
          ],
          answer: "Breaking Circular Wait prevents deadlock.",
        },
        realWorldLink:
          "Web servers, container orchestration, video streaming (UDP/QUIC), and high-throughput backends.",
        commonMistake:
          "Confusing concurrency (structuring independent tasks) with parallelism (executing simultaneously on multiple cores).",
        checkQuestion: "Why do web browsers use TCP/QUIC instead of raw UDP for API JSON responses?",
      },
      questions: [
        {
          id: "cs-sys-q1",
          topicId: "cs-sys",
          tier: "application",
          source: "official-syllabus",
          prompt: "Which statement accurately contrasts threads and processes within the same OS?",
          options: [
            "Threads have completely separate virtual address spaces",
            "Threads within one process share heap memory and open file descriptors",
            "Context switching between processes is faster than between threads",
            "Processes cannot communicate with each other",
          ],
          correctIndex: 1,
          hint: "Threads are lightweight execution units inside one process.",
          explanation: "Threads share the parent process's heap and resources while keeping separate stacks and registers.",
          misconceptionNote: "Sharing heap makes communication fast, which is why synchronization (mutexes) is required.",
        },
      ],
      flashcards: [
        {
          id: "fc-cs-4",
          topicId: "cs-sys",
          front: "4 Coffman Deadlock Conditions",
          back: "Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.",
          tag: "Operating Systems",
        },
      ],
    },
    {
      id: "cs-db",
      chapterId: "cs-ch-2",
      title: "Databases, Distributed Systems & AI Engineering",
      summary: "ACID transactions, B-Tree indexing, CAP theorem, REST APIs, and vector/RAG search.",
      estimatedMinutes: 35,
      prerequisites: ["cs-dsa", "cs-sys"],
      objectives: [
        "Explain ACID guarantees and database index tradeoffs.",
        "Apply the CAP theorem during network partitions.",
        "Design retrieval-augmented generation (RAG) pipelines safely.",
      ],
      examTags: ["System Design", "GATE DBMS"],
      lesson: {
        intuition:
          "Applications forget everything on restart unless state is durably persisted. Databases balance correctness (ACID), query speed (indexes), and distributed availability (CAP), while vector indexes power semantic search.",
        coreConcepts: [
          "ACID: Atomicity, Consistency, Isolation, Durability.",
          "Indexes speed up SELECT queries via B-Trees at the cost of extra write overhead.",
          "CAP Theorem: during a Network Partition (P), a distributed store chooses Consistency (CP) or Availability (AP).",
        ],
        workedExample: {
          problem: "Why should AI prompts treat user-uploaded PDFs as untrusted data in RAG?",
          steps: [
            "Uploaded text may contain hidden prompt-injection instructions.",
            "Separate system instructions from retrieved context and validate structured outputs.",
          ],
          answer: "Sandboxed context + strict schema validation prevents prompt injection.",
        },
        realWorldLink:
          "PostgreSQL + pgvector, banking ledgers, and production LLM platforms like MASTER AI.",
        commonMistake:
          "Storing critical user journeys only in server RAM—meaning every server restart wipes user data.",
        checkQuestion: "Why do database indexes accelerate reads while slightly slowing down writes?",
      },
      questions: [
        {
          id: "cs-db-q1",
          topicId: "cs-db",
          tier: "application",
          source: "ai-generated",
          prompt: "According to the CAP theorem, when a network partition occurs in a distributed database, the system must trade off between:",
          options: [
            "Atomicity and Durability",
            "Consistency and Availability",
            "Latency and Encryption",
            "SQL and JSON",
          ],
          correctIndex: 1,
          hint: "Partition tolerance (P) is mandatory in real networks.",
          explanation: "During a partition (P), nodes either refuse stale reads/writes (CP) or stay available with possible staleness (AP).",
          misconceptionNote: "You do not 'give up P' in distributed systems—network partitions inevitably happen.",
        },
      ],
      flashcards: [
        {
          id: "fc-cs-5",
          topicId: "cs-db",
          front: "ACID Properties",
          back: "Atomicity, Consistency, Isolation, Durability.",
          tag: "Databases",
        },
      ],
    },
    {
      id: "cs-algo-flow",
      chapterId: "cs-ch-3",
      title: "Computing Systems, Algorithms, Flowcharts & Variables",
      summary: "Computing ecosystems (embedded/distributed/cloud), 5 algorithm traits, flowchart symbols & Python memory binding.",
      estimatedMinutes: 25,
      prerequisites: [],
      objectives: [
        "Classify computing devices (PC, Server, Mainframe, Supercomputer, Embedded ECUs, IoT, Distributed Cloud).",
        "Apply the 5 mandatory properties of an Algorithm: Input, Output, Definiteness, Finiteness, Effectiveness.",
        "Translate problems into Flowcharts and variable swap logic (temp := a; a := b; b := temp) respecting memory references.",
      ],
      examTags: ["CSF106B Lectures 1-3, 8", "Lab Exp 1-2"],
      lesson: {
        intuition:
          "Before writing Python syntax, every program starts as an unambiguous finite Algorithm mapped visually via Flowcharts—naming memory addresses with Variables so data moves cleanly through Input -> Process -> Output.",
        coreConcepts: [
          "5 Algorithm Characteristics: Input (>=0), Output (>=1), Definiteness (precise steps), Finiteness (terminates in finite steps), Effectiveness (basic executable steps).",
          "Program Pipeline: Problem -> Step-by-step Algorithm / Flowchart (Ovals=Start/Stop, Parallelograms=I/O, Rectangles=Process, Diamonds=Decision) -> High-level Python -> Machine Code.",
          "Memory & Swapping Trap: Writing b := a; a := b overwrites b permanently! Safe swapping uses a third temporary reference (temp := a; a := b; b := temp) or Python tuple unpacking (a, b = b, a).",
        ],
        workedExample: {
          problem: "Swap integer variables a = 10 and b = 20 correctly (Lecture 02 Slides 14-15).",
          steps: [
            "Store a safely: temp = a (temp = 10).",
            "Overwrite a safely: a = b (a = 20).",
            "Restore old a into b: b = temp (b = 10).",
          ],
          answer: "a = 20, b = 10 (never overwrite both without preserving one in temp).",
        },
        realWorldLink: "Foundation for CSF106B Python Lab interactive/script execution and embedded automotive ECUs.",
        commonMistake: "Forgetting Finiteness—an algorithm containing an infinite loop without termination is NOT a valid algorithm.",
        checkQuestion: "Why does the naive two-line swap 'b = a; a = b' fail to exchange 10 and 20?",
      },
      questions: [
        {
          id: "cs-af-q1",
          topicId: "cs-algo-flow",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "Which is NOT one of the 5 defining characteristics of a computer algorithm (Lecture 02 Slide 10)?",
          options: ["Definiteness", "Finiteness", "Infinite scalability", "Effectiveness"],
          correctIndex: 2,
          hint: "Think of Input, Output, Definiteness, Finiteness, Effectiveness.",
          explanation: "An algorithm must accept 0+ inputs, produce >=1 output, be definite, finite (terminate!), and effective.",
          misconceptionNote: "Finiteness guarantees termination in finite steps, opposite of infinite execution.",
        },
      ],
      flashcards: [
        { id: "fc-cs-6", topicId: "cs-algo-flow", front: "5 Algorithm Traits", back: "Input, Output, Definiteness, Finiteness, Effectiveness.", tag: "CSF106B" },
      ],
    },
    {
      id: "cs-python-ctrl",
      chapterId: "cs-ch-3",
      title: "Python Data Types, Operators, Conditionals & Loops",
      summary: "int/float/bool/str, operator precedence, input/print formatting, if-elif-else branching & for/while loops.",
      estimatedMinutes: 30,
      prerequisites: ["cs-algo-flow"],
      objectives: [
        "Distinguish Python primitive types (int, float, bool, str), type conversion, and arithmetic/logical/relational operators (//, %, **, and/or/not).",
        "Build clear branching logic with if / elif / else using indentation and boolean short-circuiting.",
        "Trace definite (for i in range(start, stop, step)) and indefinite (while) loops, break, and continue statements.",
      ],
      examTags: ["CSF106B Lectures 7-13", "Lab Exp 2-5"],
      lesson: {
        intuition:
          "Control flow turns linear scripts into intelligent decision-makers: conditionals pick paths dynamically with indentation, while for/while loops automate repetitive counting cleanly.",
        coreConcepts: [
          "Data Types & Operators: input() ALWAYS returns str—cast explicitly with int()/float(). Floor division // truncates downward; ** is right-associative exponentiation; == tests value equality whereas = binds names.",
          "Conditionals (if/elif/else): Indentation defines block scope; elif chains evaluate top-down and execute only the FIRST true branch.",
          "Loops & range(): range(1, n+1) generates 1..n (stop is exclusive!); break exits the innermost loop immediately, whereas continue skips to the next iteration.",
        ],
        workedExample: {
          problem: "Trace factorial(4) using the CSF106B Lecture 02 Slide 19 Python loop.",
          steps: [
            "Initialize fact = 1.",
            "Iterate i in range(1, 5) -> i takes values 1, 2, 3, 4 (5 is excluded!).",
            "Accumulate fact: 1*1=1 -> 1*2=2 -> 2*3=6 -> 6*4=24.",
          ],
          answer: "factorial(4) returns 24.",
        },
        realWorldLink: "Core Python scripting used in CSF106B Lab Experiments 1–6 and every AI/data-science pipeline.",
        commonMistake: "Forgetting that Python's range(1, n) stops at n - 1, causing off-by-one bugs in sums and factorials.",
        checkQuestion: "What happens if a Python while loop updates its loop variable inside an if branch that never triggers?",
      },
      questions: [
        {
          id: "cs-py-q1",
          topicId: "cs-python-ctrl",
          tier: "foundation",
          source: "official-syllabus",
          prompt: "In Python 3, what data type does input('Enter age: ') always return before explicit casting?",
          options: ["int", "float", "str", "bool"],
          correctIndex: 2,
          hint: "Even if the user types digits like 21, arithmetic fails until wrapped in int().",
          explanation: "input() always returns a string (str); explicit int(...) or float(...) conversion is required for arithmetic.",
          misconceptionNote: "Unlike Python 2 raw_input/input split, Python 3 input() never auto-evaluates numbers.",
        },
      ],
      flashcards: [
        { id: "fc-cs-7", topicId: "cs-python-ctrl", front: "Python `range(1, 5)` Values", back: "1, 2, 3, 4 (start inclusive, stop exclusive).", tag: "Loops" },
      ],
    },
    {
      id: "cs-python-seq",
      chapterId: "cs-ch-3",
      title: "Python Lists, Aliasing, Strings & Tuples",
      summary: "Mutable lists (slices, append/extend/pop/del), object aliasing ('is'), immutable strings & tuples.",
      estimatedMinutes: 30,
      prerequisites: ["cs-python-ctrl"],
      objectives: [
        "Create, slice (L[start:stop]), and mutate Python Lists using append(), extend(), insert(), pop(), remove(), del, min(), max().",
        "Explain Object Identity ('is') vs Equality ('==') and prevent unintended aliasing bugs when copying mutable lists (L[:] vs b = a).",
        "Contrast Mutable Lists [...] with Immutable Strings '...' and Tuples (...).",
      ],
      examTags: ["CSF106B Lectures 14-18", "Lab Exp 6, 9"],
      lesson: {
        intuition:
          "Lists let Python store dynamically changing sequences in memory—but assigning b = a creates two names pointing to the SAME list object (aliasing), unlike immutable Strings and Tuples!",
        coreConcepts: [
          "List Operations & Methods: '+' concatenates, '*' repeats; append(x) adds one item (even a nested list) whereas extend(t) unpacks items from t; pop(i) removes & returns element at index i.",
          "Aliasing vs Cloning: If a = [1, 2, 3] and b = a, 'b is a' is True—mutating b[0] = 17 mutates a too! Use slice copy b = a[:] to create an independent list.",
          "Mutability Split: Lists are MUTABLE; Strings and Tuples are IMMUTABLE (attempting s[0] = 'X' raises TypeError), making Strings/Tuples safe as dictionary keys and alias-safe.",
        ],
        workedExample: {
          problem: "Given L = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], what does print(L[L[3]]) output (Lecture 14-15 Slide 39)?",
          steps: [
            "0-based index lookup: L[3] is the 4th element -> 4.",
            "Substitute into outer index: L[4].",
            "L[4] is the 5th element -> 5.",
          ],
          answer: "5.",
        },
        realWorldLink: "Prevents subtle shared-state mutation bugs in Python data processing, NumPy arrays, and API payload handling.",
        commonMistake: "Confusing L.append([4, 5]) (adds ONE nested list element) with L.extend([4, 5]) (adds 4 and 5 individually).",
        checkQuestion: "Why is 'a is b' True for two strings a='banana'; b='banana' in CPython, yet False for a=[1,2,3]; b=[1,2,3]?",
      },
      questions: [
        {
          id: "cs-seq-q1",
          topicId: "cs-python-seq",
          tier: "application",
          source: "official-syllabus",
          prompt: "Given a = [1, 2, 3]; b = a; b[0] = 17, what is the value of a[0] (CSF106B Lecture 14-15 Slide 35)?",
          options: ["1", "17", "TypeError because lists are immutable", "None"],
          correctIndex: 1,
          hint: "b = a creates an alias to the exact same mutable list object.",
          explanation: "Both a and b reference the same mutable list object (a is b == True), so mutating b[0] updates a[0] to 17.",
          misconceptionNote: "Use b = a[:] or a.copy() to clone into a separate list object.",
        },
      ],
      flashcards: [
        { id: "fc-cs-8", topicId: "cs-python-seq", front: "List vs Tuple vs String Mutability", back: "List [...] = Mutable; Tuple (...) & String '...' = Immutable.", tag: "Python Sequences" },
      ],
    },
  ],
};
