const { pool } = require('../../config/db');

const ROLE_METADATA = {
  'Software Engineer': {
    responsibilities: [
      'Design and implement modular, maintainable software components',
      'Write unit and integration tests and participate in code reviews',
      'Analyze algorithmic complexity and optimize data access paths',
    ],
    interview_topics: ['DSA', 'OOP', 'DBMS & SQL', 'Operating Systems', 'System Design Basics'],
    recommended_projects: ['URL Shortener with Analytics', 'Task Queue & Worker Service'],
  },
  'Full-Stack Developer': {
    responsibilities: [
      'Build responsive React user interfaces and RESTful Node.js APIs',
      'Design normalized relational schemas and manage database migrations',
      'Implement authentication, validation, and end-to-end testing',
    ],
    interview_topics: ['React', 'JavaScript', 'Node.js', 'REST APIs', 'PostgreSQL', 'Auth'],
    recommended_projects: ['Full-Stack Placement Tracker', 'Real-Time Collaborative Kanban Board'],
  },
  'Backend Developer': {
    responsibilities: [
      'Architect scalable REST APIs, background jobs, and auth flows',
      'Optimize PostgreSQL queries, transactions, and indexing',
      'Ensure API security, rate limiting, and structured observability',
    ],
    interview_topics: ['Node.js / Java', 'SQL & Indexing', 'Transactions', 'Caching', 'System Design'],
    recommended_projects: ['Multi-Tenant Billing API', 'Rate-Limited Webhook Dispatcher'],
  },
  'Frontend Developer': {
    responsibilities: [
      'Create accessible, responsive interfaces with React and Tailwind CSS',
      'Manage client state, form validation, and API caching cleanly',
      'Optimize Core Web Vitals, bundle splitting, and keyboard navigation',
    ],
    interview_topics: ['HTML & CSS', 'JavaScript Event Loop', 'React Hooks', 'Accessibility', 'State'],
    recommended_projects: ['Accessible Design System Library', 'Interactive Analytics Dashboard'],
  },
  'Cloud Engineer': {
    responsibilities: [
      'Provision AWS compute, storage, and IAM policies following least privilege',
      'Containerize applications with Docker and automate CI/CD pipelines',
      'Monitor logs, health checks, and network security groups',
    ],
    interview_topics: ['AWS IAM/EC2/S3', 'Linux', 'Computer Networks', 'Docker', 'CI/CD'],
    recommended_projects: ['Containerized 3-Tier AWS Deployment', 'Automated CI/CD Pipeline'],
  },
  'DevOps Engineer': {
    responsibilities: [
      'Automate build, test, and deployment workflows with GitHub Actions',
      'Manage Docker images, reverse proxies, and Linux server hardening',
      'Track uptime, error rates, and rollback procedures',
    ],
    interview_topics: ['Linux', 'Docker', 'Git & CI/CD', 'Networking', 'Shell Scripting'],
    recommended_projects: ['Zero-Downtime Docker Compose Stack', 'CI Quality Gate Template'],
  },
  'Data Analyst': {
    responsibilities: [
      'Write complex analytical SQL queries using joins, CTEs, and window functions',
      'Clean, transform, and visualize datasets in Python',
      'Communicate clear metric definitions and data quality caveats',
    ],
    interview_topics: ['SQL Window Functions', 'Python & Pandas', 'DBMS', 'Statistics'],
    recommended_projects: ['Cohort Retention SQL & Python Report', 'E-Commerce Funnel Dashboard'],
  },
  'Data Engineer': {
    responsibilities: [
      'Build reliable ETL/ELT pipelines in Python and SQL',
      'Design dimensional data models and partitioned storage',
      'Ensure data validation, idempotency, and pipeline monitoring',
    ],
    interview_topics: ['SQL', 'Python', 'PostgreSQL', 'Data Modeling', 'Linux & Git'],
    recommended_projects: ['Idempotent CSV-to-Postgres ETL Pipeline', 'Log Aggregation Warehouse'],
  },
  'QA Automation Engineer': {
    responsibilities: [
      'Write automated API, unit, and end-to-end test suites',
      'Reproduce edge-case bugs and verify regression fixes in CI',
      'Design test plans covering boundary values and security checks',
    ],
    interview_topics: ['Testing Strategy', 'JavaScript / Python', 'REST APIs', 'SQL', 'Git'],
    recommended_projects: ['Full-Stack API & UI Regression Suite', 'Contract Testing Harness'],
  },
  'Java Developer': {
    responsibilities: [
      'Develop object-oriented backend services using Java and Spring patterns',
      'Design clean domain models, interfaces, and exception hierarchies',
      'Connect services to relational databases with strong transaction safety',
    ],
    interview_topics: ['Core Java', 'OOP', 'Collections & Concurrency', 'SQL', 'DSA'],
    recommended_projects: ['Library Management REST Service', 'Concurrent Order Processor'],
  },
  'Python Developer': {
    responsibilities: [
      'Build clean Python APIs, automation scripts, and data processing tools',
      'Write modular, type-hinted Python code with pytest coverage',
      'Integrate relational databases and external REST services safely',
    ],
    interview_topics: ['Python Internals', 'OOP', 'DSA', 'SQL', 'REST APIs'],
    recommended_projects: ['FastAPI Task & Auth Service', 'CLI Log Analyzer'],
  },
};

