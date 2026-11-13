import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env.js';
import { roleByName } from '../data/catalog.js';
import { Resume } from '../models/Resume.js';
import { analyzeResume } from './analyzer.js';
import { narrativeCoaching } from './ai.js';
import { extractPdfText } from './pdf.js';
import { uploadsDir } from './account.js';
import { HttpError } from '../util/http.js';
import { cleanWhitespace } from '../util/text.js';

const MAX_TEXT = 50000;

export async function currentResume(userId) {
  const active = await Resume.findOne({ user: userId, active: true }).sort({ createdAt: -1 });
  if (active) return active;
  return Resume.findOne({ user: userId }).sort({ createdAt: -1 });
}

async function activate(userId, resumeId) {
  await Resume.updateMany({ user: userId }, { $set: { active: false } });
  await Resume.updateOne({ _id: resumeId, user: userId }, { $set: { active: true } });
}

export async function buildAndStoreResume({ user, text, originalName, filePath = '', source = 'upload', seedKey = '' }) {
  const cleaned = cleanWhitespace(text).slice(0, MAX_TEXT);
  if (cleaned.replace(/\s/g, '').length < 80) {
    throw new HttpError(
      422,
      'There is not enough text to analyze. Paste the resume, or export a text-based PDF from Word or Google Docs.',
    );
  }

  const target = roleByName(user.targetRole);
  const rules = analyzeResume(cleaned, { targetSkills: target?.skills || [] });
  const coaching = await narrativeCoaching({
    text: cleaned,
    targetRole: user.targetRole,
    rulesSuggestions: rules.suggestions,
  });

  const analysis = {
    ...rules,
    suggestions: [...coaching.suggestions, ...rules.suggestions],
    strengths: [...new Set([...coaching.strengths, ...rules.strengths])],
    narrative: coaching.narrative,
    aiConfigured: Boolean(env.openaiKey),
  };

  // Seed resumes are updated in place so running the seed script does not pile up copies.
  const resume = seedKey
    ? await Resume.findOneAndUpdate(
        { user: user._id, source: 'seed' },
        {
          user: user._id,
          source,
          originalName,
          filePath,
          text: cleaned,
          parsed: rules.parsed,
          analysis,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
    : await Resume.create({
        user: user._id,
        source,
        originalName,
        filePath,
        text: cleaned,
        parsed: rules.parsed,
        analysis,
      });

  if (seedKey) {
    const otherActive = await Resume.exists({ user: user._id, active: true, _id: { $ne: resume._id } });
    if (!otherActive) await activate(user._id, resume._id);
  } else {
    await activate(user._id, resume._id);
  }
  return Resume.findById(resume._id);
}

export async function createResumeFromPdf({ user, file }) {
  if (!file) throw new HttpError(400, 'Choose a PDF to upload.');
  const header = file.buffer.subarray(0, 5).toString('utf8');
  if (header !== '%PDF-') {
    throw new HttpError(400, 'That file does not look like a PDF.');
  }

  let text = '';
  try {
    text = await extractPdfText(file.buffer);
  } catch (error) {
    console.error(`PDF text extraction failed: ${error.message}`);
    throw new HttpError(
      422,
      'That PDF could not be read. Scanned image resumes have no text layer. Paste the text instead, or export a text-based PDF.',
    );
  }

  const dir = path.join(uploadsDir, String(user._id));
  await fs.mkdir(dir, { recursive: true });
  const filename = `${Date.now()}.pdf`;
  const filePath = path.join(dir, filename);
  await fs.writeFile(filePath, file.buffer);

  const safeName = path.basename(file.originalname || 'resume.pdf').slice(0, 120);
  return buildAndStoreResume({
    user,
    text,
    originalName: safeName,
    filePath,
    source: 'upload',
  });
}

export function assertInsideUploads(filePath) {
  const root = path.resolve(uploadsDir);
  const resolved = path.resolve(filePath);
  const rootPrefix = root.endsWith(path.sep) ? root : root + path.sep;
  if (resolved !== root && !resolved.startsWith(rootPrefix)) {
    throw new HttpError(400, 'That file path is not available.');
  }
  return resolved;
}
