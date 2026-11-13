import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readiness } from '../src/services/readiness.js';

test('readiness returns 0 when user has not started any activity', () => {
  const result = readiness({
    resumeScore: null,
    skillCoverage: null,
    prepCompletion: 0,
    applicationCount: 0,
  });

  assert.equal(result.score, 0);
  assert.equal(result.parts.find(p => p.key === 'resume')?.score, 0);
  assert.equal(result.parts.find(p => p.key === 'skills')?.score, 0);
  assert.equal(result.parts.find(p => p.key === 'prep')?.score, 0);
  assert.equal(result.parts.find(p => p.key === 'applications')?.score, 0);
});

test('readiness correctly calculates weighted readiness score', () => {
  const result = readiness({
    resumeScore: 80, // weight 0.30 -> 24
    skillCoverage: 60, // weight 0.25 -> 15
    prepCompletion: 50, // weight 0.25 -> 12.5
    applicationCount: 3, // weight 0.20 -> 20 (3/3 * 100)
  });

  // 24 + 15 + 12.5 + 20 = 71.5 -> round to 72
  assert.equal(result.score, 72);
});