const DSA_TOPICS = [
  { slug: 'arrays', name: 'Arrays', difficulty: 'easy', prerequisites: [], checklist: ['Two pointers', 'Sliding window', 'Prefix sums', 'Kadane algorithm'] },
  { slug: 'strings', name: 'Strings', difficulty: 'easy', prerequisites: ['Arrays'], checklist: ['Frequency maps', 'Palindromes', 'Anagram checks', 'String builder patterns'] },
  { slug: 'searching', name: 'Searching', difficulty: 'easy', prerequisites: ['Arrays'], checklist: ['Binary search on sorted arrays', 'Lower/upper bound', 'Binary search on answer'] },
  { slug: 'sorting', name: 'Sorting', difficulty: 'easy', prerequisites: ['Arrays'], checklist: ['Merge sort', 'Quick sort', 'Custom comparators', 'Counting/bucket basics'] },
  { slug: 'recursion', name: 'Recursion', difficulty: 'medium', prerequisites: ['Arrays'], checklist: ['Base cases', 'Call stack tracing', 'Recurrence relations'] },
  { slug: 'backtracking', name: 'Backtracking', difficulty: 'medium', prerequisites: ['Recursion'], checklist: ['Subsets & permutations', 'Pruning', 'Grid search'] },
  { slug: 'linked-lists', name: 'Linked Lists', difficulty: 'medium', prerequisites: ['Pointers / References'], checklist: ['Fast & slow pointers', 'In-place reversal', 'Merge two sorted lists'] },
  { slug: 'stacks', name: 'Stacks', difficulty: 'medium', prerequisites: ['Arrays'], checklist: ['Valid parentheses', 'Monotonic stack', 'Next greater element'] },
  { slug: 'queues', name: 'Queues', difficulty: 'medium', prerequisites: ['Arrays'], checklist: ['Circular queue', 'Deque sliding window', 'BFS queue pattern'] },
  { slug: 'hashing', name: 'Hashing', difficulty: 'easy', prerequisites: ['Arrays'], checklist: ['HashMap lookups', 'Two-sum pattern', 'Subarray sum equals K'] },
  { slug: 'trees', name: 'Trees', difficulty: 'medium', prerequisites: ['Recursion', 'Queues'], checklist: ['DFS traversals', 'Level-order BFS', 'Height & diameter', 'LCA'] },
  { slug: 'bst', name: 'Binary Search Trees', difficulty: 'medium', prerequisites: ['Trees'], checklist: ['Validate BST', 'Inorder sorted property', 'Kth smallest element'] },
  { slug: 'heaps', name: 'Heaps', difficulty: 'medium', prerequisites: ['Trees'], checklist: ['Min/max heap', 'Top-K elements', 'Merge K sorted lists'] },
  { slug: 'graphs', name: 'Graphs', difficulty: 'hard', prerequisites: ['Queues', 'Recursion'], checklist: ['Adjacency list', 'BFS/DFS', 'Cycle detection', 'Topological sort', 'Dijkstra'] },
  { slug: 'greedy', name: 'Greedy Algorithms', difficulty: 'medium', prerequisites: ['Sorting'], checklist: ['Interval scheduling', 'Activity selection', 'Exchange arguments'] },
  { slug: 'dynamic-programming', name: 'Dynamic Programming', difficulty: 'hard', prerequisites: ['Recursion'], checklist: ['1D memoization', '0/1 Knapsack', 'LCS / LIS', 'Grid paths'] },
  { slug: 'tries', name: 'Tries', difficulty: 'hard', prerequisites: ['Trees', 'Strings'], checklist: ['Insert & search', 'Prefix matching', 'Word dictionary'] },
];

