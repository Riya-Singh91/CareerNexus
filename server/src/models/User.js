import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const skillProgressSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true, trim: true },
    level: { type: Number, min: 0, max: 100, default: 25 },
  },
  { _id: false },
);

const prepProgressSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    done: { type: Boolean, default: false },
    confidence: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    headline: { type: String, default: '', maxlength: 120 },
    phone: { type: String, default: '', maxlength: 30 },
    location: { type: String, default: '', maxlength: 80 },
    bio: { type: String, default: '', maxlength: 500 },
    links: {
      linkedin: { type: String, default: '', maxlength: 200 },
      github: { type: String, default: '', maxlength: 200 },
      portfolio: { type: String, default: '', maxlength: 200 },
    },
    skills: [{ type: String, maxlength: 40 }],
    targetRole: { type: String, default: '', maxlength: 80 },
    skillProgress: [skillProgressSchema],
    prepProgress: [prepProgressSchema],
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafe = function toSafe() {
  return {
    id: this.id,
    name: this.name,
    email: this.email,
    role: this.role,
    headline: this.headline,
    phone: this.phone,
    location: this.location,
    bio: this.bio,
    links: this.links || { linkedin: '', github: '', portfolio: '' },
    skills: this.skills || [],
    targetRole: this.targetRole || '',
    skillProgress: this.skillProgress || [],
    prepProgress: this.prepProgress || [],
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
