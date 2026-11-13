import { canonicalSkill, learningTopicsFor } from '../data/catalog.js';

export function collectSkills(user, resume) {
  const values = [...(user?.skills || []), ...(resume?.parsed?.skills || [])];
  const unique = new Set();
  for (const value of values) {
    const skill = canonicalSkill(value);
    if (skill) unique.add(skill);
  }
  return [...unique];
}

export function compareSkills(haveSkills, required = [], preferred = []) {
  const have = new Set((haveSkills || []).map(canonicalSkill).filter(Boolean));
  const requiredRows = required.map((skill) => {
    const name = canonicalSkill(skill);
    return { skill: name, have: have.has(name) };
  });
  const preferredRows = preferred.map((skill) => {
    const name = canonicalSkill(skill);
    return { skill: name, have: have.has(name) };
  });
  const matched = requiredRows.filter((row) => row.have).length;
  const matchPercent = requiredRows.length ? Math.round((matched / requiredRows.length) * 100) : null;
  const learning = requiredRows
    .filter((row) => !row.have)
    .map((row) => ({ skill: row.skill, topics: learningTopicsFor(row.skill) }));

  return { requiredRows, preferredRows, matchPercent, learning };
}