const EXTRA_QUESTIONS = [
  // Python
  {
    skillName: 'Python',
    difficulty: 'easy',
    concept: 'Mutable Default Arguments',
    question: 'What is the danger of writing `def add_item(item, items=[]):` in Python?',
    options: [
      { text: 'The default list is created once at function definition and shared across calls', correct: true },
      { text: 'Python raises a SyntaxError when using empty lists as defaults', correct: false },
      { text: 'The list is converted to a tuple on the second call', correct: false },
      { text: 'Each call allocates a brand-new garbage-collected heap', correct: false },
    ],
    explanation: 'Default argument values in Python are evaluated once when `def` executes, so mutating a default list persists across calls. Use `items=None` instead.',
  },
  {
    skillName: 'Python',
    difficulty: 'medium',
    concept: 'Generators & Memory',
    question: 'Why does a generator function using `yield` use less memory than returning a list for large sequences?',
    options: [
      { text: 'It computes and yields one item lazily on demand without storing the full sequence', correct: true },
      { text: 'It automatically compresses values in C memory', correct: false },
      { text: 'It runs in a separate OS process', correct: false },
      { text: 'It stores items on disk instead of RAM', correct: false },
    ],
    explanation: 'Generators suspend execution between `yield` calls and produce items one at a time, keeping memory usage O(1) for iteration.',
  },
  // Java
  {
    skillName: 'Java',
    difficulty: 'easy',
    concept: 'String Immutability',
    question: 'Why is `StringBuilder` preferred over repeated `+` concatenation inside a Java loop?',
    options: [
      { text: 'String is immutable, so `+` in a loop allocates many intermediate String objects', correct: true },
      { text: 'StringBuilder runs on a GPU thread', correct: false },
      { text: 'Java forbids `+` on strings inside `for` loops', correct: false },
      { text: 'StringBuilder skips UTF-16 encoding', correct: false },
    ],
    explanation: 'Because Java `String` objects are immutable, repeated concatenation creates O(n^2) copied characters, whereas `StringBuilder` mutates an internal buffer in O(n) amortized time.',
  },
  {
    skillName: 'Java',
    difficulty: 'medium',
    concept: 'equals() and hashCode()',
    question: 'What happens if a Java class overrides `equals()` without overriding `hashCode()` and is used as a `HashMap` key?',
    options: [
      { text: 'Two equal objects may produce different hash codes, causing HashMap lookups to fail', correct: true },
      { text: 'The JVM refuses to compile the class', correct: false },
      { text: 'HashMap automatically falls back to binary search', correct: false },
      { text: 'All keys are placed in bucket 0 without error', correct: false },
    ],
    explanation: 'The Java contract requires equal objects to have equal `hashCode()` values so `HashMap` locates the same bucket.',
  },
  // Operating Systems
  {
    skillName: 'Operating Systems',
    difficulty: 'medium',
    concept: 'Processes vs Threads',
    question: 'Which resource is typically shared among threads of the same process rather than isolated per thread?',
    options: [
      { text: 'Heap memory and open file descriptors', correct: true },
      { text: 'Thread call stack', correct: false },
      { text: 'CPU program counter register', correct: false },
      { text: 'Thread-local registers', correct: false },
    ],
    explanation: 'Threads within a process share address space (heap, code, open files) while maintaining separate stacks and CPU register states.',
  },
  {
    skillName: 'Operating Systems',
    difficulty: 'hard',
    concept: 'Deadlock Conditions',
    question: 'Which of the following is NOT one of the four Coffman conditions required for a deadlock?',
    options: [
      { text: 'Preemptive scheduling', correct: true },
      { text: 'Mutual exclusion', correct: false },
      { text: 'Hold and wait', correct: false },
      { text: 'Circular wait', correct: false },
    ],
    explanation: 'Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Preemption prevents deadlock rather than causing it.',
  },
  // Computer Networks
  {
    skillName: 'Computer Networks',
    difficulty: 'easy',
    concept: 'HTTP Status Codes',
    question: 'Which HTTP status code specifically indicates that the client must authenticate to gain network/resource access?',
    options: [
      { text: '401 Unauthorized', correct: true },
      { text: '404 Not Found', correct: false },
      { text: '409 Conflict', correct: false },
      { text: '502 Bad Gateway', correct: false },
    ],
    explanation: '401 means authentication is missing or invalid; 403 Forbidden means the user is authenticated but lacks permission.',
  },
  {
    skillName: 'Computer Networks',
    difficulty: 'medium',
    concept: 'TCP vs UDP',
    question: 'Why is TCP preferred over UDP for HTTP/REST APIs?',
    options: [
      { text: 'TCP guarantees ordered, reliable, congestion-controlled byte delivery', correct: true },
      { text: 'TCP has zero handshake overhead', correct: false },
      { text: 'UDP cannot carry JSON payloads', correct: false },
      { text: 'TCP encrypts all packets by default without TLS', correct: false },
    ],
    explanation: 'TCP uses a 3-way handshake, sequence numbers, acknowledgments, and retransmissions to guarantee ordered, reliable delivery.',
  },
  // Git & Linux & Docker
  {
    skillName: 'Git & GitHub',
    difficulty: 'easy',
    concept: 'Git Fetch vs Pull',
    question: 'How does `git fetch` differ from `git pull`?',
    options: [
      { text: 'git fetch downloads remote commits without merging them into your working branch', correct: true },
      { text: 'git fetch deletes local uncommitted changes', correct: false },
      { text: 'git pull only updates tags without fetching commits', correct: false },
      { text: 'git fetch pushes local commits to origin', correct: false },
    ],
    explanation: '`git fetch` updates remote-tracking branches safely, whereas `git pull` runs `git fetch` followed by `git merge` (or `rebase`).',
  },
  {
    skillName: 'Docker & Containers',
    difficulty: 'medium',
    concept: 'Multi-Stage Builds',
    question: 'What is the primary benefit of a multi-stage Dockerfile?',
    options: [
      { text: 'It separates build dependencies from the final runtime image, reducing size and attack surface', correct: true },
      { text: 'It runs multiple containers inside one PID 1 process', correct: false },
      { text: 'It bypasses container network isolation', correct: false },
      { text: 'It eliminates the need for environment variables', correct: false },
    ],
    explanation: 'Multi-stage builds compile assets in a builder stage and copy only runtime artifacts into a slim final image.',
  },
  // System Design
  {
    skillName: 'System Design Fundamentals',
    difficulty: 'medium',
    concept: 'Caching & TTL',
    question: 'What is the purpose of setting a TTL (Time-To-Live) on cached API responses in Redis?',
    options: [
      { text: 'To bound staleness and automatically expire entries so memory is reclaimed', correct: true },
      { text: 'To encrypt cached keys using TLS', correct: false },
      { text: 'To guarantee ACID transactions across microservices', correct: false },
      { text: 'To replace database primary keys', correct: false },
    ],
    explanation: 'TTL ensures cached data does not stay stale indefinitely and prevents unbounded cache growth.',
  },
  {
    skillName: 'AWS Cloud Fundamentals',
    difficulty: 'easy',
    concept: 'IAM Least Privilege',
    question: 'What does the Principle of Least Privilege mean in AWS IAM?',
    options: [
      { text: 'Grant an identity only the specific permissions required to perform its intended task', correct: true },
      { text: 'Always attach AdministratorAccess to EC2 instances', correct: false },
      { text: 'Share one root access key across all team developers', correct: false },
      { text: 'Make S3 buckets public-read for faster downloads', correct: false },
    ],
    explanation: 'Least privilege limits blast radius if credentials or roles are compromised.',
  },
];

