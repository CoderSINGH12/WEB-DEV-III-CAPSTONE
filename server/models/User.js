const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skillEntrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [30, 'Username cannot exceed 30 characters'],
      match: [/^[a-z0-9_.-]+$/, 'Username can only contain letters, numbers, dots, underscores, or hyphens'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    avatar: {
      url: {
        type: String,
        default: '',
      },
      publicId: {
        type: String,
        default: '',
      },
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    education: {
      type: String,
      trim: true,
      maxlength: 150,
      default: '',
    },
    skillsToTeach: {
      type: [skillEntrySchema],
      default: [],
    },
    skillsToLearn: {
      type: [skillEntrySchema],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    availability: {
      days: {
        type: [String],
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        default: ['Saturday', 'Sunday'],
      },
      timeSlots: {
        type: [String],
        enum: ['Morning', 'Afternoon', 'Evening', 'Night'],
        default: ['Evening'],
      },
      timezone: {
        type: String,
        default: 'UTC',
      },
    },
    preferredMode: {
      type: String,
      enum: ['Online', 'Offline', 'Both'],
      default: 'Online',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    ratingAverage: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedSessionsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    skillCredits: {
      type: Number,
      default: 5,
      min: 0,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        delete ret.password;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

userSchema.index({ role: 1, status: 1 });
userSchema.index({ 'skillsToTeach.name': 1 });
userSchema.index({ 'skillsToLearn.name': 1 });
userSchema.index({ createdAt: -1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.computeProfileCompletion = function computeProfileCompletion() {
  const checks = [
    Boolean(this.fullName),
    Boolean(this.bio && this.bio.trim().length >= 10),
    Boolean(this.location),
    Boolean(this.education),
    Boolean(this.skillsToTeach && this.skillsToTeach.length > 0),
    Boolean(this.skillsToLearn && this.skillsToLearn.length > 0),
    Boolean(this.availability?.days?.length > 0),
    Boolean(this.portfolioUrl || this.githubUrl || this.avatar?.url),
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  return score;
};

module.exports = mongoose.model('User', userSchema);
