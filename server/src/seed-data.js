/**
 * Demo catalog for Codexus LMS. Everything here is sample content that
 * shows buyers how a fully populated academy looks on day one.
 */

export const CATEGORIES = [
  { name: 'Web Development', icon: 'Code2' },
  { name: 'Data Science', icon: 'BarChart3' },
  { name: 'Artificial Intelligence', icon: 'Brain' },
  { name: 'Cloud and DevOps', icon: 'Cloud' },
  { name: 'Cybersecurity', icon: 'ShieldCheck' },
  { name: 'Mobile Development', icon: 'Smartphone' },
  { name: 'Design', icon: 'Palette' },
  { name: 'Business', icon: 'Briefcase' },
  { name: 'Marketing', icon: 'Megaphone' },
  { name: 'Personal Growth', icon: 'Sparkles' },
];

export const INSTRUCTORS = [
  { name: 'Dr. Amara Perera', email: 'instructor@codexus.demo', headline: 'Principal Engineer and Full Stack Educator', bio: 'Amara has shipped production software for fifteen years across fintech and health tech. She has taught more than 40,000 developers and believes every concept can be explained with a good diagram.' },
  { name: 'James Whitfield', email: 'james@codexus.demo', headline: 'Data Scientist, former Lead at a global bank', bio: 'James turns messy data into decisions. He leads analytics teams and teaches practical machine learning with real business datasets.' },
  { name: 'Nethmi Jayawardena', email: 'nethmi@codexus.demo', headline: 'Product Designer and UX Researcher', bio: 'Nethmi designs products used by millions. Her courses focus on research driven design, accessible interfaces and design systems that scale.' },
  { name: 'Carlos Mendes', email: 'carlos@codexus.demo', headline: 'Cloud Architect and Security Consultant', bio: 'Carlos helps companies move to the cloud safely. He holds multiple cloud and security certifications and loves automating everything.' },
];

const L = (title, type = 'article', duration = 8, extra = {}) => ({ title, type, duration, ...extra });