const INTERVIEW_QUESTIONS = [
  {
    topic: 'DSA',
    category: 'DSA interview questions',
    role_relevance: ['Software Engineer', 'Backend Developer', 'Full-Stack Developer'],
    difficulty: 'medium',
    question_text: 'How do you detect a cycle in a singly linked list in O(1) extra space?',
    answer_guide: 'Use Floyd’s Tortoise and Hare algorithm with a slow pointer (1 step) and fast pointer (2 steps). If they meet, a cycle exists; if fast reaches null, there is no cycle.',
    common_mistakes: 'Forgetting to check `fast && fast.next` before advancing fast by 2 steps, causing a null pointer error.',
    follow_ups: ['How do you find the exact starting node of the cycle?', 'What is the time complexity proof?'],
  },
  {
    topic: 'DBMS & SQL',
    category: 'DBMS and SQL',
    role_relevance: ['Backend Developer', 'Data Analyst', 'Software Engineer'],
    difficulty: 'medium',
    question_text: 'When does a database index speed up reads, and when can it hurt write performance?',
    answer_guide: 'B-tree indexes turn O(N) table scans into O(log N) lookups on selective WHERE/JOIN columns. However, every INSERT/UPDATE/DELETE on indexed columns must also update the index structure.',
    common_mistakes: 'Indexing low-cardinality boolean columns or over-indexing write-heavy tables.',
    follow_ups: ['Explain composite index column ordering (leftmost prefix rule).', 'What is a covering index?'],
  },
  {
    topic: 'OOP',
    category: 'OOP',
    role_relevance: ['Software Engineer', 'Java Developer', 'Python Developer'],
    difficulty: 'easy',
    question_text: 'Explain the difference between composition and inheritance, and when to prefer each.',
    answer_guide: 'Inheritance models an "is-a" hierarchy and couples subclasses to parent internals. Composition models "has-a" behavior by assembling focused interfaces, making testing and swapping behavior easier.',
    common_mistakes: 'Creating deep inheritance trees just to share utility methods.',
    follow_ups: ['How does the Strategy pattern use composition?'],
  },
  {
    topic: 'React',
    category: 'React',
    role_relevance: ['Frontend Developer', 'Full-Stack Developer'],
    difficulty: 'medium',
    question_text: 'What causes stale closures in React hooks like `useEffect`, and how do you fix them?',
    answer_guide: 'Omitting referenced state/props from the dependency array causes the callback to capture values from an older render. Include all reactive dependencies or use functional state updates `setCount(c => c + 1)`.',
    common_mistakes: 'Disabling exhaustive-deps lint rules instead of structuring dependencies cleanly.',
    follow_ups: ['When would you use `useRef` to hold a mutable value without triggering re-renders?'],
  },
  {
    topic: 'Node.js',
    category: 'Node.js',
    role_relevance: ['Backend Developer', 'Full-Stack Developer'],
    difficulty: 'medium',
    question_text: 'Why should CPU-intensive work be avoided on the main Node.js event loop?',
    answer_guide: 'Node.js executes JavaScript on a single main event-loop thread. Blocking it with heavy synchronous computation stalls all concurrent HTTP requests and timers. Offload to Worker Threads or a background queue.',
    common_mistakes: 'Confusing async I/O concurrency with multi-threaded CPU parallelism.',
    follow_ups: ['How do `Promise.all` and `worker_threads` differ?'],
  },
  {
    topic: 'Operating Systems',
    category: 'Operating Systems',
    role_relevance: ['Software Engineer', 'Cloud Engineer', 'DevOps Engineer'],
    difficulty: 'medium',
    question_text: 'Explain virtual memory and page faults.',
    answer_guide: 'Virtual memory maps process-local virtual addresses to physical RAM frames via page tables, providing isolation and allowing programs larger than physical RAM. A page fault occurs when a referenced page is not currently in RAM and must be loaded from disk.',
    common_mistakes: 'Thinking a page fault always means a program crash (that is a segmentation fault / invalid access).',
    follow_ups: ['What is thrashing and how does LRU page replacement help?'],
  },
  {
    topic: 'Computer Networks',
    category: 'Computer Networks',
    role_relevance: ['Backend Developer', 'Cloud Engineer', 'DevOps Engineer'],
    difficulty: 'easy',
    question_text: 'Walk through what happens from typing a URL in a browser to receiving the response.',
    answer_guide: 'DNS resolution -> TCP 3-way handshake -> TLS handshake (for HTTPS) -> HTTP request -> server routing & response -> browser HTML/CSS/JS parsing and rendering.',
    common_mistakes: 'Skipping DNS caching or the TLS handshake step.',
    follow_ups: ['How does HTTP/2 multiplexing improve over HTTP/1.1?'],
  },
  {
    topic: 'System Design',
    category: 'System Design',
    role_relevance: ['Software Engineer', 'Backend Developer'],
    difficulty: 'hard',
    question_text: 'How would you design a URL shortener that handles high read traffic?',
    answer_guide: 'Generate unique short codes (base62 counter or hash with collision check), store mappings in a primary DB, place a Redis read-through cache in front for hot URLs, and return HTTP 301/302 redirects.',
    common_mistakes: 'Ignoring cache invalidation, rate limiting, or analytics write amplification.',
    follow_ups: ['301 vs 302 redirect tradeoff for click analytics?'],
  },
  {
    topic: 'Behavioral',
    category: 'HR and behavioral questions',
    role_relevance: ['Software Engineer', 'Full-Stack Developer', 'Backend Developer', 'Frontend Developer'],
    difficulty: 'easy',
    question_text: 'Tell me about a time you debugged a difficult bug or resolved a technical disagreement.',
    answer_guide: 'Structure with STAR: Situation (context), Task (your responsibility), Action (how you isolated root cause / collaborated objectively), Result (measurable outcome and lesson learned).',
    common_mistakes: 'Spending 80% of the answer on background and skipping your specific actions and measurable result.',
    follow_ups: ['What would you do differently next time?'],
  },
];

