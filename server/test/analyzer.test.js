import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseResume, analyzeResume } from '../src/services/analyzer.js';

test('parseResume correctly extracts sections, contacts, and skills', () => {
  const sampleText = `
John Doe
john.doe@example.com | +91 98765 43210
https://linkedin.com/in/johndoe | https://github.com/johndoe

Summary
Passionate frontend developer with experience in React and modern JavaScript.

Skills
JavaScript, React, HTML, CSS, Tailwind CSS, Git, Node.js

Experience
Frontend Intern at Tech Corp (2025)
- Developed responsive web interfaces using React.
- Improved application performance by 25%.

Education
B.Tech in Computer Science (2022 - 2026)
Riverstone Institute of Technology

Projects
Portfolio Website
- Built using React and Tailwind CSS.
`;

  const parsed = parseResume(sampleText);

  assert.ok(parsed.emails.includes('john.doe@example.com'));
  assert.ok(parsed.phones.length > 0);
  assert.ok(parsed.links.some(l => l.includes('linkedin.com/in/johndoe')));
  assert.ok(parsed.links.some(l => l.includes('github.com/johndoe')));
  assert.ok(parsed.skills.includes('react'));
  assert.ok(parsed.skills.includes('javascript'));
  assert.ok(parsed.skills.includes('tailwind css'));
  assert.ok(parsed.skills.includes('git'));
  assert.ok(parsed.sectionNames.includes('summary'));
  assert.ok(parsed.sectionNames.includes('skills'));
  assert.ok(parsed.sectionNames.includes('experience'));
  assert.ok(parsed.sectionNames.includes('education'));
  assert.ok(parsed.sectionNames.includes('projects'));
  assert.ok(parsed.wordCount > 50);
});

test('analyzeResume produces honest scores, checklist, and suggestions', () => {
  const sampleText = `
Jane Smith
jane@example.com | +91 98765 43210
Summary
Dedicated software engineer with skills in Python, SQL, and Data Analysis.
Experience
Data Analyst Intern at Analytics Hub
- Processed 10,000+ data records using SQL and Python.
Education
B.S. in Data Science
Riverstone Institute of Technology
Skills
Python, SQL, Excel, Git, Data Analysis
`;

  const analysis = analyzeResume(sampleText, { targetSkills: ['python', 'sql', 'pandas'] });

  assert.ok(typeof analysis.resumeScore === 'number');
  assert.ok(analysis.resumeScore >= 0 && analysis.resumeScore <= 100);
  assert.ok(typeof analysis.atsScore === 'number');
  assert.ok(analysis.atsScore >= 0 && analysis.atsScore <= 100);
  assert.ok(Array.isArray(analysis.suggestions));
  assert.ok(Array.isArray(analysis.strengths));
  assert.ok(Array.isArray(analysis.checklist));
});
