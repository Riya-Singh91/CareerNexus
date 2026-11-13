import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    seedKey: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, required: true, trim: true, maxlength: 80 },
    workplace: { type: String, enum: ['remote', 'hybrid', 'onsite'], required: true },
    type: { type: String, enum: ['internship', 'full-time', 'contract'], required: true },
    experienceLevel: { type: String, enum: ['fresher', 'junior'], required: true },
    salaryRange: { type: String, default: '', maxlength: 80 },
    description: { type: String, required: true, maxlength: 8000 },
    requiredSkills: [{ type: String, maxlength: 40 }],
    preferredSkills: [{ type: String, maxlength: 40 }],
    deadline: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Job = mongoose.model('Job', jobSchema);
