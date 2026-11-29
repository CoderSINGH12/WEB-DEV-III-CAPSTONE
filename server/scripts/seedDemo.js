const mongoose = require('mongoose');
const env = require('../config/env');
const {
  User,
  SkillCategory,
  Skill,
  ExchangeRequest,
  Conversation,
  Message,
  Session,
  Review,
  Notification,
  CreditTransaction,
  Report,
} = require('../models');
const { CATEGORIES } = require('../utils/seedData');
const { awardSessionCredits } = require('../services/creditService');
const { recalculateUserRating } = require('../controllers/reviewController');

const DEMO_DB_NAME = 'skillswap_demo';
const DEMO_PASSWORD = 'DemoUser@2026';

/**
 * Derives a connection URI targeting strictly the `skillswap_demo` database
 * without mutating server/.env or printing credentials.
 */
const buildDemoMongoUri = () => {
  const sourceUri = process.env.DEMO_MONGO_URI || env.mongoUri;
  if (!sourceUri) {
    throw new Error('No MongoDB URI configured. Set MONGO_URI or DEMO_MONGO_URI in server/.env.');
  }

  const parsed = new URL(sourceUri);
  const currentDb = parsed.pathname.replace(/^\/+/, '');

  // If DEMO_MONGO_URI is explicitly provided with a non-demo DB, refuse immediately.
  if (process.env.DEMO_MONGO_URI && currentDb !== DEMO_DB_NAME) {
    throw new Error(
      `Refusing to seed: DEMO_MONGO_URI points to "${currentDb || '(none)'}" instead of "${DEMO_DB_NAME}".`
    );
  }

  parsed.pathname = `/${DEMO_DB_NAME}`;
  return parsed.toString();
};

