import { Router } from 'express';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { requireAuth } from '../middleware/auth.js';
import { applicationSchema, applicationUpdateSchema, parseDate, validateBody } from '../middleware/validate.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { presentApplication } from '../util/present.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ user: req.user._id }).sort({ updatedAt: -1 });
    res.json({ applications: applications.map(presentApplication) });
  }),
);

router.post(
  '/',
  validateBody(applicationSchema),
  asyncHandler(async (req, res) => {
    let company = req.body.company;
    let role = req.body.role;
    let location = req.body.location;
    let jobId = null;

    if (req.body.jobId) {
      if (!mongoose.isValidObjectId(req.body.jobId)) throw new HttpError(400, 'That job id is not valid.');
      const job = await Job.findOne({ _id: req.body.jobId, isActive: true });
      if (!job) throw new HttpError(404, 'Job not found.');
      const existing = await Application.findOne({ user: req.user._id, job: job._id });
      if (existing) {
        if (req.body.status) existing.status = req.body.status;
        if (!existing.appliedAt) existing.appliedAt = new Date();
        await existing.save();
        return res.json({ application: presentApplication(existing) });
      }
      company = job.company;
      role = job.title;
      location = job.location;
      jobId = job._id;
    }

    if (!company || !role) {
      throw new HttpError(400, 'Add a company and a role, or choose a job from the board.');
    }

    const application = await Application.create({
      user: req.user._id,
      job: jobId,
      company,
      role,
      location,
      status: req.body.status || (jobId ? 'applied' : 'applied'),
      notes: req.body.notes || '',
      interviewAt: parseDate(req.body.interviewAt),
      appliedAt: new Date(),
    });
    res.status(201).json({ application: presentApplication(application) });
  }),
);

router.put(
  '/:id',
  validateBody(applicationUpdateSchema),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That application id is not valid.');
    const application = await Application.findOne({ _id: req.params.id, user: req.user._id });
    if (!application) throw new HttpError(404, 'Application not found.');

    if (req.body.company) application.company = req.body.company;
    if (req.body.role) application.role = req.body.role;
    if (req.body.location !== undefined) application.location = req.body.location;
    if (req.body.status) application.status = req.body.status;
    if (req.body.notes !== undefined) application.notes = req.body.notes;
    if (req.body.interviewAt !== undefined) application.interviewAt = parseDate(req.body.interviewAt);
    await application.save();
    res.json({ application: presentApplication(application) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That application id is not valid.');
    const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) throw new HttpError(404, 'Application not found.');
    res.json({ ok: true });
  }),
);

export default router;
