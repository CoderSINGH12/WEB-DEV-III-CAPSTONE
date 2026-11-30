/**
 * seedDemoUsers.js
 * ─────────────────────────────────────────────────────────────────
 * Seeds 14 demo user accounts into WHATEVER database MONGO_URI
 * currently points to (usually the main `skillswap` DB).
 *
 * Safe to run multiple times — uses upsert-by-email (idempotent).
 * Never deletes existing user data.
 *
 * Usage:
 *   node server/scripts/seedDemoUsers.js
 * or via npm:
 *   npm run seed:demo:users --prefix server
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const env = require('../config/env');

const DEMO_PASSWORD = 'DemoUser@2026';

// ── Minimal inline user schema (avoids full model boot cycle) ───
const userSchema = new mongoose.Schema(
  {
    fullName:        { type: String, required: true, trim: true },
    username:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:        { type: String, required: true, select: false },
    role:            { type: String, enum: ['user', 'admin'], default: 'user' },
    status:          { type: String, enum: ['active', 'suspended', 'pending'], default: 'active' },
    bio:             { type: String, default: '' },
    location:        { type: String, default: '' },
    education:       { type: String, default: '' },
    experienceLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
    preferredMode:   { type: String, enum: ['Online', 'In-Person', 'Both'], default: 'Online' },
    skillsToTeach:   [{ name: String, level: String, _id: false }],
    skillsToLearn:   [{ name: String, level: String, _id: false }],
    availability: {
      days:      [String],
      timeSlots: [String],
      timezone:  { type: String, default: 'Asia/Kolkata' },
    },
    skillCredits:  { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    totalReviews:  { type: Number, default: 0 },
    githubUrl:     { type: String, default: '' },
    portfolioUrl:  { type: String, default: '' },
    isDemo:        { type: Boolean, default: false },
  },
  { timestamps: true }
);

const DEMO_USERS = [
  {
    fullName: 'Aarav Sharma',
    username: 'aarav_sharma',
    email: 'aarav.demo@skillswap.dev',
    role: 'user',
    bio: 'Final-year B.Tech Computer Science student specialising in JavaScript, Node.js, and REST APIs. Excited to learn UI/UX Design and Figma prototyping.',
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
    availability: { days: ['Tuesday', 'Thursday', 'Saturday', 'Sunday'], timeSlots: ['Evening', 'Night'], timezone: 'Asia/Kolkata' },
    skillCredits: 50,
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
    availability: { days: ['Tuesday', 'Saturday', 'Sunday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 75,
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
    availability: { days: ['Monday', 'Wednesday', 'Saturday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 60,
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
    availability: { days: ['Monday', 'Wednesday', 'Saturday', 'Sunday'], timeSlots: ['Afternoon', 'Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 45,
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
    availability: { days: ['Wednesday', 'Friday', 'Sunday'], timeSlots: ['Evening', 'Night'], timezone: 'Asia/Kolkata' },
    skillCredits: 55,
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
    availability: { days: ['Wednesday', 'Friday', 'Saturday', 'Sunday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 80,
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
    availability: { days: ['Thursday', 'Saturday', 'Sunday'], timeSlots: ['Afternoon', 'Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 40,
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
    availability: { days: ['Thursday', 'Saturday', 'Sunday'], timeSlots: ['Afternoon', 'Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 35,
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
    availability: { days: ['Monday', 'Friday', 'Sunday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 90,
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
    availability: { days: ['Monday', 'Friday', 'Saturday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 65,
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
    availability: { days: ['Tuesday', 'Saturday', 'Sunday'], timeSlots: ['Evening', 'Night'], timezone: 'Asia/Kolkata' },
    skillCredits: 70,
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
    availability: { days: ['Friday', 'Saturday', 'Sunday'], timeSlots: ['Morning', 'Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 30,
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
    availability: { days: ['Monday', 'Thursday', 'Saturday'], timeSlots: ['Morning', 'Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 55,
  },
  {
    fullName: 'SkillSwap Demo Admin',
    username: 'admin_demo',
    email: 'admin.demo@skillswap.dev',
    role: 'admin',
    bio: 'Platform administrator moderating the SkillSwap demo marketplace, analytics, user reports, and community health.',
    location: 'Bengaluru, India',
    education: 'M.S. Software Systems',
    experienceLevel: 'Expert',
    preferredMode: 'Online',
    skillsToTeach: [{ name: 'System Architecture', level: 'Expert' }],
    skillsToLearn: [{ name: 'Technical Writing', level: 'Intermediate' }],
    availability: { days: ['Monday', 'Wednesday', 'Friday'], timeSlots: ['Evening'], timezone: 'Asia/Kolkata' },
    skillCredits: 100,
  },
];

async function main() {
  console.log('\n🎭  SkillSwap — Demo User Seeder');
  console.log('────────────────────────────────');

  // Connect to whichever DB MONGO_URI points to
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 15000 });
  const dbName = mongoose.connection.db.databaseName;
  console.log(`✅  Connected to database: ${dbName}\n`);

  // Register model (avoid OverwriteModelError on re-runs)
  const User = mongoose.models.User || mongoose.model('User', userSchema);

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);
  let created = 0;
  let skipped = 0;

  for (const userData of DEMO_USERS) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      // Update password hash in case it was set wrong previously
      await User.updateOne(
        { email: userData.email },
        { $set: { password: hashedPassword, status: 'active', isDemo: true } }
      );
      console.log(`  ↻  Updated  ${userData.email}`);
      skipped++;
    } else {
      await User.create({
        ...userData,
        password: hashedPassword,
        status: 'active',
        isDemo: true,
      });
      console.log(`  ✚  Created  ${userData.email}`);
      created++;
    }
  }

  console.log(`\n────────────────────────────────`);
  console.log(`✅  Done!  Created: ${created}  |  Updated: ${skipped}`);
  console.log(`🔑  Password for all demo accounts: DemoUser@2026`);
  console.log(`📦  Database: ${dbName}\n`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('\n❌  Seeder failed:', err.message);
  process.exit(1);
});