export const COURSES = [
  {
    title: 'The Complete Full Stack Web Developer Bootcamp',
    subtitle: 'Build modern web apps with HTML, CSS, JavaScript, React, Node.js and SQL from zero to job ready.',
    category: 'Web Development', level: 'Beginner', price: 89.99, hue: 228, icon: 'Code2', instructor: 0, featured: true,
    outcomes: ['Build responsive websites with semantic HTML and modern CSS', 'Write clean JavaScript and understand how the browser works', 'Create single page applications with React', 'Design REST APIs with Node.js and Express', 'Model data with SQL and deploy to the cloud'],
    requirements: ['A computer with internet access', 'No previous programming experience needed'],
    sections: [
      { title: 'Welcome and Setup', lessons: [L('Welcome to the Bootcamp', 'video', 6, { preview: true }), L('How the Web Really Works', 'article', 12, { preview: true }), L('Setting Up Your Developer Toolkit', 'article', 10)] },
      { title: 'HTML and CSS Foundations', lessons: [L('Semantic HTML Done Right', 'article', 14), L('Modern Layouts with Flexbox and Grid', 'video', 18), L('Responsive Design Principles', 'article', 12), L('HTML and CSS Checkpoint', 'quiz', 10)] },
      { title: 'JavaScript Essentials', lessons: [L('Variables, Types and Functions', 'article', 15), L('Working with the DOM', 'video', 20), L('Async JavaScript and Promises', 'article', 16), L('JavaScript Checkpoint', 'quiz', 10)] },
      { title: 'React and Node.js', lessons: [L('Thinking in Components', 'article', 15), L('Building an API with Express', 'video', 22), L('Capstone: Build Your Portfolio App', 'assignment', 60)] },
    ],
  },
  {
    title: 'Python for Data Science and Machine Learning',
    subtitle: 'Master pandas, NumPy, visualization and scikit learn with hands on projects using real datasets.',
    category: 'Data Science', level: 'Intermediate', price: 94.99, hue: 190, icon: 'BarChart3', instructor: 1, featured: true,
    outcomes: ['Clean and analyze data with pandas', 'Build insightful charts that tell a story', 'Train, evaluate and tune machine learning models', 'Communicate findings to business stakeholders'],
    requirements: ['Basic Python syntax', 'High school level mathematics'],
    sections: [
      { title: 'Getting Started', lessons: [L('Why Data Science Matters', 'video', 8, { preview: true }), L('Your Python Data Stack', 'article', 10)] },
      { title: 'Data Wrangling', lessons: [L('pandas DataFrames in Depth', 'article', 18), L('Cleaning Messy Data', 'video', 20), L('Data Wrangling Quiz', 'quiz', 10)] },
      { title: 'Machine Learning', lessons: [L('Supervised Learning Explained', 'article', 16), L('Model Evaluation Metrics', 'article', 14), L('Machine Learning Quiz', 'quiz', 10), L('Project: Predict Customer Churn', 'assignment', 90)] },
    ],
  },
  {
    title: 'Generative AI and Large Language Models',
    subtitle: 'Understand how LLMs work and build practical AI powered applications with prompts, retrieval and agents.',
    category: 'Artificial Intelligence', level: 'Intermediate', price: 109.99, hue: 265, icon: 'Brain', instructor: 1, featured: true,
    outcomes: ['Explain transformers and tokenization in plain language', 'Design reliable prompts and evaluation sets', 'Build retrieval augmented generation pipelines', 'Ship responsible AI features to production'],
    requirements: ['Comfortable with Python', 'Curiosity about AI'],
    sections: [
      { title: 'Foundations', lessons: [L('What Is a Large Language Model', 'video', 12, { preview: true }), L('Tokens, Embeddings and Attention', 'article', 16)] },
      { title: 'Building with LLMs', lessons: [L('Prompt Engineering Patterns', 'article', 18), L('Retrieval Augmented Generation', 'video', 24), L('Evaluating AI Outputs', 'article', 14), L('Generative AI Quiz', 'quiz', 10)] },
      { title: 'Responsible AI', lessons: [L('Safety, Bias and Privacy', 'article', 12), L('Project: Build a Knowledge Assistant', 'assignment', 90)] },
    ],
  },
  {
    title: 'UI and UX Design Masterclass',
    subtitle: 'Design beautiful, usable products with research, wireframes, prototypes and design systems.',
    category: 'Design', level: 'Beginner', price: 74.99, hue: 330, icon: 'Palette', instructor: 2, featured: true,
    outcomes: ['Run user interviews and turn insights into features', 'Create wireframes and high fidelity prototypes', 'Apply typography, color and spacing like a pro', 'Build and document a reusable design system'],
    requirements: ['No design experience needed', 'Any free design tool'],
    sections: [
      { title: 'Design Thinking', lessons: [L('The Design Process', 'video', 10, { preview: true }), L('User Research Methods', 'article', 14)] },
      { title: 'Visual Design', lessons: [L('Typography that Works', 'article', 12), L('Color Theory for Interfaces', 'video', 16), L('Visual Design Quiz', 'quiz', 8)] },
      { title: 'Design Systems', lessons: [L('Components and Tokens', 'article', 15), L('Accessibility for Everyone', 'article', 12), L('Project: Redesign a Mobile App', 'assignment', 120)] },
    ],
  },
  {
    title: 'AWS Cloud Practitioner to Architect',
    subtitle: 'Learn core AWS services, design resilient architectures and prepare for certification.',
    category: 'Cloud and DevOps', level: 'All Levels', price: 99.99, hue: 30, icon: 'Cloud', instructor: 3, featured: false,
    outcomes: ['Understand compute, storage, networking and databases on AWS', 'Design highly available and cost efficient systems', 'Secure workloads with IAM best practices', 'Prepare confidently for AWS certification exams'],
    requirements: ['Basic IT knowledge', 'A free AWS account is helpful'],
    sections: [
      { title: 'Cloud Fundamentals', lessons: [L('Why the Cloud Won', 'video', 9, { preview: true }), L('Global Infrastructure', 'article', 11)] },
      { title: 'Core Services', lessons: [L('Compute with EC2 and Lambda', 'article', 18), L('Storage with S3', 'video', 15), L('Networking with VPC', 'article', 17), L('Core Services Quiz', 'quiz', 10)] },
      { title: 'Architecture', lessons: [L('The Well Architected Framework', 'article', 16), L('Project: Design a Scalable Web App', 'assignment', 60)] },
    ],
  },
  {
    title: 'Ethical Hacking and Cybersecurity Essentials',
    subtitle: 'Think like an attacker to defend like a pro. Networks, web security and incident response.',
    category: 'Cybersecurity', level: 'Intermediate', price: 84.99, hue: 150, icon: 'ShieldCheck', instructor: 3, featured: true,
    outcomes: ['Understand the attacker mindset and kill chain', 'Identify the OWASP Top 10 web risks', 'Harden networks and endpoints', 'Respond to incidents with a clear playbook'],
    requirements: ['Basic networking knowledge', 'Familiarity with the command line'],
    sections: [
      { title: 'Security Mindset', lessons: [L('The CIA Triad', 'video', 8, { preview: true }), L('Threat Modeling Basics', 'article', 12)] },
      { title: 'Web Application Security', lessons: [L('The OWASP Top 10', 'article', 20), L('Injection Attacks and Defenses', 'video', 18), L('Web Security Quiz', 'quiz', 10)] },
      { title: 'Defense in Depth', lessons: [L('Incident Response Playbooks', 'article', 14), L('Project: Security Audit Report', 'assignment', 90)] },
    ],
  },
  {
    title: 'Flutter Mobile App Development',
    subtitle: 'Create beautiful native apps for iOS and Android from a single codebase.',
    category: 'Mobile Development', level: 'Beginner', price: 79.99, hue: 205, icon: 'Smartphone', instructor: 0, featured: false,
    outcomes: ['Build cross platform apps with Flutter and Dart', 'Manage state cleanly in growing apps', 'Connect apps to REST APIs and Firebase', 'Publish to the App Store and Google Play'],
    requirements: ['Basic programming knowledge'],
    sections: [
      { title: 'Flutter Basics', lessons: [L('Hello Flutter', 'video', 10, { preview: true }), L('Dart Language Tour', 'article', 16), L('Widgets Everywhere', 'article', 14)] },
      { title: 'Real Apps', lessons: [L('State Management', 'article', 18), L('Working with APIs', 'video', 16), L('Flutter Quiz', 'quiz', 8)] },
    ],
  },
  {
    title: 'Digital Marketing Strategy 2027',
    subtitle: 'Grow any business with SEO, content, social media, email and data driven campaigns.',
    category: 'Marketing', level: 'All Levels', price: 59.99, hue: 12, icon: 'Megaphone', instructor: 2, featured: false,
    outcomes: ['Build a full funnel marketing strategy', 'Rank higher with modern SEO', 'Create content people want to share', 'Measure what matters with analytics'],
    requirements: ['No experience needed'],
    sections: [
      { title: 'Strategy', lessons: [L('Know Your Customer', 'video', 9, { preview: true }), L('The Modern Marketing Funnel', 'article', 12)] },
      { title: 'Channels', lessons: [L('SEO in the Age of AI Search', 'article', 16), L('Social Media that Converts', 'video', 14), L('Email Marketing Automation', 'article', 12), L('Marketing Quiz', 'quiz', 8)] },
    ],
  },
  {
    title: 'Leadership and Management for New Managers',
    subtitle: 'Lead teams with confidence, give great feedback and build a culture of trust.',
    category: 'Business', level: 'Beginner', price: 0, hue: 45, icon: 'Briefcase', instructor: 2, featured: false,
    outcomes: ['Transition from individual contributor to leader', 'Run effective one on one meetings', 'Give and receive feedback with care', 'Delegate and set clear goals'],
    requirements: ['None'],
    sections: [
      { title: 'Becoming a Leader', lessons: [L('Your First 90 Days', 'video', 10, { preview: true }), L('Building Trust', 'article', 10)] },
      { title: 'Everyday Leadership', lessons: [L('Great One on Ones', 'article', 11), L('Feedback that Lands', 'article', 12), L('Leadership Quiz', 'quiz', 8)] },
    ],
  },
  {
    title: 'Docker and Kubernetes in Practice',
    subtitle: 'Containerize applications and run them reliably at scale with Kubernetes.',
    category: 'Cloud and DevOps', level: 'Advanced', price: 119.99, hue: 215, icon: 'Container', instructor: 3, featured: false,
    outcomes: ['Write efficient Dockerfiles', 'Deploy and scale workloads on Kubernetes', 'Configure networking, storage and secrets', 'Set up CI and CD pipelines'],
    requirements: ['Linux command line', 'Basic networking'],
    sections: [
      { title: 'Containers', lessons: [L('Containers Explained', 'video', 10, { preview: true }), L('Writing Great Dockerfiles', 'article', 15)] },
      { title: 'Kubernetes', lessons: [L('Pods, Deployments and Services', 'article', 20), L('Scaling and Self Healing', 'video', 18), L('Kubernetes Quiz', 'quiz', 10)] },
    ],
  },
  {
    title: 'Productivity and Deep Work',
    subtitle: 'Focus better, beat procrastination and design a calm, effective work life.',
    category: 'Personal Growth', level: 'All Levels', price: 0, hue: 170, icon: 'Sparkles', instructor: 0, featured: false,
    outcomes: ['Plan your week with intention', 'Protect deep focus time', 'Build habits that stick'],
    requirements: ['None'],
    sections: [
      { title: 'Focus', lessons: [L('The Science of Attention', 'video', 8, { preview: true }), L('Designing Deep Work Blocks', 'article', 10), L('Habit Systems', 'article', 9), L('Productivity Quiz', 'quiz', 6)] },
    ],
  },
  {
    title: 'SQL and Database Design Mastery',
    subtitle: 'Query, model and optimize relational databases like a senior engineer.',
    category: 'Data Science', level: 'Beginner', price: 69.99, hue: 245, icon: 'Database', instructor: 1, featured: false,
    outcomes: ['Write complex SQL queries with joins and window functions', 'Design normalized schemas', 'Optimize slow queries with indexes'],
    requirements: ['None'],
    sections: [
      { title: 'Querying', lessons: [L('Your First SELECT', 'video', 8, { preview: true }), L('Joins Demystified', 'article', 15), L('Window Functions', 'article', 16)] },
      { title: 'Design', lessons: [L('Normalization in Practice', 'article', 14), L('Indexes and Performance', 'article', 12), L('SQL Quiz', 'quiz', 10)] },
    ],
  },
];

