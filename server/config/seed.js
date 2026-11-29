const connectDB = require('../config/db');
const {
  User,
  SkillCategory,
  Skill,
  ExchangeRequest,
  Conversation,
  Message,
  Session,
  CreditTransaction,
  Review,
  Notification,
  Report,
} = require('../models');
const { CATEGORIES } = require('../utils/seedData');

const seedCategories = async () => {
  for (const cat of CATEGORIES) {
    await SkillCategory.updateOne(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }
  return SkillCategory.find().lean();
};

const seedDatabase = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      SkillCategory.deleteMany({}),
      Skill.deleteMany({}),
      ExchangeRequest.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({}),
      Session.deleteMany({}),
      CreditTransaction.deleteMany({}),
      Review.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
    ]);
  }

  const categories = await seedCategories();
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c]));

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !reset) {
    return { skipped: true, message: 'Database already contains users; categories ensured.' };
  }

  const demoPassword = 'Password123!';

  const usersInput = [
    {
      fullName: 'Platform Administrator',
      username: 'admin',
      email: 'admin@skillswap.dev',
      password: demoPassword,
      role: 'admin',
      bio: 'SkillSwap platform moderator and operations administrator.',
      location: 'San Francisco, CA',
      education: 'M.S. Computer Science',
      experienceLevel: 'Expert',
      preferredMode: 'Online',
      skillsToTeach: [{ name: 'System Design', level: 'Expert' }],
      skillsToLearn: [{ name: 'Technical Writing', level: 'Intermediate' }],
      availability: { days: ['Monday', 'Wednesday', 'Friday'], timeSlots: ['Evening'], timezone: 'UTC' },
      skillCredits: 50,
    },
    {
      fullName: 'Aarav Sharma',
      username: 'aarav_js',
      email: 'aarav@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'CS undergraduate passionate about JavaScript, React, and backend APIs. Looking to sharpen UI/UX and Figma prototyping skills.',
      location: 'Bengaluru, India',
      education: 'B.Tech Computer Science',
      experienceLevel: 'Advanced',
      preferredMode: 'Online',
      githubUrl: 'https://github.com/aarav-demo',
      portfolioUrl: 'https://aarav.dev',
      skillsToTeach: [
        { name: 'JavaScript', level: 'Advanced' },
        { name: 'React.js', level: 'Advanced' },
        { name: 'Node.js', level: 'Intermediate' },
      ],
      skillsToLearn: [
        { name: 'UI/UX Design', level: 'Beginner' },
        { name: 'Figma', level: 'Beginner' },
      ],
      availability: { days: ['Tuesday', 'Thursday', 'Saturday', 'Sunday'], timeSlots: ['Evening', 'Night'], timezone: 'Asia/Kolkata' },
      ratingAverage: 4.9,
      ratingCount: 2,
      completedSessionsCount: 3,
      skillCredits: 9,
    },
    {
      fullName: 'Maya Chen',
      username: 'maya_ux',
      email: 'maya@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'Product designer crafting clean SaaS interfaces in Figma. Eager to learn JavaScript and React so I can prototype interactive components.',
      location: 'Toronto, Canada',
      education: 'B.Des Interaction Design',
      experienceLevel: 'Advanced',
      preferredMode: 'Online',
      portfolioUrl: 'https://mayachen.design',
      skillsToTeach: [
        { name: 'UI/UX Design', level: 'Expert' },
        { name: 'Figma', level: 'Expert' },
        { name: 'Design Systems', level: 'Advanced' },
      ],
      skillsToLearn: [
        { name: 'JavaScript', level: 'Beginner' },
        { name: 'React.js', level: 'Beginner' },
      ],
      availability: { days: ['Tuesday', 'Saturday', 'Sunday'], timeSlots: ['Evening'], timezone: 'America/Toronto' },
      ratingAverage: 5.0,
      ratingCount: 1,
      completedSessionsCount: 2,
      skillCredits: 8,
    },
    {
      fullName: 'Lucas Rivera',
      username: 'lucas_data',
      email: 'lucas@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'Data analytics graduate teaching Python, Pandas, and SQL while learning conversational Spanish and public speaking.',
      location: 'Austin, TX',
      education: 'B.S. Data Science',
      experienceLevel: 'Advanced',
      preferredMode: 'Both',
      githubUrl: 'https://github.com/lucas-data',
      skillsToTeach: [
        { name: 'Python', level: 'Expert' },
        { name: 'Data Science', level: 'Advanced' },
        { name: 'SQL', level: 'Advanced' },
      ],
      skillsToLearn: [
        { name: 'Public Speaking', level: 'Intermediate' },
        { name: 'Spanish', level: 'Beginner' },
      ],
      availability: { days: ['Monday', 'Wednesday', 'Saturday'], timeSlots: ['Afternoon', 'Evening'], timezone: 'America/Chicago' },
      ratingAverage: 4.7,
      ratingCount: 1,
      completedSessionsCount: 2,
      skillCredits: 7,
    },
    {
      fullName: 'Sofia Martinez',
      username: 'sofia_comm',
      email: 'sofia@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'Bilingual communications coach and video creator helping tech folks present with confidence.',
      location: 'Madrid, Spain',
      education: 'M.A. Media & Communications',
      experienceLevel: 'Expert',
      preferredMode: 'Online',
      skillsToTeach: [
        { name: 'Public Speaking', level: 'Expert' },
        { name: 'Spanish', level: 'Expert' },
        { name: 'Video Editing', level: 'Advanced' },
      ],
      skillsToLearn: [
        { name: 'Python', level: 'Beginner' },
        { name: 'SEO & Growth Marketing', level: 'Intermediate' },
      ],
      availability: { days: ['Monday', 'Wednesday', 'Sunday'], timeSlots: ['Afternoon', 'Evening'], timezone: 'Europe/Madrid' },
      ratingAverage: 4.8,
      ratingCount: 1,
      completedSessionsCount: 1,
      skillCredits: 6,
    },
    {
      fullName: 'Liam OConnor',
      username: 'liam_photo',
      email: 'liam@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'Freelance photographer and acoustic guitarist looking to build a personal portfolio site and explore AI workflows.',
      location: 'Dublin, Ireland',
      education: 'B.A. Visual Arts',
      experienceLevel: 'Intermediate',
      preferredMode: 'Both',
      skillsToTeach: [
        { name: 'Photography', level: 'Advanced' },
        { name: 'Acoustic Guitar', level: 'Intermediate' },
      ],
      skillsToLearn: [
        { name: 'Web Development', level: 'Beginner' },
        { name: 'Prompt Engineering', level: 'Beginner' },
      ],
      availability: { days: ['Friday', 'Saturday', 'Sunday'], timeSlots: ['Morning', 'Afternoon'], timezone: 'Europe/Dublin' },
      ratingAverage: 4.6,
      ratingCount: 1,
      completedSessionsCount: 1,
      skillCredits: 5,
    },
    {
      fullName: 'Nadia Patel',
      username: 'nadia_ai',
      email: 'nadia@skillswap.dev',
      password: demoPassword,
      role: 'user',
      bio: 'ML engineer building practical LLM tools. Love teaching machine learning foundations and learning photography.',
      location: 'London, UK',
      education: 'M.Sc. Artificial Intelligence',
      experienceLevel: 'Expert',
      preferredMode: 'Online',
      githubUrl: 'https://github.com/nadia-ai',
      skillsToTeach: [
        { name: 'Prompt Engineering', level: 'Expert' },
        { name: 'Machine Learning', level: 'Advanced' },
      ],
      skillsToLearn: [
        { name: 'Photography', level: 'Beginner' },
        { name: 'Graphic Design', level: 'Beginner' },
      ],
      availability: { days: ['Tuesday', 'Thursday', 'Sunday'], timeSlots: ['Evening'], timezone: 'Europe/London' },
      ratingAverage: 4.9,
      ratingCount: 1,
      completedSessionsCount: 1,
      skillCredits: 7,
    },
  ];

  const createdUsers = [];
  for (const u of usersInput) {
    const doc = new User(u);
    await doc.save();
    createdUsers.push(doc);
  }

  const [admin, aarav, maya, lucas, sofia, liam, nadia] = createdUsers;

  // Welcome credit transactions
  for (const u of createdUsers) {
    await CreditTransaction.create({
      user: u._id,
      type: 'WELCOME_BONUS',
      amount: 5,
      balanceAfter: 5,
      description: 'Welcome starter credits upon joining SkillSwap',
    });
  }

  const skillsData = [
    {
      title: 'Modern JavaScript & Async Patterns',
      category: catMap['Programming']._id,
      categoryName: 'Programming',
      description: 'Master ES6+, closures, promises, async/await, and clean DOM/API patterns through live pair coding.',
      experienceLevel: 'Advanced',
      teachingMode: 'Online',
      availability: 'Tue/Thu/Sat Evenings',
      owner: aarav._id,
      desiredExchangeSkills: ['UI/UX Design', 'Figma'],
      tags: ['javascript', 'es6', 'async', 'frontend'],
      viewsCount: 42,
    },
    {
      title: 'Full-Stack React & Node.js Architecture',
      category: catMap['Web Development']._id,
      categoryName: 'Web Development',
      description: 'Build production-ready MERN applications with REST APIs, JWT auth, and state management.',
      experienceLevel: 'Advanced',
      teachingMode: 'Online',
      availability: 'Weekends',
      owner: aarav._id,
      desiredExchangeSkills: ['UI/UX Design', 'Design Systems'],
      tags: ['react', 'nodejs', 'express', 'mern'],
      viewsCount: 65,
    },
    {
      title: 'UI/UX Design & Figma Prototyping',
      category: catMap['UI/UX Design']._id,
      categoryName: 'UI/UX Design',
      description: 'Learn user flows, auto-layout, component libraries, and interactive Figma prototypes for SaaS products.',
      experienceLevel: 'Expert',
      teachingMode: 'Online',
      availability: 'Tue/Sat/Sun Evenings',
      owner: maya._id,
      desiredExchangeSkills: ['JavaScript', 'React.js'],
      tags: ['figma', 'ui', 'ux', 'prototyping'],
      viewsCount: 78,
    },
    {
      title: 'Python for Data Science & SQL Analytics',
      category: catMap['Data Science']._id,
      categoryName: 'Data Science',
      description: 'Hands-on exploratory data analysis using Pandas, Matplotlib, and complex SQL aggregations.',
      experienceLevel: 'Advanced',
      teachingMode: 'Both',
      availability: 'Mon/Wed/Sat Afternoons',
      owner: lucas._id,
      desiredExchangeSkills: ['Public Speaking', 'Spanish'],
      tags: ['python', 'pandas', 'sql', 'analytics'],
      viewsCount: 51,
    },
    {
      title: 'Confident Public Speaking & Pitch Delivery',
      category: catMap['Communication']._id,
      categoryName: 'Communication',
      description: 'Structure compelling technical demos, reduce stage anxiety, and deliver clear capstone presentations.',
      experienceLevel: 'Expert',
      teachingMode: 'Online',
      availability: 'Mon/Wed/Sun',
      owner: sofia._id,
      desiredExchangeSkills: ['Python', 'Marketing'],
      tags: ['speaking', 'pitch', 'presentation', 'storytelling'],
      viewsCount: 39,
    },
    {
      title: 'Conversational Spanish & Pronunciation',
      category: catMap['Languages']._id,
      categoryName: 'Languages',
      description: 'Practical everyday Spanish speaking drills, grammar clarity, and cultural expressions.',
      experienceLevel: 'Expert',
      teachingMode: 'Online',
      availability: 'Mon/Wed Evenings',
      owner: sofia._id,
      desiredExchangeSkills: ['Python', 'Data Science'],
      tags: ['spanish', 'languages', 'conversation'],
      viewsCount: 34,
    },
    {
      title: 'Portrait & Street Photography Essentials',
      category: catMap['Photography']._id,
      categoryName: 'Photography',
      description: 'Understand exposure triangle, natural lighting, framing, and Lightroom color workflows.',
      experienceLevel: 'Advanced',
      teachingMode: 'Both',
      availability: 'Fri/Sat/Sun Mornings',
      owner: liam._id,
      desiredExchangeSkills: ['Web Development', 'Prompt Engineering'],
      tags: ['photography', 'lightroom', 'composition'],
      viewsCount: 28,
    },
    {
      title: 'Applied Prompt Engineering & LLM Workflows',
      category: catMap['Artificial Intelligence']._id,
      categoryName: 'Artificial Intelligence',
      description: 'Design reliable structured prompts, RAG pipelines, and evaluation rubrics for AI apps.',
      experienceLevel: 'Expert',
      teachingMode: 'Online',
      availability: 'Tue/Thu/Sun Evenings',
      owner: nadia._id,
      desiredExchangeSkills: ['Photography', 'Graphic Design'],
      tags: ['ai', 'llm', 'prompt-engineering', 'ml'],
      viewsCount: 84,
    },
    {
      title: 'Acoustic Guitar Fingerpicking & Chords',
      category: catMap['Music']._id,
      categoryName: 'Music',
      description: 'Build rhythm, chord transitions, and fingerstyle technique for beginner and intermediate players.',
      experienceLevel: 'Intermediate',
      teachingMode: 'Online',
      availability: 'Weekends',
      owner: liam._id,
      desiredExchangeSkills: ['Web Development'],
      tags: ['guitar', 'music', 'chords'],
      viewsCount: 22,
    },
  ];

  const createdSkills = await Skill.insertMany(skillsData);

  // Accepted Mutual Exchange between Aarav (JS) and Maya (UI/UX)
  const acceptedReq = await ExchangeRequest.create({
    sender: aarav._id,
    receiver: maya._id,
    requestedSkill: createdSkills[2]._id,
    requestedSkillTitle: 'UI/UX Design',
    offeredSkill: createdSkills[0]._id,
    offeredSkillTitle: 'JavaScript',
    message: 'Hi Maya! I saw you want to learn JavaScript. I would love to trade 1-on-1 JS lessons for UI/UX & Figma feedback.',
    status: 'Accepted',
    respondedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  });

  // Pending request from Lucas to Sofia
  await ExchangeRequest.create({
    sender: lucas._id,
    receiver: sofia._id,
    requestedSkill: createdSkills[4]._id,
    requestedSkillTitle: 'Public Speaking',
    offeredSkill: createdSkills[3]._id,
    offeredSkillTitle: 'Python',
    message: 'Hey Sofia! Happy to walk you through Python fundamentals in exchange for presentation coaching.',
    status: 'Pending',
  });

  // Completed request between Aarav and Lucas
  const completedReq = await ExchangeRequest.create({
    sender: lucas._id,
    receiver: aarav._id,
    requestedSkill: createdSkills[1]._id,
    requestedSkillTitle: 'React.js',
    offeredSkill: createdSkills[3]._id,
    offeredSkillTitle: 'SQL',
    message: 'Let us swap React hooks help for SQL aggregation pipelines!',
    status: 'Completed',
    respondedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  });

  // Conversation for Aarav & Maya
  const convAaravMaya = await Conversation.create({
    participants: [aarav._id, maya._id],
    exchangeRequest: acceptedReq._id,
    lastMessage: {
      text: 'Awesome! Looking forward to our Figma & JavaScript session.',
      sender: maya._id,
      sentAt: new Date(Date.now() - 60 * 60 * 1000),
    },
    unreadCounts: {
      [aarav._id.toString()]: 1,
      [maya._id.toString()]: 0,
    },
  });

  await Message.insertMany([
    {
      conversation: convAaravMaya._id,
      sender: aarav._id,
      content: 'Thanks for accepting the swap, Maya! When works best for our first session?',
      readBy: [{ user: aarav._id }, { user: maya._id }],
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      conversation: convAaravMaya._id,
      sender: maya._id,
      content: 'Awesome! Looking forward to our Figma & JavaScript session.',
      readBy: [{ user: maya._id }],
      createdAt: new Date(Date.now() - 60 * 60 * 1000),
    },
  ]);

  // Upcoming session between Aarav & Maya
  await Session.create({
    exchangeRequest: acceptedReq._id,
    conversation: convAaravMaya._id,
    teacher: maya._id,
    learner: aarav._id,
    scheduledBy: aarav._id,
    skillTitle: 'UI/UX Design & Figma Components',
    exchangeType: 'Mutual',
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    durationMinutes: 60,
    mode: 'Online',
    meetingDetails: 'https://meet.jit.si/skillswap-aarav-maya-ux',
    notes: 'Reviewing SaaS dashboard hierarchy and Figma variants.',
    status: 'Scheduled',
  });

  // Completed session between Aarav & Lucas with ledger + review
  const completedSession = await Session.create({
    exchangeRequest: completedReq._id,
    teacher: aarav._id,
    learner: lucas._id,
    scheduledBy: lucas._id,
    skillTitle: 'React Hooks & State Architecture',
    exchangeType: 'Mutual',
    scheduledDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    durationMinutes: 60,
    mode: 'Online',
    meetingDetails: 'https://meet.jit.si/skillswap-aarav-lucas-react',
    status: 'Completed',
    completionConfirmations: {
      teacherConfirmed: true,
      learnerConfirmed: true,
      teacherConfirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      learnerConfirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    creditsAwarded: true,
  });

  await CreditTransaction.create({
    user: aarav._id,
    type: 'SESSION_TAUGHT',
    amount: 4,
    balanceAfter: 9,
    description: 'Completed teaching session: React Hooks & State Architecture',
    relatedSession: completedSession._id,
    createdBy: aarav._id,
  });

  await Review.create({
    session: completedSession._id,
    reviewer: lucas._id,
    reviewee: aarav._id,
    rating: 5,
    comment: 'Aarav explained React custom hooks and context patterns with crystal-clear live examples!',
  });

  await Notification.insertMany([
    {
      recipient: aarav._id,
      sender: maya._id,
      type: 'REQUEST_ACCEPTED',
      title: 'Exchange Request Accepted',
      message: 'Maya Chen accepted your skill exchange request for UI/UX Design.',
      link: `/exchanges/${acceptedReq._id}`,
    },
    {
      recipient: sofia._id,
      sender: lucas._id,
      type: 'REQUEST_RECEIVED',
      title: 'New Exchange Request',
      message: 'Lucas Rivera wants to learn Public Speaking and offered Python.',
      link: '/requests/incoming',
    },
  ]);

  await Report.create({
    reporter: liam._id,
    targetType: 'Skill',
    targetSkill: createdSkills[8]._id,
    targetUser: liam._id,
    reason: 'Other',
    description: 'Sample moderation report for admin review workflow testing.',
    status: 'Open',
  });

  return {
    skipped: false,
    message: 'Seeded categories, users, skills, requests, sessions, conversations, credits, reviews, and reports.',
    counts: {
      categories: categories.length,
      users: createdUsers.length,
      skills: createdSkills.length,
    },
    demoAdmin: admin.email,
  };
};

if (require.main === module) {
  const shouldReset = process.argv.includes('--reset');
  connectDB()
    .then(() => seedDatabase({ reset: shouldReset }))
    .then((result) => {
      console.log('Seed result:', result);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase, seedCategories };
