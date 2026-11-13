import { Router } from 'express';
import { QUESTIONS } from '../data/questions.js';
import { requireAuth } from '../middleware/auth.js';
import { prepProgressSchema, validateBody } from '../middleware/validate.js';
import { asyncHandler, HttpError } from '../util/http.js';

const router = Router();

router.use(requireAuth);

function summary(progress) {
  const byTrack = {};
  for (const question of QUESTIONS) {
    if (!byTrack[question.track]) byTrack[question.track] = { total: 0, done: 0 };
    byTrack[question.track].total += 1;
    const entry = progress.find((item) => item.questionId === question.id && item.done);
    if (entry) byTrack[question.track].done += 1;
  }
  const done = progress.filter((item) => item.done && QUESTIONS.some((question) => question.id === item.questionId)).length;
  return { done, total: QUESTIONS.length, byTrack };
}

router.get('/', (req, res) => {
  const progress = {};
  for (const entry of req.user.prepProgress) {
    progress[entry.questionId] = { done: entry.done, confidence: entry.confidence };
  }
  res.json({ questions: QUESTIONS, progress, summary: summary(req.user.prepProgress) });
});

router.post(
  '/progress',
  validateBody(prepProgressSchema),
  asyncHandler(async (req, res) => {
    const question = QUESTIONS.find((item) => item.id === req.body.questionId);
    if (!question) throw new HttpError(404, 'That practice question does not exist.');
    const existing = req.user.prepProgress.find((item) => item.questionId === question.id);
    if (existing) {
      existing.done = req.body.done;
      existing.confidence = req.body.confidence;
    } else {
      req.user.prepProgress.push({
        questionId: question.id,
        done: req.body.done,
        confidence: req.body.confidence,
      });
    }
    await req.user.save();
    res.json({ prepProgress: req.user.prepProgress, summary: summary(req.user.prepProgress) });
  }),
);

export default router;
