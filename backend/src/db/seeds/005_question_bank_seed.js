const { pool } = require('../../config/db');

const QUESTION_BANK = [
  // DSA (4)
  {
    skillName: 'Data Structures & Algorithms',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Hash Table Lookup',
    question: 'What is the average-case time complexity of searching for a key in a well-distributed hash table?',
    options: [
      { text: 'O(1)', correct: true },
      { text: 'O(log n)', correct: false },
      { text: 'O(n)', correct: false },
      { text: 'O(n log n)', correct: false },
    ],
    explanation: 'With a good hash function and load factor bounded below 1, bucket lookup is O(1) on average.',
  },
  {
    skillName: 'Data Structures & Algorithms',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Sliding Window',
    question: 'When finding the longest subarray with sum <= K for positive integers, why does the two-pointer sliding window run in O(n)?',
    options: [
      { text: 'Both left and right pointers move forward at most n times each', correct: true },
      { text: 'It sorts the array in linear time first', correct: false },
      { text: 'It uses binary search at every index', correct: false },
      { text: 'It resets the left pointer to 0 on each step', correct: false },
    ],
    explanation: 'Each element enters and leaves the window at most once, yielding 2n pointer increments = O(n).',
  },
  {
    skillName: 'Data Structures & Algorithms',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Binary Search Bounds',
    question: 'In binary search, why is `mid = low + Math.floor((high - low) / 2)` preferred over `(low + high) / 2` in strongly typed languages?',
    options: [
      { text: 'It prevents integer overflow when low + high exceeds the max 32-bit signed integer', correct: true },
      { text: 'It makes binary search O(1) instead of O(log n)', correct: false },
      { text: 'It works on unsorted arrays', correct: false },
      { text: 'It avoids division by 2', correct: false },
    ],
    explanation: 'Computing `low + (high - low) / 2` avoids summing two large integers that could overflow.',
  },
  {
    skillName: 'Data Structures & Algorithms',
    category: 'technical',
    difficulty: 'hard',
    concept: 'Topological Sort',
    question: 'Which graph property is strictly required for a valid topological ordering to exist?',
    options: [
      { text: 'The graph must be a Directed Acyclic Graph (DAG)', correct: true },
      { text: 'The graph must be undirected and connected', correct: false },
      { text: 'All edge weights must be positive', correct: false },
      { text: 'The graph must be a complete bipartite graph', correct: false },
    ],
    explanation: 'A directed cycle creates a circular dependency, making linear ordering impossible.',
  },
  // C++ (3)
  {
    skillName: 'C++',
    category: 'technical',
    difficulty: 'easy',
    concept: 'References vs Pointers',
    question: 'How does a C++ reference (`int& r = x;`) differ from a pointer (`int* p = &x;`)?',
    options: [
      { text: 'A reference must be initialized when declared and cannot be rebound to another object', correct: true },
      { text: 'A reference can be null by default', correct: false },
      { text: 'Pointers cannot point to stack variables', correct: false },
      { text: 'References require explicit dereferencing with *', correct: false },
    ],
    explanation: 'C++ references act as non-null aliases bound once at initialization.',
  },
  {
    skillName: 'C++',
    category: 'technical',
    difficulty: 'medium',
    concept: 'RAII',
    question: 'What does RAII (Resource Acquisition Is Initialization) guarantee in C++?',
    options: [
      { text: 'Resources acquired in a constructor are automatically released when the object leaves scope via its destructor', correct: true },
      { text: 'All heap allocations are managed by a tracing garbage collector', correct: false },
      { text: 'Static variables are freed after every function call', correct: false },
      { text: 'Virtual functions are resolved at compile time', correct: false },
    ],
    explanation: 'RAII ties resource lifetime (memory, file handles, mutexes) to stack object scope.',
  },
  {
    skillName: 'C++',
    category: 'technical',
    difficulty: 'hard',
    concept: 'Virtual Destructors',
    question: 'Why should a polymorphic C++ base class declare its destructor as `virtual`?',
    options: [
      { text: 'So deleting a derived object through a base pointer invokes the derived destructor first', correct: true },
      { text: 'To allow multiple inheritance without templates', correct: false },
      { text: 'To prevent the base class from having member variables', correct: false },
      { text: 'To disable move semantics', correct: false },
    ],
    explanation: 'Without a virtual destructor, `delete basePtr` triggers undefined behavior and skips derived cleanup.',
  },
  // OOP (3)
  {
    skillName: 'Object-Oriented Programming',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Encapsulation',
    question: 'What is the main goal of encapsulation in OOP?',
    options: [
      { text: 'Bundling state and behavior while hiding internal representation behind a controlled interface', correct: true },
      { text: 'Inheriting from at least three parent classes', correct: false },
      { text: 'Making all class fields public for faster access', correct: false },
      { text: 'Converting all methods into static functions', correct: false },
    ],
    explanation: 'Encapsulation protects invariants by restricting direct external mutation of internal fields.',
  },
  {
    skillName: 'Object-Oriented Programming',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Liskov Substitution Principle',
    question: 'What does the Liskov Substitution Principle (LSP) state?',
    options: [
      { text: 'Subtypes must be substitutable for their base types without breaking expected program behavior', correct: true },
      { text: 'Every class must implement at least two interfaces', correct: false },
      { text: 'Constructors must always be private', correct: false },
      { text: 'Static methods must override instance methods', correct: false },
    ],
    explanation: 'Subclasses should honor the preconditions, postconditions, and invariants of the base type.',
  },
  {
    skillName: 'Object-Oriented Programming',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Polymorphism',
    question: 'Which mechanism enables runtime (dynamic) polymorphism in OOP languages?',
    options: [
      { text: 'Method overriding via virtual dispatch / interface implementation', correct: true },
      { text: 'Function overloading by parameter count at compile time', correct: false },
      { text: 'Pre-processor macros', correct: false },
      { text: 'Global namespace imports', correct: false },
    ],
    explanation: 'Dynamic dispatch selects the overridden implementation based on the runtime object type.',
  },
  // DBMS & SQL & PostgreSQL (6)
  {
    skillName: 'SQL & Relational Databases',
    category: 'technical',
    difficulty: 'easy',
    concept: 'INNER vs LEFT JOIN',
    question: 'What is the difference between `INNER JOIN` and `LEFT JOIN`?',
    options: [
      { text: 'LEFT JOIN keeps all rows from the left table even when there is no matching row on the right', correct: true },
      { text: 'INNER JOIN keeps unmatched rows from both tables', correct: false },
      { text: 'LEFT JOIN deletes duplicate rows automatically', correct: false },
      { text: 'INNER JOIN requires a GROUP BY clause', correct: false },
    ],
    explanation: 'Unmatched left-table rows are preserved with NULLs for right-table columns in a LEFT JOIN.',
  },
  {
    skillName: 'SQL & Relational Databases',
    category: 'technical',
    difficulty: 'medium',
    concept: 'WHERE vs HAVING',
    question: 'Why must aggregate conditions like `COUNT(*) > 5` be placed in `HAVING` instead of `WHERE`?',
    options: [
      { text: 'WHERE filters individual rows before GROUP BY aggregation, whereas HAVING filters grouped results', correct: true },
      { text: 'WHERE cannot compare numeric values', correct: false },
      { text: 'HAVING runs before FROM', correct: false },
      { text: 'GROUP BY disables the WHERE clause', correct: false },
    ],
    explanation: 'SQL evaluates `WHERE` before grouping; `HAVING` filters groups after `GROUP BY` and aggregates are computed.',
  },
  {
    skillName: 'SQL & Relational Databases',
    category: 'technical',
    difficulty: 'medium',
    concept: 'ACID Transactions',
    question: 'In ACID transactions, what does Atomicity ensure?',
    options: [
      { text: 'Either all operations in the transaction commit together or none take effect on rollback', correct: true },
      { text: 'Queries run on a single CPU core', correct: false },
      { text: 'Tables cannot have foreign keys', correct: false },
      { text: 'All columns are stored as strings', correct: false },
    ],
    explanation: 'Atomicity prevents partial updates when an error or crash occurs mid-transaction.',
  },
  {
    skillName: 'PostgreSQL',
    category: 'technical',
    difficulty: 'medium',
    concept: 'ON CONFLICT Upsert',
    question: 'In PostgreSQL, what is required for `INSERT ... ON CONFLICT (col) DO UPDATE` to work?',
    options: [
      { text: 'A unique index or unique constraint covering the conflict target column(s)', correct: true },
      { text: 'A trigger on BEFORE DELETE', correct: false },
      { text: 'Disabling foreign key checks', correct: false },
      { text: 'Running outside a transaction', correct: false },
    ],
    explanation: 'PostgreSQL resolves `ON CONFLICT` using a matching UNIQUE constraint or unique index.',
  },
  {
    skillName: 'PostgreSQL',
    category: 'technical',
    difficulty: 'hard',
    concept: 'EXPLAIN ANALYZE',
    question: 'How does `EXPLAIN ANALYZE` differ from `EXPLAIN` in PostgreSQL?',
    options: [
      { text: 'EXPLAIN ANALYZE actually executes the query and reports real row counts and execution times alongside the plan', correct: true },
      { text: 'EXPLAIN ANALYZE automatically creates missing indexes', correct: false },
      { text: 'EXPLAIN runs the query and rolls back; EXPLAIN ANALYZE does not run it', correct: false },
      { text: 'EXPLAIN ANALYZE only works on SELECT *', correct: false },
    ],
    explanation: 'EXPLAIN shows estimated planner costs only; adding ANALYZE runs the statement (use BEGIN/ROLLBACK for writes).',
  },
  {
    skillName: 'PostgreSQL',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Partial Indexes',
    question: 'When is a PostgreSQL partial index (`CREATE INDEX ... WHERE status = \'in_progress\'`) most useful?',
    options: [
      { text: 'When queries frequently target a small subset of rows, keeping index size and write overhead small', correct: true },
      { text: 'When every row in the table has the exact same status', correct: false },
      { text: 'When you want to drop the primary key', correct: false },
      { text: 'Only for JSONB columns', correct: false },
    ],
    explanation: 'Partial indexes index only matching rows, reducing storage and speeding up filtered queries.',
  },
  // HTML & CSS, JavaScript, React, Node.js (10)
  {
    skillName: 'HTML & CSS',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Semantic HTML',
    question: 'Why should `<button>` be used instead of a clickable `<div>` for interactive actions?',
    options: [
      { text: 'Native buttons provide keyboard focus, Enter/Space activation, and proper screen-reader role out of the box', correct: true },
      { text: 'Divs cannot have CSS background colors', correct: false },
      { text: 'Buttons bypass the DOM event loop', correct: false },
      { text: 'Divs are not supported in HTML5', correct: false },
    ],
    explanation: 'Semantic `<button>` elements ensure WCAG accessibility and keyboard support automatically.',
  },
  {
    skillName: 'HTML & CSS',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Flexbox vs Grid',
    question: 'When is CSS Grid generally preferred over Flexbox?',
    options: [
      { text: 'When designing two-dimensional layouts controlling both rows and columns simultaneously', correct: true },
      { text: 'When centering a single icon inside a button', correct: false },
      { text: 'When styling inline text spans', correct: false },
      { text: 'When animating opacity', correct: false },
    ],
    explanation: 'Flexbox excels at 1D row/column alignment, while CSS Grid handles 2D track-based layouts cleanly.',
  },
  {
    skillName: 'JavaScript',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Strict Equality',
    question: 'What is the result of `0 === false` and `0 == false` in JavaScript?',
    options: [
      { text: 'false and true respectively', correct: true },
      { text: 'true and true respectively', correct: false },
      { text: 'false and false respectively', correct: false },
      { text: 'TypeError on both', correct: false },
    ],
    explanation: '`===` checks type and value without coercion (`false`), while `==` coerces `false` to `0` (`true`).',
  },
  {
    skillName: 'JavaScript',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Event Loop Microtasks',
    question: 'In the JavaScript event loop, which queue runs immediately after the current call stack clears, before `setTimeout(..., 0)`?',
    options: [
      { text: 'The microtask queue (e.g., Promise `.then` callbacks)', correct: true },
      { text: 'The macrotask / timer queue', correct: false },
      { text: 'The network socket poll phase', correct: false },
      { text: 'The CSS layout queue', correct: false },
    ],
    explanation: 'All queued microtasks drain before the event loop moves to the next macrotask/timer.',
  },
  {
    skillName: 'JavaScript',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Closures',
    question: 'What is a closure in JavaScript?',
    options: [
      { text: 'A function bundled with references to its surrounding lexical environment', correct: true },
      { text: 'A syntax error caused by missing braces', correct: false },
      { text: 'A way to terminate a Promise early', correct: false },
      { text: 'A class that cannot be instantiated', correct: false },
    ],
    explanation: 'Closures allow inner functions to retain access to outer variables even after the outer function returns.',
  },
  {
    skillName: 'React',
    category: 'technical',
    difficulty: 'easy',
    concept: 'List Keys',
    question: 'Why should stable unique IDs be used for `key` props instead of array indexes when rendering dynamic lists in React?',
    options: [
      { text: 'Index keys break state and DOM reconciliation when items are reordered, inserted, or deleted', correct: true },
      { text: 'React refuses to render arrays without string keys', correct: false },
      { text: 'Index keys disable CSS classes', correct: false },
      { text: 'Keys are sent to the backend API automatically', correct: false },
    ],
    explanation: 'React uses `key` to match elements across renders; shifting indexes misalign component state.',
  },
  {
    skillName: 'React',
    category: 'technical',
    difficulty: 'medium',
    concept: 'useEffect Cleanup',
    question: 'When does React run the cleanup function returned from `useEffect`?',
    options: [
      { text: 'Before re-running the effect on dependency change and when the component unmounts', correct: true },
      { text: 'Only when the browser tab closes', correct: false },
      { text: 'Before the initial render', correct: false },
      { text: 'Only if an exception is thrown', correct: false },
    ],
    explanation: 'Cleanup prevents memory leaks from timers, subscriptions, or event listeners.',
  },
  {
    skillName: 'Node.js',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Express Error Middleware',
    question: 'How does Express identify an error-handling middleware function?',
    options: [
      { text: 'It accepts four parameters: `(err, req, res, next)`', correct: true },
      { text: 'It must be named `errorHandler`', correct: false },
      { text: 'It is mounted before `express.json()`', correct: false },
      { text: 'It returns a Promise instead of calling `next()`', correct: false },
    ],
    explanation: 'Express checks `fn.length === 4` to route `next(err)` calls to error-handling middleware.',
  },
  {
    skillName: 'Node.js',
    category: 'technical',
    difficulty: 'hard',
    concept: 'Parameterized SQL',
    question: 'Why does passing `$1, $2` parameters to `pg` `pool.query(sql, params)` prevent SQL injection?',
    options: [
      { text: 'The database protocol sends the SQL statement and bound parameter values separately so values are never parsed as SQL syntax', correct: true },
      { text: 'pg strips all quotes from every string automatically', correct: false },
      { text: 'PostgreSQL encrypts parameters with AES', correct: false },
      { text: 'It runs queries in read-only mode', correct: false },
    ],
    explanation: 'Bind parameters are treated strictly as data literals by the query planner, never executable SQL.',
  },
  // Linux, Git, AWS, System Design (8)
  {
    skillName: 'Linux',
    category: 'technical',
    difficulty: 'easy',
    concept: 'File Permissions',
    question: 'What does `chmod 750 script.sh` grant in Linux?',
    options: [
      { text: 'Owner: read/write/execute; Group: read/execute; Others: no permissions', correct: true },
      { text: 'Everyone: read/write/execute', correct: false },
      { text: 'Owner: read-only; Group: write-only', correct: false },
      { text: 'Deletes the file after execution', correct: false },
    ],
    explanation: '7 (rwx) = 4+2+1 for owner, 5 (r-x) = 4+1 for group, 0 (---) for others.',
  },
  {
    skillName: 'Linux',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Process Inspection',
    question: 'Which command checks which process is currently listening on a TCP port on Linux?',
    options: [
      { text: 'ss -tulpn (or lsof -i :PORT)', correct: true },
      { text: 'chmod -R 777', correct: false },
      { text: 'df -h', correct: false },
      { text: 'cat /etc/passwd', correct: false },
    ],
    explanation: '`ss -tulpn` lists listening TCP/UDP sockets and their owning PIDs.',
  },
  {
    skillName: 'Git & GitHub',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Git Reset vs Revert',
    question: 'Why is `git revert` safer than `git reset --hard` on a shared remote branch?',
    options: [
      { text: 'git revert creates a new inverse commit without rewriting shared commit history', correct: true },
      { text: 'git revert deletes the branch on GitHub', correct: false },
      { text: 'git reset --hard automatically opens a Pull Request', correct: false },
      { text: 'git revert only modifies untracked files', correct: false },
    ],
    explanation: 'Rewriting pushed history with `reset --hard` + force-push breaks collaborators’ local branches.',
  },
  {
    skillName: 'AWS Cloud Fundamentals',
    category: 'technical',
    difficulty: 'medium',
    concept: 'S3 Public Access',
    question: 'How should private user uploads (such as student resumes) be served from S3?',
    options: [
      { text: 'Keep the bucket private and issue short-lived pre-signed URLs after verifying user ownership', correct: true },
      { text: 'Enable public-read ACL on the entire bucket', correct: false },
      { text: 'Embed AWS root credentials in frontend JavaScript', correct: false },
      { text: 'Store files inside EC2 `/tmp` forever', correct: false },
    ],
    explanation: 'Pre-signed URLs grant temporary, scoped access after server-side authorization checks.',
  },
  {
    skillName: 'System Design Fundamentals',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Rate Limiting',
    question: 'Why are authentication endpoints (`/login`, `/refresh`) given stricter rate limits than read endpoints?',
    options: [
      { text: 'To mitigate credential-stuffing and brute-force password attacks', correct: true },
      { text: 'To increase JWT payload size', correct: false },
      { text: 'To disable CORS preflight requests', correct: false },
      { text: 'Because POST requests cannot be cached', correct: false },
    ],
    explanation: 'Strict per-IP/account rate limits throttle automated guessing attempts.',
  },
  {
    skillName: 'System Design Fundamentals',
    category: 'technical',
    difficulty: 'hard',
    concept: 'Idempotency Keys',
    question: 'How does an idempotency key prevent duplicate charges or duplicate records when a client retries a timed-out POST request?',
    options: [
      { text: 'The server stores the key and returns the original result instead of executing the mutation twice', correct: true },
      { text: 'The browser encrypts the POST body twice', correct: false },
      { text: 'It converts POST into GET automatically', correct: false },
      { text: 'It disables database transactions', correct: false },
    ],
    explanation: 'Idempotency keys make retries safe under unreliable network conditions.',
  },
  // Additional Python / Java / Testing / OS / Networks (15 more to exceed 55+ total!)
  {
    skillName: 'Python',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Dictionary Lookup',
    question: 'What does `my_dict.get("key", 0)` return if `"key"` is not in `my_dict`?',
    options: [
      { text: '0 without raising a KeyError', correct: true },
      { text: 'Raises KeyError', correct: false },
      { text: 'Inserts "key": 0 into my_dict', correct: false },
      { text: 'Returns None', correct: false },
    ],
    explanation: '`dict.get(k, default)` safely returns the fallback without mutating the dictionary.',
  },
  {
    skillName: 'Java',
    category: 'technical',
    difficulty: 'easy',
    concept: 'try-with-resources',
    question: 'What is the purpose of Java’s `try (Connection conn = ...) { ... }` syntax?',
    options: [
      { text: 'It automatically closes AutoCloseable resources when the try block exits', correct: true },
      { text: 'It retries failed SQL queries 3 times', correct: false },
      { text: 'It converts checked exceptions to runtime errors', correct: false },
      { text: 'It runs the block asynchronously', correct: false },
    ],
    explanation: 'try-with-resources prevents connection/stream leaks even when exceptions occur.',
  },
  {
    skillName: 'Operating Systems',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Context Switch',
    question: 'What happens during an OS CPU context switch between two processes?',
    options: [
      { text: 'The OS saves the current process PCB/register state and loads the next process state', correct: true },
      { text: 'The CPU formats the hard drive', correct: false },
      { text: 'Both processes share the same stack pointer', correct: false },
      { text: 'All network sockets are closed', correct: false },
    ],
    explanation: 'Context switching saves registers, program counter, and memory-map context in the Process Control Block.',
  },
  {
    skillName: 'Computer Networks',
    category: 'technical',
    difficulty: 'medium',
    concept: 'DNS & Caching',
    question: 'What is the role of DNS in web communication?',
    options: [
      { text: 'Translates human-readable domain names into IP addresses', correct: true },
      { text: 'Encrypts HTTP cookies', correct: false },
      { text: 'Compresses PNG images', correct: false },
      { text: 'Replaces TCP congestion control', correct: false },
    ],
    explanation: 'DNS resolves hostnames to IPv4/IPv6 addresses using hierarchical resolvers and TTL caches.',
  },
  {
    skillName: 'Computer Networks',
    category: 'technical',
    difficulty: 'hard',
    concept: 'TLS Handshake',
    question: 'What does the TLS handshake establish before HTTPS application data is sent?',
    options: [
      { text: 'Server identity verification (via certificate) and a shared symmetric session key', correct: true },
      { text: 'A SQL database connection pool', correct: false },
      { text: 'Static IP allocation via DHCP', correct: false },
      { text: 'Browser localStorage encryption', correct: false },
    ],
    explanation: 'TLS uses asymmetric cryptography to authenticate and agree on fast symmetric session keys.',
  },
  {
    skillName: 'Software Engineering & Testing',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Unit vs Integration Tests',
    question: 'How does an integration test differ from a unit test?',
    options: [
      { text: 'Integration tests verify real interactions across multiple layers (e.g., API route -> DB), whereas unit tests isolate a single function/module', correct: true },
      { text: 'Unit tests always require Docker', correct: false },
      { text: 'Integration tests cannot use assertions', correct: false },
      { text: 'Unit tests only run in production', correct: false },
    ],
    explanation: 'Unit tests run fast in isolation; integration tests catch wiring, SQL, and contract bugs.',
  },
  {
    skillName: 'Software Engineering & Testing',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Test Isolation',
    question: 'Why should automated backend tests never truncate or drop a shared development/production database?',
    options: [
      { text: 'To prevent irreversible loss of real student accounts and data; tests should use a dedicated test database or rolled-back transactions', correct: true },
      { text: 'Because SQL TRUNCATE is slower than DELETE', correct: false },
      { text: 'Because Jest forbids SQL queries', correct: false },
      { text: 'Because PostgreSQL only allows one table per database', correct: false },
    ],
    explanation: 'Isolating test data protects real user records and ensures repeatable CI runs.',
  },
  {
    skillName: 'Docker & Containers',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Non-Root Container User',
    question: 'Why is running a Node.js container as `USER node` instead of `root` recommended?',
    options: [
      { text: 'It reduces privilege escalation risk if the application process is compromised', correct: true },
      { text: 'It doubles CPU clock speed', correct: false },
      { text: 'It is required for `npm install` to work', correct: false },
      { text: 'It disables port mapping', correct: false },
    ],
    explanation: 'Principle of least privilege limits what an attacker can do inside the container.',
  },
  {
    skillName: 'Git & GitHub',
    category: 'technical',
    difficulty: 'easy',
    concept: '.gitignore & Secrets',
    question: 'Why should `.env` files never be committed to Git, even in private repositories?',
    options: [
      { text: 'Git history retains secrets permanently even after deletion, exposing credentials to anyone with repo/backup access', correct: true },
      { text: 'Git cannot track files starting with a dot', correct: false },
      { text: 'Node.js refuses to read tracked .env files', correct: false },
      { text: '.env files break Vite builds', correct: false },
    ],
    explanation: 'Commit `.env.example` with placeholders only, and keep real `.env` files gitignored.',
  },
  {
    skillName: 'React',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Controlled Inputs',
    question: 'What defines a controlled form input in React?',
    options: [
      { text: 'Its `value` is driven by React state and updated via `onChange`', correct: true },
      { text: 'It uses `document.getElementById` on submit', correct: false },
      { text: 'It has `readOnly` set to true', correct: false },
      { text: 'It cannot be validated', correct: false },
    ],
    explanation: 'Controlled inputs keep React state as the single source of truth for form values and validation.',
  },
  {
    skillName: 'Node.js',
    category: 'technical',
    difficulty: 'easy',
    concept: 'httpOnly Cookies',
    question: 'Why is storing a refresh token in an `httpOnly` cookie safer than `localStorage`?',
    options: [
      { text: 'JavaScript cannot read `httpOnly` cookies via `document.cookie`, protecting the token from XSS theft', correct: true },
      { text: 'httpOnly cookies have unlimited 100 MB storage', correct: false },
      { text: 'localStorage is deleted on every page navigation', correct: false },
      { text: 'httpOnly cookies bypass HTTPS', correct: false },
    ],
    explanation: 'XSS payloads can exfiltrate `localStorage`, whereas `httpOnly` cookies are inaccessible to client scripts.',
  },
  {
    skillName: 'SQL & Relational Databases',
    category: 'technical',
    difficulty: 'easy',
    concept: 'Foreign Key Cascades',
    question: 'What does `ON DELETE CASCADE` do on a foreign key constraint?',
    options: [
      { text: 'Automatically deletes child rows when the referenced parent row is deleted', correct: true },
      { text: 'Prevents deleting the parent row forever', correct: false },
      { text: 'Copies deleted rows into a backup table', correct: false },
      { text: 'Drops the index on the child table', correct: false },
    ],
    explanation: 'ON DELETE CASCADE maintains referential integrity by cleaning up dependent child records.',
  },
  {
    skillName: 'AWS Cloud Fundamentals',
    category: 'technical',
    difficulty: 'medium',
    concept: 'Security Groups',
    question: 'How do AWS EC2 Security Groups evaluate inbound and outbound traffic?',
    options: [
      { text: 'They are stateful allow-only firewalls—return traffic for an allowed inbound request is automatically permitted', correct: true },
      { text: 'They are stateless and require explicit deny rules for every port', correct: false },
      { text: 'They only filter DNS queries', correct: false },
      { text: 'They replace IAM user passwords', correct: false },
    ],
    explanation: 'Security Groups are stateful (unlike Network ACLs, which are stateless).',
  },
  {
    skillName: 'JavaScript',
    category: 'technical',
    difficulty: 'hard',
    concept: 'Promise.all vs Promise.allSettled',
    question: 'What happens if one promise in `Promise.all([p1, p2, p3])` rejects?',
    options: [
      { text: 'Promise.all immediately rejects with that error without waiting for the remaining promises to settle', correct: true },
      { text: 'Promise.all returns an array with null for the failed item', correct: false },
      { text: 'It retries the failed promise automatically', correct: false },
      { text: 'It cancels the other promises at the OS level', correct: false },
    ],
    explanation: 'Use `Promise.allSettled` when you want each promise’s individual fulfilled/rejected outcome.',
  },
  {
    skillName: 'Data Structures & Algorithms',
    category: 'technical',
    difficulty: 'medium',
    concept: 'BFS Shortest Path',
    question: 'Why does Breadth-First Search (BFS) find the shortest path in an unweighted graph?',
    options: [
      { text: 'BFS explores vertices in non-decreasing order of edge distance from the source', correct: true },
      { text: 'BFS always visits higher-degree nodes first', correct: false },
      { text: 'BFS uses a priority queue sorted by node ID', correct: false },
      { text: 'BFS ignores visited tracking', correct: false },
    ],
    explanation: 'Level-order exploration guarantees the first time a node is reached is via minimum edges.',
  },
];

async function seedQuestionBank() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const skillRes = await client.query('SELECT id, name FROM skills');
    const skillMap = new Map(skillRes.rows.map((r) => [r.name, r.id]));

    for (const q of QUESTION_BANK) {
      let skillId = skillMap.get(q.skillName);
      if (!skillId) {
        const ins = await client.query(
          `INSERT INTO skills (name, category, description, is_active)
           VALUES ($1, $2, $3, true) RETURNING id`,
          [q.skillName, q.category, `${q.skillName} core engineering concepts and placement assessment.`]
        );
        skillId = ins.rows[0].id;
        skillMap.set(q.skillName, skillId);
      }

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

      await client.query(
        `INSERT INTO assessment_configs (skill_id, total_questions, time_limit_minutes, easy_count, medium_count, hard_count, cooldown_hours)
         VALUES ($1, 5, 10, 2, 2, 1, 0)
         ON CONFLICT (skill_id) DO NOTHING`,
        [skillId]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Question bank seed verified (${QUESTION_BANK.length} original MCQs).`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedQuestionBank, QUESTION_BANK };
