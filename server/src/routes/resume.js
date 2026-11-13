import { Router } from 'express';
import mongoose from 'mongoose';
import { Resume } from '../models/Resume.js';
import { requireAuth } from '../middleware/auth.js';
import { pasteResumeSchema, validateBody } from '../middleware/validate.js';
import { uploadPdf } from '../middleware/upload.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { presentResume, presentResumeSummary } from '../util/present.js';
import { assertInsideUploads, buildAndStoreResume, createResumeFromPdf, currentResume } from '../services/resumeService.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
    res.json({ resumes: resumes.map(presentResumeSummary) });
  }),
);

router.get(
  '/current',
  asyncHandler(async (req, res) => {
    const resume = await currentResume(req.user._id);
    res.json({ resume: resume ? presentResume(resume) : null });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That resume id is not valid.');
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) throw new HttpError(404, 'Resume not found.');
    res.json({ resume: presentResume(resume) });
  }),
);

router.post(
  '/upload',
  uploadPdf,
  asyncHandler(async (req, res) => {
    const resume = await createResumeFromPdf({ user: req.user, file: req.file });
    res.status(201).json({ resume: presentResume(resume) });
  }),
);

router.post(
  '/paste',
  validateBody(pasteResumeSchema),
  asyncHandler(async (req, res) => {
    const resume = await buildAndStoreResume({
      user: req.user,
      text: req.body.text,
      originalName: 'Pasted resume',
      source: 'paste',
    });
    res.status(201).json({ resume: presentResume(resume) });
  }),
);

router.post(
  '/:id/activate',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That resume id is not valid.');
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume) throw new HttpError(404, 'Resume not found.');
    await Resume.updateMany({ user: req.user._id }, { $set: { active: false } });
    resume.active = true;
    await resume.save();
    res.json({ resume: presentResume(resume) });
  }),
);

router.get(
  '/:id/file',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That resume id is not valid.');
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
    if (!resume?.filePath) throw new HttpError(404, 'No original PDF is stored for this resume.');
    const filePath = assertInsideUploads(resume.filePath);
    res.download(filePath, resume.originalName || 'resume.pdf');
  }),
);

export default router;