const DEMO_USERS = [
  {
    fullName: 'Aarav Sharma',
    username: 'aarav_sharma',
    email: 'aarav.demo@skillswap.dev',
    role: 'user',
    bio: 'Final-year B.Tech Computer Science student specializing in JavaScript, Node.js, and REST APIs. Excited to learn UI/UX Design and Figma prototyping.',
    location: 'Bengaluru, India',
    education: 'B.Tech Computer Science, RVCE',
    experienceLevel: 'Advanced',
    preferredMode: 'Online',
    githubUrl: 'https://github.com/aarav-sharma-demo',
    portfolioUrl: 'https://aaravsharma.dev',
    skillsToTeach: [
      { name: 'JavaScript', level: 'Advanced' },
      { name: 'Node.js', level: 'Intermediate' },
      { name: 'Express.js', level: 'Intermediate' },
    ],
    skillsToLearn: [
      { name: 'UI/UX Design', level: 'Beginner' },
      { name: 'Figma', level: 'Beginner' },
    ],
    availability: {
      days: ['Tuesday', 'Thursday', 'Saturday', 'Sunday'],
      timeSlots: ['Evening', 'Night'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Riya Verma',
    username: 'riya_verma',
    email: 'riya.demo@skillswap.dev',
    role: 'user',
    bio: 'Product & UI/UX designer obsessed with clean SaaS interfaces, auto-layout systems, and usability testing. Looking to master JavaScript and interactive React.',
    location: 'Pune, India',
    education: 'B.Des Interaction Design, MIT-ID',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    portfolioUrl: 'https://riyaverma.design',
    skillsToTeach: [
      { name: 'UI/UX Design', level: 'Expert' },
      { name: 'Figma', level: 'Expert' },
      { name: 'Design Systems', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'JavaScript', level: 'Beginner' },
      { name: 'App Development', level: 'Beginner' },
    ],
    availability: {
      days: ['Tuesday', 'Saturday', 'Sunday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Aditya Singh',
    username: 'aditya_singh',
    email: 'aditya.demo@skillswap.dev',
    role: 'user',
    bio: 'Backend engineer and competitive programmer writing clean Python and FastAPI services. Want to build stronger Graphic Design and visual branding skills.',
    location: 'Delhi NCR, India',
    education: 'B.Tech Information Technology, DTU',
    experienceLevel: 'Expert',
    preferredMode: 'Both',
    githubUrl: 'https://github.com/aditya-singh-demo',
    skillsToTeach: [
      { name: 'Python', level: 'Expert' },
      { name: 'Algorithms & Data Structures', level: 'Advanced' },
      { name: 'Backend Architecture', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Graphic Design', level: 'Beginner' },
      { name: 'Brand Identity', level: 'Beginner' },
    ],
    availability: {
      days: ['Monday', 'Wednesday', 'Saturday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Priya Mehta',
    username: 'priya_mehta',
    email: 'priya.demo@skillswap.dev',
    role: 'user',
    bio: 'Visual designer crafting brand identities, editorial layouts, and vector illustrations. Learning Python automation and scripting for creative workflows.',
    location: 'Mumbai, India',
    education: 'B.F.A Applied Arts, JJ School of Art',
    experienceLevel: 'Expert',
    preferredMode: 'Both',
    portfolioUrl: 'https://priyamehta.studio',
    skillsToTeach: [
      { name: 'Graphic Design', level: 'Expert' },
      { name: 'Brand Identity', level: 'Advanced' },
      { name: 'Adobe Illustrator', level: 'Expert' },
    ],
    skillsToLearn: [
      { name: 'Python', level: 'Beginner' },
      { name: 'Programming', level: 'Beginner' },
    ],
    availability: {
      days: ['Monday', 'Wednesday', 'Saturday', 'Sunday'],
      timeSlots: ['Afternoon', 'Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Rahul Gupta',
    username: 'rahul_gupta',
    email: 'rahul.demo@skillswap.dev',
    role: 'user',
    bio: 'Frontend developer building responsive React and Next.js applications. Eager to break into Data Science, Pandas analytics, and SQL.',
    location: 'Hyderabad, India',
    education: 'B.Tech CSE, IIIT Hyderabad',
    experienceLevel: 'Advanced',
    preferredMode: 'Online',
    githubUrl: 'https://github.com/rahul-gupta-demo',
    skillsToTeach: [
      { name: 'React', level: 'Advanced' },
      { name: 'Web Development', level: 'Advanced' },
      { name: 'Tailwind & CSS Architecture', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Data Science', level: 'Beginner' },
      { name: 'SQL', level: 'Intermediate' },
    ],
    availability: {
      days: ['Wednesday', 'Friday', 'Sunday'],
      timeSlots: ['Evening', 'Night'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Neha Joshi',
    username: 'neha_joshi',
    email: 'neha.demo@skillswap.dev',
    role: 'user',
    bio: 'Data scientist working with Python, Scikit-Learn, SQL, and Tableau dashboards. Looking to build interactive React web frontends for ML models.',
    location: 'Bengaluru, India',
    education: 'M.Sc Data Science, Christ University',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    githubUrl: 'https://github.com/neha-joshi-demo',
    skillsToTeach: [
      { name: 'Data Science', level: 'Expert' },
      { name: 'SQL', level: 'Advanced' },
      { name: 'Data Visualization', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'React', level: 'Beginner' },
      { name: 'Web Development', level: 'Beginner' },
    ],
    availability: {
      days: ['Wednesday', 'Friday', 'Saturday', 'Sunday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Ananya Kapoor',
    username: 'ananya_kapoor',
    email: 'ananya.demo@skillswap.dev',
    role: 'user',
    bio: 'Growth marketer and SEO strategist helping early-stage startups scale organic traffic. Wanting to learn short-form Video Editing and DSLR Photography.',
    location: 'Gurugram, India',
    education: 'MBA Marketing, MDI Gurgaon',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    portfolioUrl: 'https://ananyakapoor.in',
    skillsToTeach: [
      { name: 'Digital Marketing', level: 'Expert' },
      { name: 'SEO & Growth Analytics', level: 'Advanced' },
      { name: 'Content Strategy', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Video Editing', level: 'Beginner' },
      { name: 'Photography', level: 'Beginner' },
    ],
    availability: {
      days: ['Thursday', 'Saturday', 'Sunday'],
      timeSlots: ['Afternoon', 'Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Karan Malhotra',
    username: 'karan_malhotra',
    email: 'karan.demo@skillswap.dev',
    role: 'user',
    bio: 'Filmmaker, colorist, and street photographer working in DaVinci Resolve and Lightroom. Looking to learn Digital Marketing to grow my studio.',
    location: 'Chandigarh, India',
    education: 'B.A. Film & Media Studies',
    experienceLevel: 'Advanced',
    preferredMode: 'Both',
    portfolioUrl: 'https://karanmalhotra.media',
    skillsToTeach: [
      { name: 'Video Editing', level: 'Expert' },
      { name: 'Photography', level: 'Advanced' },
      { name: 'Color Grading', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Digital Marketing', level: 'Beginner' },
      { name: 'Communication Skills', level: 'Intermediate' },
    ],
    availability: {
      days: ['Thursday', 'Saturday', 'Sunday'],
      timeSlots: ['Afternoon', 'Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Arjun Patel',
    username: 'arjun_patel',
    email: 'arjun.demo@skillswap.dev',
    role: 'user',
    bio: 'AI/ML researcher building LLM agents, RAG systems, and PyTorch models. Seeking structured coaching in Communication Skills and executive presentation.',
    location: 'Ahmedabad, India',
    education: 'M.Tech Artificial Intelligence, IIT Gandhinagar',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    githubUrl: 'https://github.com/arjun-patel-ai',
    skillsToTeach: [
      { name: 'Artificial Intelligence', level: 'Expert' },
      { name: 'Prompt Engineering', level: 'Expert' },
      { name: 'Machine Learning', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Communication Skills', level: 'Intermediate' },
      { name: 'Public Speaking', level: 'Beginner' },
    ],
    availability: {
      days: ['Monday', 'Friday', 'Sunday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Simran Kaur',
    username: 'simran_kaur',
    email: 'simran.demo@skillswap.dev',
    role: 'user',
    bio: 'Debate champion and corporate communication coach helping engineers nail interviews and capstone pitches. Curious about Artificial Intelligence workflows.',
    location: 'New Delhi, India',
    education: 'M.A. English & Mass Communication, DU',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    skillsToTeach: [
      { name: 'Communication Skills', level: 'Expert' },
      { name: 'Public Speaking', level: 'Expert' },
      { name: 'Technical Writing', level: 'Advanced' },
    ],
    skillsToLearn: [
      { name: 'Artificial Intelligence', level: 'Beginner' },
      { name: 'Prompt Engineering', level: 'Beginner' },
    ],
    availability: {
      days: ['Monday', 'Friday', 'Saturday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Ishita Roy',
    username: 'ishita_roy',
    email: 'ishita.demo@skillswap.dev',
    role: 'user',
    bio: 'Mobile engineer shipping cross-platform apps in Flutter and React Native. Looking to sharpen UI/UX Design and product photography.',
    location: 'Kolkata, India',
    education: 'B.Tech Computer Engineering, Jadavpur University',
    experienceLevel: 'Advanced',
    preferredMode: 'Online',
    githubUrl: 'https://github.com/ishita-roy-mobile',
    skillsToTeach: [
      { name: 'App Development', level: 'Advanced' },
      { name: 'Flutter & Dart', level: 'Advanced' },
      { name: 'Firebase Integration', level: 'Intermediate' },
    ],
    skillsToLearn: [
      { name: 'UI/UX Design', level: 'Intermediate' },
      { name: 'Photography', level: 'Beginner' },
    ],
    availability: {
      days: ['Tuesday', 'Saturday', 'Sunday'],
      timeSlots: ['Evening', 'Night'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Dev Khanna',
    username: 'dev_khanna',
    email: 'dev.demo@skillswap.dev',
    role: 'user',
    bio: 'Acoustic guitarist, music producer, and indie photographer teaching harmony and composition. Learning React and JavaScript to build a music collaboration app.',
    location: 'Jaipur, India',
    education: 'B.A. Music Production & Audio Engineering',
    experienceLevel: 'Intermediate',
    preferredMode: 'Both',
    skillsToTeach: [
      { name: 'Acoustic Guitar', level: 'Advanced' },
      { name: 'Music Theory & Production', level: 'Advanced' },
      { name: 'Photography', level: 'Intermediate' },
    ],
    skillsToLearn: [
      { name: 'React', level: 'Beginner' },
      { name: 'JavaScript', level: 'Beginner' },
    ],
    availability: {
      days: ['Friday', 'Saturday', 'Sunday'],
      timeSlots: ['Morning', 'Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'Meera Nair',
    username: 'meera_nair',
    email: 'meera.demo@skillswap.dev',
    role: 'user',
    bio: 'Applied mathematics tutor and German language instructor. Eager to learn Python scripting and Applied AI for academic research.',
    location: 'Kochi, India',
    education: 'M.Sc Applied Mathematics, CUSAT',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    skillsToTeach: [
      { name: 'Linear Algebra & Calculus', level: 'Expert' },
      { name: 'Conversational German', level: 'Advanced' },
      { name: 'Product Strategy', level: 'Intermediate' },
    ],
    skillsToLearn: [
      { name: 'Python', level: 'Beginner' },
      { name: 'Artificial Intelligence', level: 'Beginner' },
    ],
    availability: {
      days: ['Monday', 'Thursday', 'Saturday'],
      timeSlots: ['Morning', 'Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
  {
    fullName: 'SkillSwap Demo Admin',
    username: 'admin_demo',
    email: 'admin.demo@skillswap.dev',
    role: 'admin',
    bio: 'Platform administrator moderating SkillSwap demo marketplace, analytics, and community reports.',
    location: 'Bengaluru, India',
    education: 'M.S. Software Systems',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    skillsToTeach: [{ name: 'System Architecture', level: 'Expert' }],
    skillsToLearn: [{ name: 'Technical Writing', level: 'Intermediate' }],
    availability: {
      days: ['Monday', 'Wednesday', 'Friday'],
      timeSlots: ['Evening'],
      timezone: 'Asia/Kolkata',
    },
  },
];

const DEMO_SKILLS = [
  // Aarav Sharma (3)
  {
    ownerEmail: 'aarav.demo@skillswap.dev',
    title: 'Modern JavaScript ES6+ & Async Mastery',
    categoryName: 'Programming',
    description: 'Deep dive into closures, promises, async/await, event loop internals, and clean functional patterns with live coding exercises.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Tue/Thu/Sat Evenings',
    desiredExchangeSkills: ['UI/UX Design', 'Figma'],
    tags: ['javascript', 'es6', 'async', 'programming'],
    viewsCount: 112,
  },
  {
    ownerEmail: 'aarav.demo@skillswap.dev',
    title: 'Node.js & Express REST API Architecture',
    categoryName: 'Web Development',
    description: 'Build production-grade REST APIs using Express middleware, JWT authentication, input validation, and MongoDB Mongoose schemas.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availability: 'Weekends',
    desiredExchangeSkills: ['UI/UX Design', 'Design Systems'],
    tags: ['nodejs', 'express', 'backend', 'api'],
    viewsCount: 94,
  },
  {
    ownerEmail: 'aarav.demo@skillswap.dev',
    title: 'MongoDB Schema Design & Aggregation Pipelines',
    categoryName: 'Web Development',
    description: 'Learn document modeling, indexing strategies, and multi-stage MongoDB aggregation pipelines for analytics dashboards.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availability: 'Saturday Nights',
    desiredExchangeSkills: ['Figma', 'UI/UX Design'],
    tags: ['mongodb', 'database', 'aggregation'],
    viewsCount: 63,
  },
  // Riya Verma (3)
  {
    ownerEmail: 'riya.demo@skillswap.dev',
    title: 'UI/UX Design Foundations & User Flows',
    categoryName: 'UI/UX Design',
    description: 'Learn user research synthesis, wireframing, visual hierarchy, and heuristic evaluation to design intuitive web and mobile apps.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Tue/Sat/Sun Evenings',
    desiredExchangeSkills: ['JavaScript', 'App Development'],
    tags: ['ui', 'ux', 'wireframing', 'research'],
    viewsCount: 145,
  },
  {
    ownerEmail: 'riya.demo@skillswap.dev',
    title: 'Figma Prototyping & Auto-Layout Design Systems',
    categoryName: 'UI/UX Design',
    description: 'Master Figma variants, design tokens, responsive auto-layout frames, and interactive click-through prototypes for developer handoff.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Weekends',
    desiredExchangeSkills: ['JavaScript', 'React'],
    tags: ['figma', 'design-system', 'prototyping'],
    viewsCount: 138,
  },
  {
    ownerEmail: 'riya.demo@skillswap.dev',
    title: 'SaaS Dashboard Interface Critique & Redesign',
    categoryName: 'UI/UX Design',
    description: 'Bring your capstone project screens and learn how to refine spacing, contrast, typography, and dark-mode polish.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Sunday Evenings',
    desiredExchangeSkills: ['JavaScript'],
    tags: ['saas', 'dark-mode', 'ui-review'],
    viewsCount: 77,
  },
  // Aditya Singh (3)
  {
    ownerEmail: 'aditya.demo@skillswap.dev',
    title: 'Python Programming from Zero to Clean Code',
    categoryName: 'Programming',
    description: 'Hands-on Python fundamentals covering OOP, comprehensions, decorators, file automation, and clean project structure.',
    experienceLevel: 'Expert',
    teachingMode: 'Both',
    availability: 'Mon/Wed/Sat Evenings',
    desiredExchangeSkills: ['Graphic Design', 'Brand Identity'],
    tags: ['python', 'oop', 'scripting'],
    viewsCount: 128,
  },
  {
    ownerEmail: 'aditya.demo@skillswap.dev',
    title: 'Data Structures & Algorithms Interview Prep',
    categoryName: 'Programming',
    description: 'Master trees, graphs, dynamic programming, and sliding-window patterns with dry runs and complexity analysis.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Wed/Sat Evenings',
    desiredExchangeSkills: ['Graphic Design'],
    tags: ['dsa', 'algorithms', 'interviews'],
    viewsCount: 109,
  },
  {
    ownerEmail: 'aditya.demo@skillswap.dev',
    title: 'FastAPI & Scalable Python Microservices',
    categoryName: 'Web Development',
    description: 'Create type-safe Python backends with Pydantic validation, async endpoints, and automated OpenAPI docs.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Saturdays',
    desiredExchangeSkills: ['Graphic Design', 'Adobe Illustrator'],
    tags: ['fastapi', 'python', 'backend'],
    viewsCount: 58,
  },
  // Priya Mehta (3)
  {
    ownerEmail: 'priya.demo@skillswap.dev',
    title: 'Graphic Design Principles & Layout Mastery',
    categoryName: 'Graphic Design',
    description: 'Learn grid systems, color psychology, typographic pairing, and poster composition for print and digital campaigns.',
    experienceLevel: 'Expert',
    teachingMode: 'Both',
    availability: 'Mon/Wed/Sun',
    desiredExchangeSkills: ['Python', 'Programming'],
    tags: ['graphic-design', 'typography', 'layout'],
    viewsCount: 118,
  },
  {
    ownerEmail: 'priya.demo@skillswap.dev',
    title: 'Logo Creation & Brand Identity Systems',
    categoryName: 'Graphic Design',
    description: 'Step-by-step brand strategy from moodboards and vector sketching to cohesive brand style guides.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Weekends',
    desiredExchangeSkills: ['Python'],
    tags: ['branding', 'logo', 'identity'],
    viewsCount: 89,
  },
  {
    ownerEmail: 'priya.demo@skillswap.dev',
    title: 'Vector Illustration in Adobe Illustrator',
    categoryName: 'Graphic Design',
    description: 'Master the pen tool, boolean shapes, gradients, and custom icon sets for apps and pitch decks.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Mon/Sat Afternoons',
    desiredExchangeSkills: ['Python', 'Programming'],
    tags: ['illustrator', 'vector', 'icons'],
    viewsCount: 74,
  },
  // Rahul Gupta (3)
  {
    ownerEmail: 'rahul.demo@skillswap.dev',
    title: 'React.js Hooks, Context & Scalable State',
    categoryName: 'Web Development',
    description: 'Build modular React apps using custom hooks, Context API, memoization, and clean component architecture.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Wed/Fri/Sun Evenings',
    desiredExchangeSkills: ['Data Science', 'SQL'],
    tags: ['react', 'hooks', 'frontend'],
    viewsCount: 152,
  },
  {
    ownerEmail: 'rahul.demo@skillswap.dev',
    title: 'Modern CSS Grid, Flexbox & Responsive UI',
    categoryName: 'Web Development',
    description: 'Craft pixel-accurate responsive layouts, fluid typography, and accessible dark-mode UI systems without bloat.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Friday Nights',
    desiredExchangeSkills: ['Data Science'],
    tags: ['css', 'responsive', 'frontend'],
    viewsCount: 71,
  },
  {
    ownerEmail: 'rahul.demo@skillswap.dev',
    title: 'Full-Stack MERN Deployment & Performance',
    categoryName: 'Web Development',
    description: 'Connect React frontends to Express APIs, optimize Vite bundle chunks, and deploy smoothly to Vercel and Render.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availability: 'Sunday Evenings',
    desiredExchangeSkills: ['Data Science', 'Data Visualization'],
    tags: ['mern', 'vercel', 'render'],
    viewsCount: 66,
  },
  // Neha Joshi (3)
  {
    ownerEmail: 'neha.demo@skillswap.dev',
    title: 'Applied Data Science with Pandas & NumPy',
    categoryName: 'Data Science',
    description: 'Clean messy real-world datasets, perform exploratory data analysis, and uncover actionable insights in Jupyter Notebooks.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Wed/Fri/Sun Evenings',
    desiredExchangeSkills: ['React', 'Web Development'],
    tags: ['data-science', 'pandas', 'python'],
    viewsCount: 134,
  },
  {
    ownerEmail: 'neha.demo@skillswap.dev',
    title: 'SQL Analytics, Joins & Window Functions',
    categoryName: 'Data Science',
    description: 'Write complex analytical SQL queries using CTEs, aggregations, ranking window functions, and query optimization.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Saturday Evenings',
    desiredExchangeSkills: ['React'],
    tags: ['sql', 'analytics', 'databases'],
    viewsCount: 95,
  },
  {
    ownerEmail: 'neha.demo@skillswap.dev',
    title: 'Interactive Data Visualization & Storytelling',
    categoryName: 'Data Science',
    description: 'Design executive-ready charts and dashboards using Matplotlib, Seaborn, and clear visual storytelling principles.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Friday Evenings',
    desiredExchangeSkills: ['Web Development', 'React'],
    tags: ['visualization', 'charts', 'storytelling'],
    viewsCount: 68,
  },
  // Ananya Kapoor (3)
  {
    ownerEmail: 'ananya.demo@skillswap.dev',
    title: 'Digital Marketing & Full-Funnel Growth Strategy',
    categoryName: 'Marketing',
    description: 'Design customer acquisition funnels, conversion copywriting, and campaign attribution for tech products.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Thu/Sat/Sun',
    desiredExchangeSkills: ['Video Editing', 'Photography'],
    tags: ['digital-marketing', 'growth', 'funnel'],
    viewsCount: 103,
  },
  {
    ownerEmail: 'ananya.demo@skillswap.dev',
    title: 'Technical SEO & Organic Search Analytics',
    categoryName: 'Marketing',
    description: 'Conduct keyword research, on-page optimization, Core Web Vitals audits, and Google Analytics 4 reporting.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Weekends',
    desiredExchangeSkills: ['Video Editing'],
    tags: ['seo', 'analytics', 'marketing'],
    viewsCount: 82,
  },
  {
    ownerEmail: 'ananya.demo@skillswap.dev',
    title: 'Go-To-Market Playbook for Student Startups',
    categoryName: 'Business',
    description: 'Validate product positioning, pricing experiments, and launch checklists for capstone or SaaS ideas.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Sunday Afternoons',
    desiredExchangeSkills: ['Photography', 'Video Editing'],
    tags: ['startup', 'gtm', 'business'],
    viewsCount: 54,
  },
  // Karan Malhotra (3)
  {
    ownerEmail: 'karan.demo@skillswap.dev',
    title: 'Video Editing & Pacing in DaVinci Resolve',
    categoryName: 'Video Editing',
    description: 'Learn timeline workflows, J/L cuts, sound design, keyframing, and cinematic storytelling for YouTube and demos.',
    experienceLevel: 'Expert',
    teachingMode: 'Both',
    availability: 'Thu/Sat/Sun Evenings',
    desiredExchangeSkills: ['Digital Marketing', 'Communication Skills'],
    tags: ['video-editing', 'davinci-resolve', 'storytelling'],
    viewsCount: 117,
  },
  {
    ownerEmail: 'karan.demo@skillswap.dev',
    title: 'Cinematic Color Grading & LUT Workflows',
    categoryName: 'Video Editing',
    description: 'Balance skin tones, match multi-camera footage, and build clean node trees in DaVinci Resolve.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Saturday Afternoons',
    desiredExchangeSkills: ['Digital Marketing'],
    tags: ['color-grading', 'video', 'post-production'],
    viewsCount: 64,
  },
  {
    ownerEmail: 'karan.demo@skillswap.dev',
    title: 'Portrait & Street Photography Composition',
    categoryName: 'Photography',
    description: 'Master manual exposure, natural lighting, framing rules, and Lightroom presets for crisp editorial photos.',
    experienceLevel: 'Advanced',
    teachingMode: 'Both',
    availability: 'Sunday Afternoons',
    desiredExchangeSkills: ['Digital Marketing'],
    tags: ['photography', 'lightroom', 'portraits'],
    viewsCount: 91,
  },
  // Arjun Patel (3)
  {
    ownerEmail: 'arjun.demo@skillswap.dev',
    title: 'Artificial Intelligence & LLM Application Engineering',
    categoryName: 'Artificial Intelligence',
    description: 'Build production AI workflows with structured outputs, Retrieval-Augmented Generation (RAG), and evaluation harnesses.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Mon/Fri/Sun Evenings',
    desiredExchangeSkills: ['Communication Skills', 'Public Speaking'],
    tags: ['ai', 'llm', 'rag', 'agents'],
    viewsCount: 164,
  },
  {
    ownerEmail: 'arjun.demo@skillswap.dev',
    title: 'Prompt Engineering & Evaluation Frameworks',
    categoryName: 'Artificial Intelligence',
    description: 'Design reliable zero-shot, few-shot, and chain-of-thought prompts with deterministic test suites.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Friday Evenings',
    desiredExchangeSkills: ['Communication Skills'],
    tags: ['prompt-engineering', 'ai', 'evals'],
    viewsCount: 121,
  },
  {
    ownerEmail: 'arjun.demo@skillswap.dev',
    title: 'Machine Learning Foundations with Scikit-Learn',
    categoryName: 'Artificial Intelligence',
    description: 'Understand regression, classification, cross-validation, feature engineering, and model interpretability.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Sunday Evenings',
    desiredExchangeSkills: ['Public Speaking'],
    tags: ['machine-learning', 'scikit-learn', 'python'],
    viewsCount: 88,
  },
  // Simran Kaur (2)
  {
    ownerEmail: 'simran.demo@skillswap.dev',
    title: 'Communication Skills & Confident Public Speaking',
    categoryName: 'Communication',
    description: 'Overcome stage anxiety, structure persuasive capstone demos, and improve vocal clarity and executive presence.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Mon/Fri/Sat Evenings',
    desiredExchangeSkills: ['Artificial Intelligence', 'Prompt Engineering'],
    tags: ['communication', 'public-speaking', 'pitching'],
    viewsCount: 115,
  },
  {
    ownerEmail: 'simran.demo@skillswap.dev',
    title: 'Technical Writing & Documentation Clarity',
    categoryName: 'Communication',
    description: 'Write crisp READMEs, architecture RFCs, and product case studies that stand out to faculty and recruiters.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Saturday Evenings',
    desiredExchangeSkills: ['Artificial Intelligence'],
    tags: ['technical-writing', 'documentation', 'communication'],
    viewsCount: 73,
  },
  // Ishita Roy (2)
  {
    ownerEmail: 'ishita.demo@skillswap.dev',
    title: 'Cross-Platform App Development with Flutter',
    categoryName: 'App Development',
    description: 'Build smooth iOS and Android apps using Dart, Riverpod state management, animations, and REST APIs.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Tue/Sat/Sun Evenings',
    desiredExchangeSkills: ['UI/UX Design', 'Photography'],
    tags: ['flutter', 'dart', 'mobile-apps'],
    viewsCount: 99,
  },
  {
    ownerEmail: 'ishita.demo@skillswap.dev',
    title: 'Firebase Auth, Firestore & Push Notifications',
    categoryName: 'App Development',
    description: 'Integrate real-time cloud sync, secure rules, and push notifications into mobile applications.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availability: 'Sunday Nights',
    desiredExchangeSkills: ['UI/UX Design'],
    tags: ['firebase', 'mobile', 'realtime'],
    viewsCount: 61,
  },
  // Dev Khanna (2)
  {
    ownerEmail: 'dev.demo@skillswap.dev',
    title: 'Acoustic Guitar Fingerpicking & Chord Progressions',
    categoryName: 'Music',
    description: 'Learn rhythm strumming, barre chords, fingerstyle patterns, and song arrangement from scratch.',
    experienceLevel: 'Advanced',
    teachingMode: 'Both',
    availability: 'Weekends',
    desiredExchangeSkills: ['React', 'JavaScript'],
    tags: ['guitar', 'music', 'chords'],
    viewsCount: 79,
  },
  {
    ownerEmail: 'dev.demo@skillswap.dev',
    title: 'Product & Minimalist Tabletop Photography',
    categoryName: 'Photography',
    description: 'Shoot clean studio-look product photos using affordable window lighting, reflectors, and smartphone/DSLR setups.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Both',
    availability: 'Saturday Mornings',
    desiredExchangeSkills: ['JavaScript'],
    tags: ['photography', 'lighting', 'product'],
    viewsCount: 52,
  },
  // Meera Nair (2)
  {
    ownerEmail: 'meera.demo@skillswap.dev',
    title: 'Linear Algebra & Probability for Machine Learning',
    categoryName: 'Academic Subjects',
    description: 'Intuitive visual understanding of vectors, eigenvalues, gradients, and Bayes theorem for AI/CS students.',
    experienceLevel: 'Expert',
    teachingMode: 'Online',
    availability: 'Mon/Thu/Sat',
    desiredExchangeSkills: ['Python', 'Artificial Intelligence'],
    tags: ['mathematics', 'linear-algebra', 'ml-math'],
    viewsCount: 84,
  },
  {
    ownerEmail: 'meera.demo@skillswap.dev',
    title: 'Conversational German (A1–B1) Practice',
    categoryName: 'Languages',
    description: 'Everyday German conversation drills, pronunciation guidance, and grammar clarity for study-abroad learners.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availability: 'Thursday Evenings',
    desiredExchangeSkills: ['Python'],
    tags: ['german', 'languages', 'conversation'],
    viewsCount: 57,
  },
];

const daysAgo = (n, hour = 18) => {
  const d = new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const daysFromNow = (n, hour = 18) => {
  const d = new Date(Date.now() + n * 24 * 60 * 60 * 1000);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const seedDemoData = async () => {
  const demoUri = buildDemoMongoUri();
  await mongoose.connect(demoUri);

  const connectedDbName = mongoose.connection.name;
  if (connectedDbName !== DEMO_DB_NAME) {
    await mongoose.disconnect();
    throw new Error(
      `SAFETY ABORT: Connected database is "${connectedDbName}", expected "${DEMO_DB_NAME}". No data was modified.`
    );
  }

  console.log(`Verified target database: ${connectedDbName}`);

  // 1. Ensure 15 Skill Categories
  for (const cat of CATEGORIES) {
    await SkillCategory.updateOne({ slug: cat.slug }, { $setOnInsert: cat }, { upsert: true });
  }
  const categories = await SkillCategory.find().lean();
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));

  // 2. Ensure Demo Users (idempotent: never delete or overwrite existing users)
  const userByEmail = {};
  let usersCreated = 0;
  for (const u of DEMO_USERS) {
    let existing = await User.findOne({ email: u.email.toLowerCase() });
    if (!existing) {
      existing = new User({
        ...u,
        email: u.email.toLowerCase(),
        password: DEMO_PASSWORD, // hashed by User pre-save bcrypt hook
        status: 'active',
        skillCredits: u.role === 'admin' ? 20 : 5,
      });
      await existing.save();
      usersCreated += 1;

      await CreditTransaction.create({
        user: existing._id,
        type: 'WELCOME_BONUS',
        amount: u.role === 'admin' ? 20 : 5,
        balanceAfter: u.role === 'admin' ? 20 : 5,
        description: 'Welcome starter credits upon joining SkillSwap',
        createdBy: existing._id,
      });
    } else {
      // Ensure welcome bonus exists even if user existed without one
      const hasWelcome = await CreditTransaction.findOne({
        user: existing._id,
        type: 'WELCOME_BONUS',
      });
      if (!hasWelcome) {
        await CreditTransaction.create({
          user: existing._id,
          type: 'WELCOME_BONUS',
          amount: 5,
          balanceAfter: Math.max(5, existing.skillCredits || 5),
          description: 'Welcome starter credits upon joining SkillSwap',
          createdBy: existing._id,
        });
      }
    }
    userByEmail[u.email.toLowerCase()] = existing;
  }

  // 3. Populate Skill Marketplace (35 listings, idempotent by owner + title)
  const skillByTitle = {};
  let skillsCreated = 0;
  for (const s of DEMO_SKILLS) {
    const owner = userByEmail[s.ownerEmail];
    const cat = catByName[s.categoryName];
    if (!owner || !cat) continue;

    let skillDoc = await Skill.findOne({ owner: owner._id, title: s.title });
    if (!skillDoc) {
      skillDoc = await Skill.create({
        title: s.title,
        category: cat._id,
        categoryName: cat.name,
        description: s.description,
        experienceLevel: s.experienceLevel,
        teachingMode: s.teachingMode,
        availability: s.availability,
        owner: owner._id,
        desiredExchangeSkills: s.desiredExchangeSkills,
        tags: s.tags,
        isActive: true,
        isFlagged: false,
        viewsCount: s.viewsCount || 15,
      });
      skillsCreated += 1;
    }
    skillByTitle[s.title] = skillDoc;
  }

  // 4. Exchange Requests (Pending, Accepted, Rejected, Completed)
  const REQUEST_SPECS = [
    {
      key: 'aarav_riya_completed',
      senderEmail: 'aarav.demo@skillswap.dev',
      receiverEmail: 'riya.demo@skillswap.dev',
      requestedSkillTitle: 'UI/UX Design',
      requestedSkillRef: 'UI/UX Design Foundations & User Flows',
      offeredSkillTitle: 'JavaScript',
      offeredSkillRef: 'Modern JavaScript ES6+ & Async Mastery',
      message: 'Hi Riya! I saw you want to learn JavaScript. Let us swap weekly 1-on-1 sessions for UI/UX & Figma!',
      status: 'Completed',
      respondedAt: daysAgo(14),
      completedAt: daysAgo(7),
    },
    {
      key: 'aditya_priya_accepted',
      senderEmail: 'aditya.demo@skillswap.dev',
      receiverEmail: 'priya.demo@skillswap.dev',
      requestedSkillTitle: 'Graphic Design',
      requestedSkillRef: 'Graphic Design Principles & Layout Mastery',
      offeredSkillTitle: 'Python',
      offeredSkillRef: 'Python Programming from Zero to Clean Code',
      message: 'Hey Priya, happy to teach Python automation in exchange for layout and brand identity guidance.',
      status: 'Accepted',
      respondedAt: daysAgo(5),
    },
    {
      key: 'rahul_neha_completed',
      senderEmail: 'rahul.demo@skillswap.dev',
      receiverEmail: 'neha.demo@skillswap.dev',
      requestedSkillTitle: 'Data Science',
      requestedSkillRef: 'Applied Data Science with Pandas & NumPy',
      offeredSkillTitle: 'React',
      offeredSkillRef: 'React.js Hooks, Context & Scalable State',
      message: 'Hi Neha! Would love to trade React architecture lessons for Pandas and SQL analytics.',
      status: 'Completed',
      respondedAt: daysAgo(12),
      completedAt: daysAgo(4),
    },
    {
      key: 'ananya_karan_accepted',
      senderEmail: 'ananya.demo@skillswap.dev',
      receiverEmail: 'karan.demo@skillswap.dev',
      requestedSkillTitle: 'Video Editing',
      requestedSkillRef: 'Video Editing & Pacing in DaVinci Resolve',
      offeredSkillTitle: 'Digital Marketing',
      offeredSkillRef: 'Digital Marketing & Full-Funnel Growth Strategy',
      message: 'Hi Karan! I can help you build an SEO & growth funnel if you teach me DaVinci Resolve editing.',
      status: 'Accepted',
      respondedAt: daysAgo(3),
    },
    {
      key: 'arjun_simran_completed',
      senderEmail: 'arjun.demo@skillswap.dev',
      receiverEmail: 'simran.demo@skillswap.dev',
      requestedSkillTitle: 'Communication Skills',
      requestedSkillRef: 'Communication Skills & Confident Public Speaking',
      offeredSkillTitle: 'Artificial Intelligence',
      offeredSkillRef: 'Artificial Intelligence & LLM Application Engineering',
      message: 'Hi Simran! I am preparing for my AI capstone defense and can teach LLM workflows in return.',
      status: 'Completed',
      respondedAt: daysAgo(10),
      completedAt: daysAgo(2),
    },
    {
      key: 'ishita_riya_pending',
      senderEmail: 'ishita.demo@skillswap.dev',
      receiverEmail: 'riya.demo@skillswap.dev',
      requestedSkillTitle: 'Figma',
      requestedSkillRef: 'Figma Prototyping & Auto-Layout Design Systems',
      offeredSkillTitle: 'App Development',
      offeredSkillRef: 'Cross-Platform App Development with Flutter',
      message: 'Hi Riya! Would you like to swap mobile Flutter lessons for Figma auto-layout mentoring?',
      status: 'Pending',
    },
    {
      key: 'dev_aarav_pending',
      senderEmail: 'dev.demo@skillswap.dev',
      receiverEmail: 'aarav.demo@skillswap.dev',
      requestedSkillTitle: 'JavaScript',
      requestedSkillRef: 'Modern JavaScript ES6+ & Async Mastery',
      offeredSkillTitle: 'Acoustic Guitar',
      offeredSkillRef: 'Acoustic Guitar Fingerpicking & Chord Progressions',
      message: 'Hey Aarav! Happy to teach acoustic guitar or tabletop photography in exchange for JavaScript basics.',
      status: 'Pending',
    },
    {
      key: 'meera_aditya_accepted',
      senderEmail: 'meera.demo@skillswap.dev',
      receiverEmail: 'aditya.demo@skillswap.dev',
      requestedSkillTitle: 'Python',
      requestedSkillRef: 'Python Programming from Zero to Clean Code',
      offeredSkillTitle: 'Linear Algebra & Calculus',
      offeredSkillRef: 'Linear Algebra & Probability for Machine Learning',
      message: 'Hi Aditya, I can tutor linear algebra & probability in exchange for clean Python practice.',
      status: 'Accepted',
      respondedAt: daysAgo(2),
    },
    {
      key: 'rahul_riya_pending',
      senderEmail: 'rahul.demo@skillswap.dev',
      receiverEmail: 'riya.demo@skillswap.dev',
      requestedSkillTitle: 'UI/UX Design',
      requestedSkillRef: 'SaaS Dashboard Interface Critique & Redesign',
      offeredSkillTitle: 'React',
      offeredSkillRef: 'React.js Hooks, Context & Scalable State',
      message: 'Hey Riya, would love a UI critique of my React capstone dashboard!',
      status: 'Pending',
    },
    {
      key: 'dev_karan_rejected',
      senderEmail: 'dev.demo@skillswap.dev',
      receiverEmail: 'karan.demo@skillswap.dev',
      requestedSkillTitle: 'Color Grading',
      requestedSkillRef: 'Cinematic Color Grading & LUT Workflows',
      offeredSkillTitle: 'Photography',
      offeredSkillRef: 'Product & Minimalist Tabletop Photography',
      message: 'Hey Karan, want to swap studio lighting tips for DaVinci Resolve color grading?',
      status: 'Rejected',
      respondedAt: daysAgo(6),
    },
  ];

  const reqByKey = {};
  let requestsCreated = 0;
  for (const spec of REQUEST_SPECS) {
    const sender = userByEmail[spec.senderEmail];
    const receiver = userByEmail[spec.receiverEmail];
    const reqSkill = skillByTitle[spec.requestedSkillRef] || null;
    const offSkill = skillByTitle[spec.offeredSkillRef] || null;

    let doc = await ExchangeRequest.findOne({
      sender: sender._id,
      receiver: receiver._id,
      requestedSkillTitle: spec.requestedSkillTitle,
      offeredSkillTitle: spec.offeredSkillTitle,
    });

    if (!doc) {
      doc = await ExchangeRequest.create({
        sender: sender._id,
        receiver: receiver._id,
        requestedSkill: reqSkill?._id || null,
        requestedSkillTitle: spec.requestedSkillTitle,
        offeredSkill: offSkill?._id || null,
        offeredSkillTitle: spec.offeredSkillTitle,
        message: spec.message,
        status: spec.status,
        respondedAt: spec.respondedAt || null,
        completedAt: spec.completedAt || null,
      });
      requestsCreated += 1;
    }
    reqByKey[spec.key] = doc;
  }

  // 5. Conversations & Messages for Accepted / Completed requests
  const CONV_SPECS = [
    {
      reqKey: 'aarav_riya_completed',
      messages: [
        { from: 'aarav.demo@skillswap.dev', text: 'Thanks for accepting the swap, Riya! Ready to dive into Figma auto-layout?', agoDays: 13 },
        { from: 'riya.demo@skillswap.dev', text: 'Yes! Let us start with component hierarchy and then swap over to JS async patterns.', agoDays: 13 },
        { from: 'aarav.demo@skillswap.dev', text: 'Awesome session today! Confirmed completion on my end and left a review.', agoDays: 7 },
      ],
    },
    {
      reqKey: 'aditya_priya_accepted',
      messages: [
        { from: 'priya.demo@skillswap.dev', text: 'Hey Aditya! Excited to learn Python scripting from you this week.', agoDays: 4 },
        { from: 'aditya.demo@skillswap.dev', text: 'Same here! I scheduled our first Illustrator & Graphic Design session for tomorrow.', agoDays: 2 },
      ],
    },
    {
      reqKey: 'rahul_neha_completed',
      messages: [
        { from: 'rahul.demo@skillswap.dev', text: 'Neha, your Pandas notebook template was super clean!', agoDays: 6 },
        { from: 'neha.demo@skillswap.dev', text: 'Glad it helped! Looking forward to building the React frontend together next.', agoDays: 4 },
      ],
    },
    {
      reqKey: 'ananya_karan_accepted',
      messages: [
        { from: 'karan.demo@skillswap.dev', text: 'Hey Ananya, I shared a sample DaVinci Resolve timeline for our upcoming call.', agoDays: 2 },
        { from: 'ananya.demo@skillswap.dev', text: 'Got it! I will bring the SEO audit checklist for your portfolio site too.', agoDays: 1 },
      ],
    },
    {
      reqKey: 'arjun_simran_completed',
      messages: [
        { from: 'simran.demo@skillswap.dev', text: 'Great pitch rehearsal Arjun! Your technical flow was super clear.', agoDays: 3 },
        { from: 'arjun.demo@skillswap.dev', text: 'Thank you Simran! Now let us schedule our Prompt Engineering follow-up.', agoDays: 2 },
      ],
    },
    {
      reqKey: 'meera_aditya_accepted',
      messages: [
        { from: 'meera.demo@skillswap.dev', text: 'Hi Aditya! Ready for our Python & Linear Algebra swap?', agoDays: 1 },
      ],
    },
  ];

  const convByReqKey = {};
  let messagesCreated = 0;
  for (const cs of CONV_SPECS) {
    const reqDoc = reqByKey[cs.reqKey];
    if (!reqDoc) continue;

    let conv = await Conversation.findOne({ exchangeRequest: reqDoc._id });
    if (!conv) {
      conv = await Conversation.create({
        participants: [reqDoc.sender, reqDoc.receiver],
        exchangeRequest: reqDoc._id,
        unreadCounts: {
          [reqDoc.sender.toString()]: 0,
          [reqDoc.receiver.toString()]: 0,
        },
      });
    }
    convByReqKey[cs.reqKey] = conv;

    const existingMsgCount = await Message.countDocuments({ conversation: conv._id });
    if (existingMsgCount === 0) {
      let lastMsg = null;
      for (const m of cs.messages) {
        const sender = userByEmail[m.from];
        lastMsg = await Message.create({
          conversation: conv._id,
          sender: sender._id,
          content: m.text,
          readBy: [{ user: sender._id, readAt: daysAgo(m.agoDays) }],
          createdAt: daysAgo(m.agoDays),
        });
        messagesCreated += 1;
      }
      if (lastMsg) {
        conv.lastMessage = {
          text: lastMsg.content.slice(0, 120),
          sender: lastMsg.sender,
          sentAt: lastMsg.createdAt,
        };
        await conv.save();
      }
    }
  }

  // 6. Sessions (Completed + Upcoming Scheduled/Rescheduled, Online & Offline)
  const SESSION_SPECS = [
    {
      key: 'sess_aarav_riya_completed_1',
      reqKey: 'aarav_riya_completed',
      teacherEmail: 'riya.demo@skillswap.dev',
      learnerEmail: 'aarav.demo@skillswap.dev',
      skillTitle: 'Figma Auto-Layout & SaaS Wireframing',
      exchangeType: 'Mutual',
      scheduledDate: daysAgo(9, 19),
      durationMinutes: 60,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-aarav-riya-1',
      notes: 'Covered component variants, spacing grids, and responsive layouts.',
      status: 'Completed',
    },
    {
      key: 'sess_aarav_riya_completed_2',
      reqKey: 'aarav_riya_completed',
      teacherEmail: 'aarav.demo@skillswap.dev',
      learnerEmail: 'riya.demo@skillswap.dev',
      skillTitle: 'JavaScript Async/Await & Fetch APIs',
      exchangeType: 'Mutual',
      scheduledDate: daysAgo(7, 20),
      durationMinutes: 60,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-aarav-riya-2',
      notes: 'Built an interactive mini weather dashboard using ES6 modules.',
      status: 'Completed',
    },
    {
      key: 'sess_rahul_neha_completed',
      reqKey: 'rahul_neha_completed',
      teacherEmail: 'neha.demo@skillswap.dev',
      learnerEmail: 'rahul.demo@skillswap.dev',
      skillTitle: 'Pandas Data Cleaning & Exploratory Analysis',
      exchangeType: 'Mutual',
      scheduledDate: daysAgo(5, 18),
      durationMinutes: 90,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-rahul-neha-1',
      notes: 'Analyzed student placement dataset with Pandas and Matplotlib.',
      status: 'Completed',
    },
    {
      key: 'sess_arjun_simran_completed',
      reqKey: 'arjun_simran_completed',
      teacherEmail: 'simran.demo@skillswap.dev',
      learnerEmail: 'arjun.demo@skillswap.dev',
      skillTitle: 'Capstone Pitch Delivery & Storytelling',
      exchangeType: 'Mutual',
      scheduledDate: daysAgo(3, 19),
      durationMinutes: 45,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-arjun-simran-1',
      notes: 'Refined 5-minute AI architecture presentation and Q&A pacing.',
      status: 'Completed',
    },
    {
      key: 'sess_aditya_priya_upcoming',
      reqKey: 'aditya_priya_accepted',
      teacherEmail: 'priya.demo@skillswap.dev',
      learnerEmail: 'aditya.demo@skillswap.dev',
      skillTitle: 'Brand Identity & Grid Systems Workshop',
      exchangeType: 'Mutual',
      scheduledDate: daysFromNow(2, 18),
      durationMinutes: 60,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-aditya-priya',
      notes: 'Reviewing color palettes and vector logo sketching.',
      status: 'Scheduled',
    },
    {
      key: 'sess_ananya_karan_upcoming',
      reqKey: 'ananya_karan_accepted',
      teacherEmail: 'karan.demo@skillswap.dev',
      learnerEmail: 'ananya.demo@skillswap.dev',
      skillTitle: 'DaVinci Resolve Timeline & Sound Mixing',
      exchangeType: 'Mutual',
      scheduledDate: daysFromNow(4, 17),
      durationMinutes: 60,
      mode: 'Offline',
      meetingDetails: 'CyberHub Co-Working Lounge, Gurugram (Room B2)',
      notes: 'Bring laptop with DaVinci Resolve 19 installed.',
      status: 'Scheduled',
    },
    {
      key: 'sess_rahul_neha_upcoming',
      reqKey: 'rahul_neha_completed',
      teacherEmail: 'rahul.demo@skillswap.dev',
      learnerEmail: 'neha.demo@skillswap.dev',
      skillTitle: 'React Custom Hooks & Chart Integration',
      exchangeType: 'Mutual',
      scheduledDate: daysFromNow(5, 20),
      durationMinutes: 60,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-rahul-neha-2',
      notes: 'Connecting Recharts dashboards to Python ML APIs.',
      status: 'Rescheduled',
    },
    {
      key: 'sess_meera_aditya_upcoming',
      reqKey: 'meera_aditya_accepted',
      teacherEmail: 'aditya.demo@skillswap.dev',
      learnerEmail: 'meera.demo@skillswap.dev',
      skillTitle: 'Python Scripting & Scientific Loops',
      exchangeType: 'Mutual',
      scheduledDate: daysFromNow(7, 18),
      durationMinutes: 60,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-meera-aditya',
      notes: 'Hands-on NumPy arrays and matrix operations.',
      status: 'Scheduled',
    },
    {
      key: 'sess_arjun_simran_upcoming',
      reqKey: 'arjun_simran_completed',
      teacherEmail: 'arjun.demo@skillswap.dev',
      learnerEmail: 'simran.demo@skillswap.dev',
      skillTitle: 'Prompt Engineering for Content Workflows',
      exchangeType: 'Credit',
      scheduledDate: daysFromNow(9, 19),
      durationMinutes: 45,
      mode: 'Online',
      meetingDetails: 'https://meet.jit.si/skillswap-demo-arjun-simran-2',
      notes: 'Structured prompting rubrics and evaluation.',
      status: 'Scheduled',
    },
  ];

  const sessionByKey = {};
  let sessionsCreated = 0;
  for (const sp of SESSION_SPECS) {
    const reqDoc = reqByKey[sp.reqKey];
    const conv = convByReqKey[sp.reqKey];
    const teacher = userByEmail[sp.teacherEmail];
    const learner = userByEmail[sp.learnerEmail];
    if (!reqDoc || !teacher || !learner) continue;

    let sess = await Session.findOne({
      exchangeRequest: reqDoc._id,
      teacher: teacher._id,
      learner: learner._id,
      skillTitle: sp.skillTitle,
    });

    if (!sess) {
      const isCompleted = sp.status === 'Completed';
      sess = await Session.create({
        exchangeRequest: reqDoc._id,
        conversation: conv?._id || null,
        teacher: teacher._id,
        learner: learner._id,
        scheduledBy: learner._id,
        skillTitle: sp.skillTitle,
        exchangeType: sp.exchangeType,
        scheduledDate: sp.scheduledDate,
        durationMinutes: sp.durationMinutes,
        mode: sp.mode,
        meetingDetails: sp.meetingDetails,
        notes: sp.notes,
        status: sp.status,
        completionConfirmations: isCompleted
          ? {
              teacherConfirmed: true,
              learnerConfirmed: true,
              teacherConfirmedAt: sp.scheduledDate,
              learnerConfirmedAt: sp.scheduledDate,
            }
          : {
              teacherConfirmed: false,
              learnerConfirmed: false,
            },
        creditsAwarded: false,
      });
      sessionsCreated += 1;
    }

    // Award credits idempotently using existing creditService for completed sessions
    if (sess.status === 'Completed' && !sess.creditsAwarded) {
      await awardSessionCredits(sess);
    }

    sessionByKey[sp.key] = sess;
  }

  // 7. Reviews & Ratings (using existing recalculateUserRating logic)
  const REVIEW_SPECS = [
    {
      sessionKey: 'sess_aarav_riya_completed_1',
      reviewerEmail: 'aarav.demo@skillswap.dev',
      revieweeEmail: 'riya.demo@skillswap.dev',
      rating: 5,
      comment: 'Riya broke down Figma auto-layout and component variants so clearly. Best design mentor!',
    },
    {
      sessionKey: 'sess_aarav_riya_completed_2',
      reviewerEmail: 'riya.demo@skillswap.dev',
      revieweeEmail: 'aarav.demo@skillswap.dev',
      rating: 5,
      comment: 'Aarav made async JavaScript and Fetch APIs effortless to grasp with live debugging.',
    },
    {
      sessionKey: 'sess_rahul_neha_completed',
      reviewerEmail: 'rahul.demo@skillswap.dev',
      revieweeEmail: 'neha.demo@skillswap.dev',
      rating: 5,
      comment: 'Neha shared practical Pandas data-cleaning patterns I immediately applied to real CSVs.',
    },
    {
      sessionKey: 'sess_arjun_simran_completed',
      reviewerEmail: 'arjun.demo@skillswap.dev',
      revieweeEmail: 'simran.demo@skillswap.dev',
      rating: 4,
      comment: 'Simran gave actionable structure feedback that made my technical presentation much sharper.',
    },
  ];

  let reviewsCreated = 0;
  const affectedReviewees = new Set();
  for (const rv of REVIEW_SPECS) {
    const sess = sessionByKey[rv.sessionKey];
    const reviewer = userByEmail[rv.reviewerEmail];
    const reviewee = userByEmail[rv.revieweeEmail];
    if (!sess || !reviewer || !reviewee) continue;

    const exists = await Review.findOne({ session: sess._id, reviewer: reviewer._id });
    if (!exists) {
      await Review.create({
        session: sess._id,
        reviewer: reviewer._id,
        reviewee: reviewee._id,
        rating: rv.rating,
        comment: rv.comment,
      });
      reviewsCreated += 1;
    }
    affectedReviewees.add(reviewee._id.toString());
  }

  for (const userId of affectedReviewees) {
    await recalculateUserRating(userId);
  }

  // Reconcile completedSessionsCount and skillCredits strictly from DB records
  for (const userDoc of Object.values(userByEmail)) {
    const [completedCount, txList] = await Promise.all([
      Session.countDocuments({
        $or: [{ teacher: userDoc._id }, { learner: userDoc._id }],
        status: 'Completed',
      }),
      CreditTransaction.find({ user: userDoc._id }).sort({ createdAt: 1 }),
    ]);

    const computedBalance = txList.reduce((sum, tx) => sum + tx.amount, 0);
    await User.findByIdAndUpdate(userDoc._id, {
      completedSessionsCount: completedCount,
      skillCredits: computedBalance,
    });
  }

  // 8. Notifications (idempotent via metadata.seedKey)
  const NOTIFICATION_SPECS = [
    {
      seedKey: 'notif_aarav_accepted',
      recipientEmail: 'aarav.demo@skillswap.dev',
      senderEmail: 'riya.demo@skillswap.dev',
      type: 'REQUEST_ACCEPTED',
      title: 'Exchange Request Accepted',
      message: 'Riya Verma accepted your exchange request for UI/UX Design!',
      link: '/requests/outgoing',
    },
    {
      seedKey: 'notif_aarav_credit',
      recipientEmail: 'aarav.demo@skillswap.dev',
      senderEmail: 'riya.demo@skillswap.dev',
      type: 'CREDIT_EARNED',
      title: 'Skill Credits Earned (+2)',
      message: 'Session "JavaScript Async/Await & Fetch APIs" completed. +2 credits added to your ledger.',
      link: '/credits',
    },
    {
      seedKey: 'notif_aarav_pending_req',
      recipientEmail: 'aarav.demo@skillswap.dev',
      senderEmail: 'dev.demo@skillswap.dev',
      type: 'REQUEST_RECEIVED',
      title: 'New Exchange Request',
      message: 'Dev Khanna wants to learn JavaScript and offered Acoustic Guitar.',
      link: '/requests/incoming',
    },
    {
      seedKey: 'notif_riya_incoming_1',
      recipientEmail: 'riya.demo@skillswap.dev',
      senderEmail: 'ishita.demo@skillswap.dev',
      type: 'REQUEST_RECEIVED',
      title: 'New Exchange Request',
      message: 'Ishita Roy wants to learn Figma and offered App Development.',
      link: '/requests/incoming',
    },
    {
      seedKey: 'notif_riya_review',
      recipientEmail: 'riya.demo@skillswap.dev',
      senderEmail: 'aarav.demo@skillswap.dev',
      type: 'REVIEW_RECEIVED',
      title: 'New 5-Star Review Received',
      message: 'Aarav Sharma rated your Figma Auto-Layout session 5/5.',
      link: '/reviews',
    },
    {
      seedKey: 'notif_aditya_session',
      recipientEmail: 'aditya.demo@skillswap.dev',
      senderEmail: 'priya.demo@skillswap.dev',
      type: 'SESSION_BOOKED',
      title: 'Session Scheduled',
      message: 'Upcoming session "Brand Identity & Grid Systems Workshop" booked with Priya Mehta.',
      link: '/sessions',
    },
    {
      seedKey: 'notif_karan_reminder',
      recipientEmail: 'karan.demo@skillswap.dev',
      senderEmail: 'ananya.demo@skillswap.dev',
      type: 'SESSION_COMPLETION_REQUESTED',
      title: 'Upcoming Session Reminder',
      message: 'Reminder: "DaVinci Resolve Timeline & Sound Mixing" with Ananya Kapoor is coming up soon.',
      link: '/sessions/calendar',
    },
    {
      seedKey: 'notif_neha_credit',
      recipientEmail: 'neha.demo@skillswap.dev',
      senderEmail: 'rahul.demo@skillswap.dev',
      type: 'CREDIT_EARNED',
      title: 'Skill Credits Earned (+2)',
      message: 'Session "Pandas Data Cleaning & Exploratory Analysis" completed. +2 credits awarded!',
      link: '/credits',
    },
  ];

  let notificationsCreated = 0;
  for (const n of NOTIFICATION_SPECS) {
    const recipient = userByEmail[n.recipientEmail];
    const sender = userByEmail[n.senderEmail];
    if (!recipient) continue;

    const exists = await Notification.findOne({
      recipient: recipient._id,
      'metadata.seedKey': n.seedKey,
    });
    if (!exists) {
      await Notification.create({
        recipient: recipient._id,
        sender: sender?._id || null,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link,
        metadata: { seedKey: n.seedKey },
      });
      notificationsCreated += 1;
    }
  }

  // 9. Sample Moderation Report for Demo Admin Console
  const existingReport = await Report.findOne({
    reporter: userByEmail['dev.demo@skillswap.dev']._id,
    description: 'Demo moderation sample: please verify external portfolio link formatting.',
  });
  if (!existingReport) {
    await Report.create({
      reporter: userByEmail['dev.demo@skillswap.dev']._id,
      targetType: 'Skill',
      targetSkill: skillByTitle['Go-To-Market Playbook for Student Startups']?._id || null,
      targetUser: userByEmail['ananya.demo@skillswap.dev']._id,
      reason: 'Other',
      description: 'Demo moderation sample: please verify external portfolio link formatting.',
      status: 'Open',
    });
  }

  const summary = {
    database: connectedDbName,
    createdThisRun: {
      users: usersCreated,
      skills: skillsCreated,
      exchangeRequests: requestsCreated,
      messages: messagesCreated,
      sessions: sessionsCreated,
      reviews: reviewsCreated,
      notifications: notificationsCreated,
    },
    totalsInDemoDb: {
      categories: await SkillCategory.countDocuments(),
      users: await User.countDocuments(),
      skills: await Skill.countDocuments(),
      exchangeRequests: await ExchangeRequest.countDocuments(),
      conversations: await Conversation.countDocuments(),
      messages: await Message.countDocuments(),
      sessions: await Session.countDocuments(),
      reviews: await Review.countDocuments(),
      creditTransactions: await CreditTransaction.countDocuments(),
      notifications: await Notification.countDocuments(),
    },
  };

  await mongoose.disconnect();
  return summary;
};

if (require.main === module) {
  seedDemoData()
    .then((summary) => {
      console.log('SkillSwap demo seed completed safely:');
      console.log(JSON.stringify(summary, null, 2));
      process.exit(0);
    })
    .catch((err) => {
      console.error('Demo seed aborted:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDemoData, DEMO_DB_NAME, DEMO_PASSWORD };