async function seedPathPilot() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Update/insert Career Roles + rich metadata
    for (const [roleName, meta] of Object.entries(ROLE_METADATA)) {
      const existing = await client.query('SELECT id FROM career_roles WHERE LOWER(name) = LOWER($1)', [roleName]);
      if (existing.rows.length > 0) {
        await client.query('UPDATE career_roles SET metadata = $2::jsonb WHERE id = $1', [
          existing.rows[0].id,
          JSON.stringify(meta),
        ]);
      } else {
        await client.query(
          `INSERT INTO career_roles (name, description, is_active, metadata)
           VALUES ($1, $2, true, $3::jsonb)`,
          [roleName, `${roleName} placement preparation pathway.`, JSON.stringify(meta)]
        );
      }
    }

    // 2. Ensure core skills exist for extra questions
    const extraSkillDefs = [
      { name: 'Python', category: 'technical', desc: 'Python syntax, data model, standard library, and clean scripting.' },
      { name: 'Java', category: 'technical', desc: 'Core Java, OOP, collections, exceptions, and JVM fundamentals.' },
      { name: 'Operating Systems', category: 'technical', desc: 'Processes, threads, scheduling, deadlocks, and virtual memory.' },
      { name: 'Computer Networks', category: 'technical', desc: 'HTTP, TCP/UDP, DNS, TLS, and RESTful communication.' },
      { name: 'Git & GitHub', category: 'technical', desc: 'Branching, rebasing, pull requests, and collaborative workflows.' },
      { name: 'Docker & Containers', category: 'technical', desc: 'Dockerfiles, multi-stage builds, Compose, and container networking.' },
      { name: 'System Design Fundamentals', category: 'technical', desc: 'Caching, load balancing, indexing, and scalable API design.' },
      { name: 'AWS Cloud Fundamentals', category: 'technical', desc: 'IAM least privilege, EC2, S3, and cloud security basics.' },
    ];

    const skillIdByName = new Map();
    const existingSkillsRes = await client.query('SELECT id, name FROM skills');
    for (const row of existingSkillsRes.rows) {
      skillIdByName.set(row.name, row.id);
    }

    for (const sk of extraSkillDefs) {
      if (!skillIdByName.has(sk.name)) {
        const ins = await client.query(
          `INSERT INTO skills (name, category, description, is_active)
           VALUES ($1, $2, $3, true) RETURNING id`,
          [sk.name, sk.category, sk.desc]
        );
        skillIdByName.set(sk.name, ins.rows[0].id);
      }
    }

    // 3. Seed extra original MCQs idempotently
    for (const q of EXTRA_QUESTIONS) {
      const skillId = skillIdByName.get(q.skillName);
      if (!skillId) continue;

      const dup = await client.query(
        'SELECT id FROM questions WHERE skill_id = $1 AND question_text = $2',
        [skillId, q.question]
      );
      if (dup.rows.length > 0) continue;

      const qIns = await client.query(
        `INSERT INTO questions (skill_id, question_text, difficulty, is_active, concept_tested, explanation)
         VALUES ($1, $2, $3, true, $4, $5) RETURNING id`,
        [skillId, q.question, q.difficulty, q.concept, q.explanation]
      );
      const qId = qIns.rows[0].id;
      for (let i = 0; i < q.options.length; i++) {
        await client.query(
          `INSERT INTO question_options (question_id, option_text, is_correct, display_order)
           VALUES ($1, $2, $3, $4)`,
          [qId, q.options[i].text, q.options[i].correct, i + 1]
        );
      }

      // Ensure assessment_config exists for this skill
      await client.query(
        `INSERT INTO assessment_configs (skill_id, total_questions, time_limit_minutes, easy_count, medium_count, hard_count, cooldown_hours)
         VALUES ($1, 5, 10, 2, 2, 1, 0)
         ON CONFLICT (skill_id) DO NOTHING`,
        [skillId]
      );
    }

    // 4. Seed 17 DSA Topics + starter curated problems idempotently
    for (let i = 0; i < DSA_TOPICS.length; i++) {
      const t = DSA_TOPICS[i];
      const tRes = await client.query(
        `INSERT INTO dsa_topics (slug, name, description, difficulty, prerequisites, learning_checklist, display_order)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           learning_checklist = EXCLUDED.learning_checklist,
           display_order = EXCLUDED.display_order
         RETURNING id`,
        [
          t.slug,
          t.name,
          `Core patterns, complexity analysis, and placement interview problems for ${t.name}.`,
          t.difficulty,
          JSON.stringify(t.prerequisites),
          JSON.stringify(t.checklist),
          i + 1,
        ]
      );
      const topicId = tRes.rows[0].id;

      const starterProblems = [
        { title: `${t.name}: Core Pattern Warmup`, difficulty: 'easy' },
        { title: `${t.name}: Standard Interview Problem`, difficulty: 'medium' },
      ];
      for (const p of starterProblems) {
        const existsP = await client.query(
          'SELECT id FROM dsa_problems WHERE topic_id = $1 AND title = $2 AND is_curated = true',
          [topicId, p.title]
        );
        if (existsP.rows.length === 0) {
          await client.query(
            `INSERT INTO dsa_problems (topic_id, title, difficulty, is_curated)
             VALUES ($1, $2, $3, true)`,
            [topicId, p.title, p.difficulty]
          );
        }
      }
    }

    // 5. Seed Interview Questions idempotently
    for (const iq of INTERVIEW_QUESTIONS) {
      const existsIq = await client.query(
        'SELECT id FROM interview_questions WHERE question_text = $1',
        [iq.question_text]
      );
      if (existsIq.rows.length === 0) {
        await client.query(
          `INSERT INTO interview_questions
             (topic, category, role_relevance, difficulty, question_text, answer_guide, common_mistakes, follow_ups)
           VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8::jsonb)`,
          [
            iq.topic,
            iq.category,
            JSON.stringify(iq.role_relevance),
            iq.difficulty,
            iq.question_text,
            iq.answer_guide,
            iq.common_mistakes,
            JSON.stringify(iq.follow_ups),
          ]
        );
      }
    }

    await client.query('COMMIT');
    console.log('✅ PathPilot seed (roles metadata, extra questions, DSA topics, interview bank) completed.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedPathPilot };
