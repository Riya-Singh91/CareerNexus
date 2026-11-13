
import { Router } from 'express';
import { QUESTIONS } from '../data/questions.js';
import { roleByName } from '../data/catalog.js';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../util/http.js';
import { presentApplication, presentJob } from '../util/present.js';
import { collectSkills, compareSkills } from '../services/matching.js';
import { readiness } from '../services/readiness.js';
import { currentResume } from '../services/resumeService.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const resume = await currentResume(req.user._id);
    const skills = collectSkills(req.user, resume);
    const jobs = await Job.find({ isActive: true });

    const ranked = jobs
      .map((job) => {
        const match = compareSkills(
          skills,
          job.requiredSkills,
          job.preferredSkills
        );

        return {
          ...presentJob(job),
          matchPercent: match.matchPercent,
          missingSkills: match.learning
            .map((item) => item.skill)
            .slice(0, 4),
        };
      })
      .sort((a, b) => b.matchPercent - a.matchPercent);

    const matchedJobCount = ranked.filter(
      (job) => job.matchPercent > 0
    ).length;

    const applications = await Application.find({
      user: req.user._id,
    }).sort({ updatedAt: -1 });

    const byStatus = {};

    for (const application of applications) {
      byStatus[application.status] =
        (byStatus[application.status] || 0) + 1;
    }

    const role = roleByName(req.user.targetRole);
    const coverage = role
      ? compareSkills(skills, role.skills).matchPercent
      : null;

    const done = req.user.prepProgress.filter(
      (entry) =>
        entry.done &&
        QUESTIONS.some(
          (question) => question.id === entry.questionId
        )
    ).length;

    const prepScore = QUESTIONS.length
      ? (done / QUESTIONS.length) * 100
      : 0;

    const activeApplications = applications.filter(
      (application) => application.status !== 'saved'
    ).length;

    const now = Date.now() - 60 * 60 * 1000;

    const upcoming = applications
      .filter(
        (application) =>
          application.interviewAt &&
          new Date(application.interviewAt).getTime() >= now
      )
      .sort(
        (a, b) =>
          new Date(a.interviewAt) - new Date(b.interviewAt)
      )
      .slice(0, 3)
      .map(presentApplication);

    res.json({
      resume: resume
        ? {
            id: resume.id,
            resumeScore: resume.analysis.resumeScore,
            atsScore: resume.analysis.atsScore,
            updatedAt: resume.createdAt,
            topSuggestions: (
              resume.analysis.suggestions || []
            ).slice(0, 3),
            narrative: resume.analysis.narrative,
          }
        : null,

      applications: {
        total: applications.length,
        byStatus,
        recent: applications.slice(0, 5).map(presentApplication),
        upcoming,
      },

      recommendedJobs: ranked.slice(0, 4),
      matchedJobCount,

      skillPlan: req.user.skillProgress,

      readiness: readiness({
        resumeScore: resume
          ? resume.analysis.resumeScore
          : null,
        skillCoverage: coverage,
        prepCompletion: prepScore,
        applicationCount: activeApplications,
      }),

      targetRole: req.user.targetRole || '',
      skillCount: skills.length,
      coverage,
    });
  })
);

export default router;

