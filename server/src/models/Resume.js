import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    source: { type: String, enum: ['upload', 'paste', 'seed'], default: 'upload' },
    originalName: { type: String, default: 'Pasted resume' },
    filePath: { type: String, default: '' },
    text: { type: String, required: true },
    active: { type: Boolean, default: false },
    parsed: { type: mongoose.Schema.Types.Mixed, default: {} },
    analysis: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const Resume = mongoose.model('Resume', resumeSchema);
