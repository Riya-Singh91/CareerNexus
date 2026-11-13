import { Router } from 'express';
import mongoose from 'mongoose';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { escapeRegex } from '../util/text.js';
import { presentApplication, presentJob } from '../util/present.js';
import { collectSkills, compareSkills } from '../services/matching.js';
import { currentResume } from '../services/resumeService.js';

const router = Router();

router.use(requireAuth);

async function skillSetFor(user) {
  const resume = await currentResume(user._id);
  return { resume, skills: collectSkills(user, resume) };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    const { q = '', type = '', workplace = '', level = '' } = req.query;
    if (['internship', 'full-time', 'contract'].includes(type)) filter.type = type;
    if (['remote', 'hybrid', 'onsite'].includes(workplace)) filter.workplace = workplace;
    if (['fresher', 'junior'].includes(level)) filter.experienceLevel = level;
    if (q) {
      const pattern = new RegExp(escapeRegex(String(q).slice(0, 80)), 'i');
      filter.$or = [{ title: pattern }, { company: pattern }, { location: pattern }, { requiredSkills: pattern }];
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).limit(100);
    const { skills } = await skillSetFor(req.user);
    const results = jobs.map((job) => {
      const match = compareSkills(skills, job.requiredSkills, job.preferredSkills);
      return {
        ...presentJob(job),
        matchPercent: match.matchPercent,
        missingSkills: match.learning.map((item) => item.skill).slice(0, 5),
      };
    });
    res.json({ jobs: results, skillCount: skills.length });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'That job id is not valid.');
    const job = await Job.findOne({ _id: req.params.id, isActive: true });
    if (!job) throw new HttpError(404, 'Job not found.');
    const { skills } = await skillSetFor(req.user);
    const match = compareSkills(skills, job.requiredSkills, job.preferredSkills);
    const application = await Application.findOne({ user: req.user._id, job: job._id });
    res.json({
      job: presentJob(job),
      match,
      application: application ? presentApplication(application) : null,
      skillCount: skills.length,
    });
  }),
);

export default router;
