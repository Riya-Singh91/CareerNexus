import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    seedKey: { type: String, unique: true, sparse: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', default: null },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, default: '', maxlength: 80 },
    status: {
      type: String,
      enum: ['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn'],
      default: 'applied',
    },
    appliedAt: { type: Date, default: Date.now },
    interviewAt: { type: Date, default: null },
    notes: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true },
);

applicationSchema.index({ user: 1, job: 1 });

export const Application = mongoose.model('Application', applicationSchema);
