import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { User } from '../models/User.js';
import { requireAuth, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import {
  registerSchema,
  loginSchema,
  profileSchema,
  passwordSchema,
  deleteAccountSchema,
  validateBody,
  normalizeSkills,
  assertTargetRole,
} from '../middleware/validate.js';
import { asyncHandler, HttpError } from '../util/http.js';
import { deleteUserCascade } from '../services/account.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Wait a few minutes and try again.', details: [] },
});

router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const existing = await User.findOne({ email: req.body.email });
    if (existing) throw new HttpError(409, 'An account with this email already exists.');

    // Role is assigned here on purpose. A request cannot promote itself to admin.
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: 'student',
    });
    setAuthCookie(res, user);
    res.status(201).json({ user: user.toSafe() });
  }),
);

router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    if (!user || !(await user.comparePassword(req.body.password))) {
      throw new HttpError(401, 'Email or password is incorrect.');
    }
    setAuthCookie(res, user);
    res.json({ user: user.toSafe() });
  }),
);

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user.toSafe() });
  }),
);

router.put(
  '/profile',
  requireAuth,
  validateBody(profileSchema),
  asyncHandler(async (req, res) => {
    const updates = { ...req.body };
    if (updates.skills) updates.skills = normalizeSkills(updates.skills);
    if (updates.targetRole !== undefined) updates.targetRole = assertTargetRole(updates.targetRole);
    if (updates.links) {
      updates.links = {
        linkedin: updates.links.linkedin || '',
        github: updates.links.github || '',
        portfolio: updates.links.portfolio || '',
      };
    }
    Object.assign(req.user, updates);
    await req.user.save();
    res.json({ user: req.user.toSafe() });
  }),
);

router.post(
  '/password',
  requireAuth,
  validateBody(passwordSchema),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('+password');
    const matches = await user.comparePassword(req.body.currentPassword);
    if (!matches) throw new HttpError(400, 'The current password is incorrect.');
    user.password = req.body.newPassword;
    await user.save();
    res.json({ ok: true });
  }),
);

router.delete(
  '/account',
  requireAuth,
  validateBody(deleteAccountSchema),
  asyncHandler(async (req, res) => {
    if (req.body.email !== req.user.email) {
      throw new HttpError(400, 'Type the email on this account to confirm deletion.');
    }
    if (req.user.role === 'admin') {
      throw new HttpError(400, 'The administrator account is removed from the database, not from this form.');
    }
    await deleteUserCascade(req.user._id);
    clearAuthCookie(res);
    res.json({ ok: true });
  }),
);

export default router;
