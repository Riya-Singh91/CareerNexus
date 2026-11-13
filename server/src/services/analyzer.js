import { GENERAL_KEYWORDS, extractSkills } from '../data/catalog.js';
import { cleanWhitespace } from '../util/text.js';

const HEADINGS = [
  ['summary', /^(professional summary|career summary|summary|profile|objective|about me)$/i],
  ['skills', /^(technical skills|core skills|skills|tech stack)$/i],
  ['experience', /^(work experience|professional experience|experience|employment|internship|internships)$/i],
  ['education', /^(education|academics|academic background)$/i],
  ['projects', /^(projects|personal projects|academic projects)$/i],
];

function headingKey(line) {
  const cleaned = line.trim().replace(/:$/, '');
  if (!cleaned || cleaned.length > 40) return null;
  for (const [key, pattern] of HEADINGS) {
    if (pattern.test(cleaned)) return key;
  }
  return null;
}

export function parseResume(rawText) {
  const text = cleanWhitespace(rawText);
  const lines = text.split('\n');
  const sections = { summary: '', skills: '', experience: '', education: '', projects: '' };
  let current = 'preamble';
  const buckets = { preamble: [] };

  for (const line of lines) {
    const key = headingKey(line);
    if (key) {
      current = key;
      if (!buckets[current]) buckets[current] = [];
      continue;
    }
    if (!buckets[current]) buckets[current] = [];
    buckets[current].push(line);
  }

  for (const key of Object.keys(sections)) {
    sections[key] = (buckets[key] || []).join('\n').trim();
  }

  const emails = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  const phones = [];
  const phonePattern = /(?:\+\d{1,3}[\s-]?)?(?:\(?\d{2,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{3,5}/g;
  for (const match of text.match(phonePattern) || []) {
    const digits = match.replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 13) phones.push(match.trim());
  }

  const links = text.match(/https?:\/\/[^\s)]+/gi) || [];
  const looseLinks = text.match(/(?:linkedin\.com|github\.com)\/[^\s)]+/gi) || [];
  const allLinks = [...new Set([...links, ...looseLinks])];

  return {
    emails: [...new Set(emails.map((email) => email.toLowerCase()))],
    phones: [...new Set(phones)],
    links: allLinks,
    skills: extractSkills(text),
    wordCount: text ? text.split(/\s+/).filter(Boolean).length : 0,
    sections,
    sectionNames: Object.keys(sections).filter((key) => sections[key]),
    preamble: (buckets.preamble || []).join('\n').trim(),
  };
}

