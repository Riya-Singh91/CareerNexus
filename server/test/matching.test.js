import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectSkills, compareSkills } from '../src/services/matching.js';

test('collectSkills aggregates unique skills from profile and resume', () => {
  const user = { skills: ['javascript', 'ReactJS'] };
  const resume = { parsed: { skills: ['node.js', 'react', 'git'] } };

  const collected = collectSkills(user, resume);

  assert.ok(collected.includes('javascript'));
  assert.ok(collected.includes('react'));
  assert.ok(collected.includes('node.js'));
  assert.ok(collected.includes('git'));
  // Ensure no duplicate react/ReactJS
  assert.equal(collected.filter(s => s === 'react').length, 1);
});

test('compareSkills accurately calculates match percentage and missing skills', () => {
  const userSkills = ['javascript', 'react', 'git'];
  const required = ['javascript', 'react', 'node.js', 'mongodb'];
  const preferred = ['git', 'docker'];

  const match = compareSkills(userSkills, required, preferred);

  // 2 of 4 required matched = 50%
  assert.equal(match.matchPercent, 50);

  // Missing required skills
  const missing = match.learning.map(item => item.skill);
  assert.ok(missing.includes('node.js'));
  assert.ok(missing.includes('mongodb'));
  assert.ok(!missing.includes('javascript'));
  assert.ok(!missing.includes('react'));

  // Preferred skills checked
  const preferredGit = match.preferredRows.find(r => r.skill === 'git');
  assert.equal(preferredGit?.have, true);
  const preferredDocker = match.preferredRows.find(r => r.skill === 'docker');
  assert.equal(preferredDocker?.have, false);
});

test('compareSkills returns null / 0 for empty requirements', () => {
  const match = compareSkills([], []);
  assert.equal(match.matchPercent, null);
});
