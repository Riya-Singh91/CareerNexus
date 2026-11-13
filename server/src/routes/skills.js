import { Router } from 'express';
import { ROLE_TEMPLATES, roleByName } from '../data/catalog.js';
import { Job } from '../models/Job.js';
import { requireAuth } from '../middleware/auth.js';
import { canonicalSkill } from '../data/catalog.js';
import { skillProgressSchema, validateBody } from '../middleware/validate.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { collectSkills, compareSkills } from '../services/matching.js';
import { currentResume } from '../services/resumeService.js';
import mongoose from 'mongoose';

const router = Router();

router.use(requireAuth);

router.get('/roles', (req, res) => {
  res.json({
    roles: ROLE_TEMPLATES.map((role) => ({ name: role.name, blurb: role.blurb, skills: role.skills })),
  });
});

router.get(
  '/gap',
  asyncHandler(async (req, res) => {
    const resume = await currentResume(req.user._id);
    const skills = collectSkills(req.user, resume);
    let label = req.user.targetRole || 'Target role';
    let required = [];
    let preferred = [];

    if (req.query.jobId) {
      if (!mongoose.isValidObjectId(req.query.jobId)) throw new HttpError(400, 'That job id is not valid.');
      const job = await Job.findOne({ _id: req.query.jobId, isActive: true });
      if (!job) throw new HttpError(404, 'Job not found.');
      label = `${job.title} at ${job.company}`;
      required = job.requiredSkills;
      preferred = job.preferredSkills;
    } else if (req.query.role || req.user.targetRole) {
      const role = roleByName(req.query.role || req.user.targetRole);
      if (!role) throw new HttpError(400, 'Choose a target role from the list.');
      label = role.name;
      required = role.skills;
    } else {
      throw new HttpError(400, 'Choose a target role or a job to compare.');
    }

    const match = compareSkills(skills, required, preferred);
    res.json({
      label,
      ...match,
      plan: req.user.skillProgress,
      yourSkills: skills,
    });
  }),
);

router.put(
  '/progress',
  validateBody(skillProgressSchema),
  asyncHandler(async (req, res) => {
    const skill = canonicalSkill(req.body.skill);
    const existing = req.user.skillProgress.find((entry) => entry.skill === skill);
    if (existing) existing.level = req.body.level;
    else req.user.skillProgress.push({ skill, level: req.body.level });
    await req.user.save();
    res.json({ plan: req.user.skillProgress, user: req.user.toSafe() });
  }),
);

router.delete(
  '/progress',
  asyncHandler(async (req, res) => {
    const skill = canonicalSkill(req.query.skill);
    req.user.skillProgress = req.user.skillProgress.filter((entry) => entry.skill !== skill);
    await req.user.save();
    res.json({ plan: req.user.skillProgress, user: req.user.toSafe() });
  }),
);

export default router;