function mentions(text, phrase) {
  if (phrase === 'c++' || phrase === 'c#') return text.toLowerCase().includes(phrase);
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9+])${escaped}(?=$|[^a-z0-9+])`, 'i').test(text);
}

function lengthCredit(wordCount) {
  if (wordCount >= 250 && wordCount <= 900) return 1;
  if (wordCount >= 180 && wordCount < 250) return 0.7;
  if (wordCount > 900 && wordCount <= 1300) return 0.75;
  if (wordCount >= 120) return 0.4;
  return 0.15;
}

function skillDepthCredit(count) {
  if (count >= 12) return 1;
  if (count >= 8) return 0.75;
  if (count >= 5) return 0.55;
  if (count >= 1) return 0.3;
  return 0;
}

function hasImpact(text) {
  return text.split('\n').some((line) => /\d/.test(line.replace(/\b(19|20)\d{2}\b/g, '')));
}

function item({ id, group, label, weight, credit, detail, suggestion, strength }) {
  const safeCredit = Math.max(0, Math.min(1, credit));
  return {
    id,
    group,
    label,
    weight,
    credit: safeCredit,
    status: safeCredit >= 0.999 ? 'pass' : safeCredit > 0 ? 'partial' : 'gap',
    detail,
    suggestion,
    strength: strength || '',
  };
}

function score(items) {
  const total = items.reduce((sum, entry) => sum + entry.weight, 0);
  const earned = items.reduce((sum, entry) => sum + entry.weight * entry.credit, 0);
  if (!total) return 0;
  return Math.round((earned / total) * 100);
}

/**
 * Scores are deliberate and repeatable. A model may write extra coaching later,
 * but it does not invent the numbers. Each checklist row explains its credit.
 */
export function analyzeResume(rawText, { targetSkills = [] } = {}) {
  const text = cleanWhitespace(rawText);
  if (!text) {
    const error = new Error('Paste or upload resume text before running an analysis.');
    error.status = 400;
    throw error;
  }

  const parsed = parseResume(text);
  const keywordList = targetSkills.length ? targetSkills : GENERAL_KEYWORDS;
  const keywordLabel = targetSkills.length ? 'your target role' : 'a general fresher profile';
  const matchedKeywords = keywordList.filter((keyword) => mentions(text, keyword));
  const missingKeywords = keywordList.filter((keyword) => !matchedKeywords.includes(keyword));
  const keywordCredit = keywordList.length ? matchedKeywords.length / keywordList.length : 1;
  const coreHeadings = ['summary', 'skills', 'experience', 'education'].filter((key) => parsed.sections[key]);
  const experienceText = parsed.sections.experience;
  const summaryText = parsed.sections.summary;

  const checklist = [
    item({
      id: 'contact-email',
      group: 'ats',
      label: 'Email address',
      weight: 15,
      credit: parsed.emails.length ? 1 : 0,
      detail: parsed.emails.length ? parsed.emails[0] : 'No email address was found.',
      suggestion: 'Put a professional email in the first lines of the resume. ATS tools treat it as the main contact field.',
      strength: 'An email address is easy for a recruiter to find.',
    }),
    item({
      id: 'contact-phone',
      group: 'ats',
      label: 'Phone number',
      weight: 10,
      credit: parsed.phones.length ? 1 : 0,
      detail: parsed.phones.length ? 'A phone number is present.' : 'No phone number with 10 or more digits was found.',
      suggestion: 'Add a phone number with country code near your name, for example +91 followed by your mobile number.',
      strength: 'A phone number is available for interview scheduling.',
    }),
    item({
      id: 'contact-link',
      group: 'ats',
      label: 'LinkedIn or GitHub link',
      weight: 10,
      credit: parsed.links.some((link) => /linkedin\.com|github\.com/i.test(link)) ? 1 : 0,
      detail: parsed.links.length ? parsed.links.slice(0, 2).join(', ') : 'No LinkedIn or GitHub link was found.',
      suggestion: 'Add a LinkedIn or GitHub URL. Freshers often have more proof of work online than on paper.',
      strength: 'A public profile gives the reader more evidence than the resume alone.',
    }),
    item({
      id: 'headings',
      group: 'ats',
      label: 'Standard section headings',
      weight: 15,
      credit: coreHeadings.length / 4,
      detail: coreHeadings.length
        ? `Found ${coreHeadings.join(', ')}.`
        : 'Use headings such as Summary, Skills, Experience, and Education on their own lines.',
      suggestion: 'Put Summary, Skills, Experience, and Education on their own lines. Unusual headings are harder for an ATS to map.',
      strength: 'The main sections use headings an ATS can recognize.',
    }),
    item({
      id: 'skills-section',
      group: 'ats',
      label: 'Dedicated skills section',
      weight: 10,
      credit: parsed.sections.skills ? 1 : parsed.skills.length ? 0.45 : 0,
      detail: parsed.sections.skills
        ? 'Skills have their own section.'
        : 'Skills are easier to scan when they sit under a Skills heading.',
      suggestion: 'Add a Skills section with the tools you can discuss in an interview. Keep the list honest and specific.',
      strength: 'A recruiter can scan your skills without reading every bullet.',
    }),
    item({
      id: 'length',
      group: 'ats',
      label: 'Resume length',
      weight: 15,
      credit: lengthCredit(parsed.wordCount),
      detail: `${parsed.wordCount} words. A student resume usually lands between 250 and 900 words.`,
      suggestion: 'Aim for 250 to 900 words. Add project results if the page is thin, or cut repeated adjectives if it is long.',
      strength: 'The length is in a useful range for a student resume.',
    }),
    item({
      id: 'keywords',
      group: 'ats',
      label: `Keywords for ${keywordLabel}`,
      weight: 25,
      credit: keywordCredit,
      detail: matchedKeywords.length
        ? `Present: ${matchedKeywords.join(', ')}.`
        : `None of the comparison keywords were found.`,
      suggestion: missingKeywords.length
        ? `These keywords from ${keywordLabel} are missing: ${missingKeywords.join(', ')}. Add a keyword only if you can discuss it.`
        : 'The comparison keywords are already present.',
      strength: `The resume covers the keywords checked for ${keywordLabel}.`,
    }),
    item({
      id: 'summary',
      group: 'quality',
      label: 'Summary',
      weight: 15,
      credit: summaryText.length >= 120 ? 1 : summaryText ? 0.55 : 0,
      detail: summaryText ? 'A summary section is present.' : 'The summary section is missing.',
      suggestion: 'Open with a short summary: who you are, what you have built, and the role you want. Skip generic lines such as "hardworking team player" unless you add proof.',
      strength: 'The summary tells a reader what kind of role you want.',
    }),
    item({
      id: 'skill-depth',
      group: 'quality',
      label: 'Skill coverage',
      weight: 15,
      credit: skillDepthCredit(parsed.skills.length),
      detail: parsed.skills.length
        ? `Detected ${parsed.skills.length} known skills: ${parsed.skills.join(', ')}.`
        : 'No skills from the CareerNexus catalog were detected.',
      suggestion: 'List specific tools, not only soft traits. Five to twelve skills you can defend is a strong student range.',
      strength: 'The resume names specific skills a reviewer can search for.',
    }),
    item({
      id: 'experience',
      group: 'quality',
      label: 'Experience or internship',
      weight: 20,
      credit: experienceText.length >= 80 ? 1 : experienceText ? 0.6 : 0,
      detail: experienceText ? 'An experience section is present.' : 'No experience section was found.',
      suggestion: 'Add internships, volunteering, or substantial college work. Start each bullet with a verb and name the result.',
      strength: 'Experience is present and substantial enough to scan.',
    }),
    item({
      id: 'impact',
      group: 'quality',
      label: 'Evidence of impact',
      weight: 20,
      credit: hasImpact(`${experienceText}\n${parsed.sections.projects}`) ? 1 : 0,
      detail: 'Numbers, after dates are removed, show that a bullet states a result.',
      suggestion: 'Add one honest number: users helped, time saved, score improved, or teammates involved. Leave out a number you cannot explain.',
      strength: 'At least one bullet includes a concrete result.',
    }),
    item({
      id: 'education',
      group: 'quality',
      label: 'Education',
      weight: 15,
      credit: parsed.sections.education ? 1 : 0,
      detail: parsed.sections.education ? 'An education section is present.' : 'Education was not found under its own heading.',
      suggestion: 'Add your degree, college, and years. Include CGPA when you are comfortable sharing it.',
      strength: 'Education is clearly labelled.',
    }),
    item({
      id: 'projects',
      group: 'quality',
      label: 'Projects',
      weight: 15,
      credit: parsed.sections.projects ? 1 : 0,
      detail: parsed.sections.projects ? 'A projects section is present.' : 'A projects section was not found.',
      suggestion: 'Add one or two projects with the stack, what you built, and a link. For a fresher, projects often carry more weight than adjectives.',
      strength: 'Projects give a fresher something concrete to discuss.',
    }),
  ];

  const atsItems = checklist.filter((entry) => entry.group === 'ats');
  const qualityItems = checklist.filter((entry) => entry.group === 'quality');
  const suggestions = checklist
    .filter((entry) => entry.credit < 0.999)
    .sort((a, b) => b.weight * (1 - b.credit) - a.weight * (1 - a.credit))
    .map((entry) => ({
      title: entry.label,
      detail: entry.suggestion,
      source: 'rules',
    }));
  const strengths = checklist
    .filter((entry) => entry.credit >= 0.999 && entry.strength)
    .map((entry) => entry.strength);

  return {
    parsed: {
      emails: parsed.emails,
      phones: parsed.phones,
      links: parsed.links,
      skills: parsed.skills,
      wordCount: parsed.wordCount,
      sections: parsed.sections,
      sectionNames: parsed.sectionNames,
    },
    checklist,
    keywords: {
      comparedWith: keywordLabel,
      present: matchedKeywords,
      missing: missingKeywords,
    },
    atsScore: score(atsItems),
    resumeScore: score(qualityItems),
    suggestions,
    strengths,
    missingInfo: checklist.filter((entry) => entry.credit === 0).map((entry) => entry.label),
  };
}
