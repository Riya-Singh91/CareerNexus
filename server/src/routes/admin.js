import { Router } from 'express';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { Resume } from '../models/Resume.js';
import { User } from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { jobSchema, normalizeSkills, parseDate, validateBody } from '../middleware/validate.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { escapeRegex } from '../util/text.js';
import { presentJob } from '../util/present.js';
import { deleteUserCascade } from '../services/account.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get(
  '/overview',
  asyncHandler(async (req, res) => {
    const [students, jobs, applications, statusGroups, scoreGroups, roleGroups] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Job.countDocuments(),
      Application.countDocuments(),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      // One current resume per student: newest active document, otherwise the newest document.
      Resume.aggregate([
        { $sort: { active: -1, createdAt: -1 } },
        {
          $group: {
            _id: '$user',
            resumeScore: { $first: '$analysis.resumeScore' },
            atsScore: { $first: '$analysis.atsScore' },
          },
        },
        {
          $group: {
            _id: null,
            averageResumeScore: { $avg: '$resumeScore' },
            averageAtsScore: { $avg: '$atsScore' },
          },
        },
      ]),
      User.aggregate([
        { $match: { role: 'student', targetRole: { $ne: '' } } },
        { $group: { _id: '$targetRole', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const applicationsByStatus = {};
    for (const group of statusGroups) applicationsByStatus[group._id] = group.count;
    const averages = scoreGroups[0] || {};

    res.json({
      students,
      jobs,
      activeJobs: await Job.countDocuments({ isActive: true }),
      applications,
      applicationsByStatus,
      averageResumeScore: averages.averageResumeScore == null ? null : Math.round(averages.averageResumeScore),
      averageAtsScore: averages.averageAtsScore == null ? null : Math.round(averages.averageAtsScore),
      topRoles: roleGroups.map((group) => ({ role: group._id, count: group.count })),
    });
  }),
);

router.get(
  '/students',
  asyncHandler(async (req, res) => {
    const filter = { role: 'student' };
    if (req.query.q) {
      const pattern = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }, { targetRole: pattern }];
    }
    const students = await User.find(filter).sort({ createdAt: -1 }).limit(100);
    res.json({
      students: students.map((student) => ({
        id: student.id,
        name: student.name,
        email: student.email,
        targetRole: student.targetRole,
        skills: student.skills,
        location: student.location,
        createdAt: student.createdAt,
      })),
    });
  }),
);

router.delete(
  '/students/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That student id is not valid.');
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') throw new HttpError(404, 'Student not found.');
    await deleteUserCascade(student._id);
    res.json({ ok: true });
  }),
);

router.get(
  '/jobs',
  asyncHandler(async (req, res) => {
    const jobs = await Job.find().sort({ createdAt: -1 }).limit(200);
    res.json({ jobs: jobs.map(presentJob) });
  }),
);

router.post(
  '/jobs',
  validateBody(jobSchema),
  asyncHandler(async (req, res) => {
    const job = await Job.create({
      ...req.body,
      requiredSkills: normalizeSkills(req.body.requiredSkills),
      preferredSkills: normalizeSkills(req.body.preferredSkills),
      deadline: parseDate(req.body.deadline),
    });
    res.status(201).json({ job: presentJob(job) });
  }),
);

router.put(
  '/jobs/:id',
  validateBody(jobSchema),
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That job id is not valid.');
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        requiredSkills: normalizeSkills(req.body.requiredSkills),
        preferredSkills: normalizeSkills(req.body.preferredSkills),
        deadline: parseDate(req.body.deadline),
      },
      { new: true, runValidators: true },
    );
    if (!job) throw new HttpError(404, 'Job not found.');
    res.json({ job: presentJob(job) });
  }),
);

router.delete(
  '/jobs/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That job id is not valid.');
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) throw new HttpError(404, 'Job not found.');
    res.json({ ok: true });
  }),
);

export default router;
