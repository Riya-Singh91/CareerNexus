import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalSkill, roleByName, ROLE_TEMPLATES, learningTopicsFor } from '../src/data/catalog.js';

test('canonicalSkill normalizes variations and aliases', () => {
  assert.equal(canonicalSkill('ReactJS'), 'react');
  assert.equal(canonicalSkill('Node.js'), 'node.js');
  assert.equal(canonicalSkill('nodejs'), 'node.js');
  assert.equal(canonicalSkill('js'), 'javascript');
  assert.equal(canonicalSkill('TailwindCSS'), 'tailwind css');
  assert.equal(canonicalSkill('mongo db'), 'mongodb');
});

test('roleByName returns proper role templates with required skills', () => {
  const frontend = roleByName('Frontend Developer');
  assert.ok(frontend);
  assert.ok(frontend.skills.includes('react'));
  assert.ok(frontend.skills.includes('javascript'));

  const backend = roleByName('Backend Developer');
  assert.ok(backend);
  assert.ok(backend.skills.includes('node.js'));
  assert.ok(backend.skills.includes('mongodb'));
});

test('learningTopicsFor returns actionable learning guidance', () => {
  const topics = learningTopicsFor('react');
  assert.ok(Array.isArray(topics));
  assert.ok(topics.length > 0);
});
