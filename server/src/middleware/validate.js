import { z } from 'zod';
import { ROLE_TEMPLATES } from '../data/catalog.js';
import { canonicalSkill } from '../data/catalog.js';
import { HttpError } from '../util/http.js';

const roleNames = ROLE_TEMPLATES.map((role) => role.name);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name should be at least 2 characters.').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password must be 72 characters or fewer.')
    .regex(/[A-Za-z]/, 'Password must include a letter.')
    .regex(/\d/, 'Password must include a number.'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

const linkSchema = z.object({
  linkedin: z.string().trim().max(200).optional().default(''),
  github: z.string().trim().max(200).optional().default(''),
  portfolio: z.string().trim().max(200).optional().default(''),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  location: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(500).optional(),
  links: linkSchema.optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(40).optional(),
  targetRole: z.string().trim().max(80).optional(),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters.')
    .max(72)
    .regex(/[A-Za-z]/, 'New password must include a letter.')
    .regex(/\d/, 'New password must include a number.'),
});

export const deleteAccountSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export const pasteResumeSchema = z.object({
  text: z.string().trim().min(80, 'Paste at least a few lines of the resume.').max(50000),
});

const skillList = z.array(z.string().trim().min(1).max(40)).max(30);

export const jobSchema = z.object({
  title: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(80),
  workplace: z.enum(['remote', 'hybrid', 'onsite']),
  type: z.enum(['internship', 'full-time', 'contract']),
  experienceLevel: z.enum(['fresher', 'junior']),
  salaryRange: z.string().trim().max(80).optional().default(''),
  description: z.string().trim().min(40, 'Add a description of at least a few sentences.').max(8000),
  requiredSkills: skillList.min(1, 'Add at least one required skill.'),
  preferredSkills: skillList.optional().default([]),
  deadline: z.string().trim().max(40).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const applicationSchema = z.object({
  jobId: z.string().trim().optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  role: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(80).optional().default(''),
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn']).optional(),
  notes: z.string().trim().max(2000).optional().default(''),
  interviewAt: z.string().trim().max(40).nullable().optional(),
});

export const applicationUpdateSchema = z.object({
  company: z.string().trim().min(1).max(120).optional(),
  role: z.string().trim().min(1).max(120).optional(),
  location: z.string().trim().max(80).optional(),
  status: z.enum(['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn']).optional(),
  notes: z.string().trim().max(2000).optional(),
  interviewAt: z.string().trim().max(40).nullable().optional(),
});

export const skillProgressSchema = z.object({
  skill: z.string().trim().min(1).max(40),
  level: z.number().int().min(0).max(100),
});

export const prepProgressSchema = z.object({
  questionId: z.string().trim().min(1).max(40),
  done: z.boolean(),
  confidence: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => issue.message);
      const firstMessage = details[0] || 'Check the form and try again.';
      return next(new HttpError(400, firstMessage, details));
    }
    req.body = parsed.data;
    return next();
  };
}

export function normalizeSkills(skills = []) {
  const unique = [];
  for (const skill of skills) {
    const canonical = canonicalSkill(skill);
    if (canonical && !unique.includes(canonical)) unique.push(canonical);
  }
  return unique;
}

export function assertTargetRole(targetRole) {
  if (!targetRole) return '';
  if (!roleNames.includes(targetRole)) {
    throw new HttpError(400, 'Choose a target role from the list.');
  }
  return targetRole;
}

export function parseDate(value) {
  if (value == null || value === '') return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Enter a valid date.');
  }
  return date;
}