/** Question banks keyed by a word that appears in the quiz title. */
export const QUIZ_BANK = {
  'HTML and CSS': [
    ['Which element best represents the main navigation of a page?', ['<div class="nav">', '<nav>', '<menu>', '<header>'], 1, 'The nav element gives assistive technology a clear landmark for primary navigation.'],
    ['Which CSS layout is designed for two dimensional layouts with rows and columns?', ['Flexbox', 'Floats', 'CSS Grid', 'Tables'], 2, 'CSS Grid controls rows and columns together, Flexbox works along one axis.'],
    ['What does a mobile first approach mean?', ['Design only for phones', 'Write base styles for small screens and add media queries for larger ones', 'Use a separate mobile site', 'Hide content on mobile'], 1, 'Start simple for small screens, then enhance progressively.'],
    ['Which unit scales with the root font size?', ['px', 'em', 'rem', 'vh'], 2, 'rem is relative to the font size of the root html element.'],
  ],
  JavaScript: [
    ['Which keyword declares a block scoped variable that cannot be reassigned?', ['var', 'let', 'const', 'static'], 2, 'const creates a block scoped binding that cannot be reassigned.'],
    ['What does Promise.all do?', ['Runs promises one after another', 'Resolves when all promises resolve or rejects on the first failure', 'Returns the fastest promise', 'Cancels promises'], 1, 'Promise.all waits for every promise and fails fast on rejection.'],
    ['Which method adds a click handler to an element?', ['element.onClickAdd()', 'element.addEventListener("click", fn)', 'element.listen("click")', 'element.bind("click")'], 1, 'addEventListener is the standard way to attach handlers.'],
  ],
  'Data Wrangling': [
    ['Which pandas method removes rows with missing values?', ['df.fillna()', 'df.dropna()', 'df.remove()', 'df.clean()'], 1, 'dropna drops rows or columns that contain missing values.'],
    ['What does df.groupby("city").mean() return?', ['The mean of every city name', 'Average of numeric columns for each city', 'A list of cities', 'An error'], 1, 'groupby splits the data by key, then mean aggregates each group.'],
    ['Which file format keeps column types and is fast for large data?', ['CSV', 'TXT', 'Parquet', 'DOCX'], 2, 'Parquet is a columnar format that stores types and compresses well.'],
  ],
  'Machine Learning': [
    ['Which metric is most useful for an imbalanced classification problem?', ['Accuracy', 'F1 score', 'Mean squared error', 'R squared'], 1, 'F1 balances precision and recall, accuracy hides the minority class.'],
    ['What is overfitting?', ['A model that is too simple', 'A model that memorizes training data and fails to generalize', 'Training too fast', 'Using too little data for testing'], 1, 'Overfit models perform well on training data but poorly on new data.'],
    ['Why do we use a separate test set?', ['To train faster', 'To estimate performance on unseen data', 'To increase accuracy', 'It is optional'], 1, 'The test set simulates real world data the model has never seen.'],
  ],
  'Generative AI': [
    ['What is a token in an LLM?', ['A security password', 'A chunk of text the model reads and writes', 'A GPU core', 'A training epoch'], 1, 'Models process text as tokens, often word pieces.'],
    ['What problem does retrieval augmented generation mainly solve?', ['Slow GPUs', 'Grounding answers in up to date, private knowledge', 'Image generation', 'Model compression'], 1, 'RAG fetches relevant documents so answers are grounded in real sources.'],
    ['Which practice improves the reliability of prompts?', ['Vague instructions', 'Clear instructions with examples and an evaluation set', 'Longer temperature', 'Removing context'], 1, 'Clear prompts plus systematic evaluation lead to consistent results.'],
  ],
  'Visual Design': [
    ['What is a good minimum contrast ratio for body text under WCAG AA?', ['2:1', '3:1', '4.5:1', '10:1'], 2, 'WCAG AA requires 4.5 to 1 for normal size text.'],
    ['How many typefaces should most interfaces use?', ['One or two', 'Five', 'As many as possible', 'One per page'], 0, 'One or two families keep interfaces calm and consistent.'],
    ['What is visual hierarchy?', ['Ordering layers in a file', 'Guiding attention by size, weight, color and space', 'A color palette', 'A grid system'], 1, 'Hierarchy tells users what matters first.'],
  ],
  'Core Services': [
    ['Which AWS service offers object storage?', ['EC2', 'S3', 'RDS', 'VPC'], 1, 'Amazon S3 stores objects with very high durability.'],
    ['Which service runs code without managing servers?', ['Lambda', 'EBS', 'CloudFront', 'Route 53'], 0, 'AWS Lambda is the serverless compute service.'],
    ['What does a VPC provide?', ['A private, isolated network in the cloud', 'A database', 'A CDN', 'Billing alerts'], 0, 'A Virtual Private Cloud is your own isolated network.'],
  ],
  'Web Security': [
    ['Which defense best prevents SQL injection?', ['Hiding errors', 'Parameterized queries', 'Client side validation only', 'Longer passwords'], 1, 'Parameterized queries keep data and code separate.'],
    ['What does XSS stand for?', ['Extra Secure Sockets', 'Cross Site Scripting', 'XML Style Sheets', 'Cross Server Sync'], 1, 'Cross Site Scripting injects scripts into pages viewed by others.'],
    ['Which header helps reduce XSS impact?', ['Content Security Policy', 'Cache Control', 'Accept Language', 'ETag'], 0, 'A strong CSP limits where scripts can load from.'],
  ],
  Flutter: [
    ['In Flutter, almost everything is a...', ['Controller', 'Widget', 'Activity', 'Fragment'], 1, 'The UI is a tree of widgets.'],
    ['Which language does Flutter use?', ['Kotlin', 'Swift', 'Dart', 'JavaScript'], 2, 'Flutter apps are written in Dart.'],
    ['What triggers a rebuild in a StatefulWidget?', ['print()', 'setState()', 'build()', 'dispose()'], 1, 'Calling setState schedules a rebuild.'],
  ],
  Marketing: [
    ['What does the top of the funnel focus on?', ['Retention', 'Awareness', 'Upselling', 'Invoicing'], 1, 'The top of the funnel is about reaching new audiences.'],
    ['Which metric measures email engagement best?', ['Open rate combined with click rate', 'Number of subscribers', 'Unsubscribe count only', 'Bounce rate only'], 0, 'Opens and clicks together show real engagement.'],
    ['What is a good SEO priority?', ['Keyword stuffing', 'Helpful content that answers search intent', 'Buying links', 'Hidden text'], 1, 'Search engines reward content that genuinely helps people.'],
  ],
  Leadership: [
    ['What is the main purpose of a one on one?', ['Status updates only', 'Supporting the growth and wellbeing of your team member', 'Performance reviews', 'Planning sprints'], 1, 'One on ones belong to the team member and focus on their needs.'],
    ['Good feedback is...', ['Vague and delayed', 'Specific, timely and kind', 'Only positive', 'Given in public'], 1, 'Specific and timely feedback is actionable.'],
  ],
  Kubernetes: [
    ['Which object keeps a desired number of pod replicas running?', ['Service', 'Deployment', 'ConfigMap', 'Namespace'], 1, 'A Deployment manages ReplicaSets that keep pods running.'],
    ['Which object exposes pods on a stable network address?', ['Service', 'Secret', 'Volume', 'Job'], 0, 'A Service gives pods a stable virtual IP and DNS name.'],
  ],
  Productivity: [
    ['What is deep work?', ['Multitasking', 'Focused work without distraction on cognitively demanding tasks', 'Working late', 'Answering email quickly'], 1, 'Deep work is sustained focus on hard problems.'],
    ['Which habit tip is most effective?', ['Rely on motivation', 'Make the habit obvious, easy and rewarding', 'Start with huge goals', 'Track nothing'], 1, 'Small, easy, rewarding habits stick.'],
  ],
  SQL: [
    ['Which join returns only matching rows from both tables?', ['LEFT JOIN', 'INNER JOIN', 'FULL JOIN', 'CROSS JOIN'], 1, 'INNER JOIN keeps only rows that match on both sides.'],
    ['What does an index mainly improve?', ['Storage size', 'Read query speed', 'Data accuracy', 'Backups'], 1, 'Indexes speed up lookups at a small write cost.'],
    ['Which clause filters grouped results?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1, 'HAVING filters after GROUP BY aggregation.'],
  ],
};

export const REVIEW_COMMENTS = [
  'Absolutely brilliant course. The explanations are crystal clear and the projects are practical.',
  'Best investment I made this year. I landed a new role two months after finishing.',
  'Very well structured. The quizzes helped me check my understanding after each section.',
  'The instructor explains complex topics in a simple way. Highly recommended.',
  'Great content and the community discussions were super helpful.',
  'Loved the hands on assignments and the detailed feedback from the instructor.',
  'Clear, practical and up to date. Exactly what I needed.',
  'Good course overall, a few lessons could go deeper but I learned a lot.',
  'The certificate looks professional and my manager was impressed.',
  'Perfect pace for working professionals. I studied thirty minutes a day.',
];

export const STUDENT_NAMES = [
  'Kavindu Silva', 'Sarah Johnson', 'Ravindu Fernando', 'Aisha Khan', 'Michael Chen', 'Dilini Rathnayake', 'Lucas Martin', 'Priya Sharma',
  'Tharindu Bandara', 'Emma Wilson', 'Hiroshi Tanaka', 'Sanduni Wickramasinghe', 'Omar Haddad', 'Chloe Dubois', 'Nuwan Gunasekara', 'Fatima Al Sayed',
  'Daniel Okafor', 'Ishara Weerasinghe', 'Sofia Rossi', 'Arjun Patel', 'Hasini Senanayake', 'Liam O Brien', 'Yuki Nakamura', 'Chamodi Herath',
  'Noah Schmidt', 'Malsha Dissanayake', 'Ethan Brown', 'Zara Ahmed', 'Pasindu Karunaratne', 'Olivia Garcia', 'Sachini Abeysekara', 'Mateo Lopez',
];

export const DISCUSSIONS = [
  ['Best way to practice after each section?', 'I finish the lessons but feel I forget things quickly. How do you all practice?', ['Try rebuilding the lesson example from memory without looking. It works for me.', 'Great question. Use the notes panel in each lesson, then do the quiz the next day. Spaced practice makes a big difference.']],
  ['Stuck on the checkpoint question about layouts', 'Can someone explain when to choose one approach over the other? The quiz explanation helped but I want more examples.', ['Think rows AND columns together versus a single direction. That rule of thumb covers most cases.']],
  ['Sharing my capstone project', 'Just submitted my project. Happy to share the repo if anyone wants to compare approaches!', ['Congrats! Would love to see it.', 'Nice work. Remember to add a README with screenshots, recruiters love that.']],
];
