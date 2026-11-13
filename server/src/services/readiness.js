/**
 * Placement readiness is a weighted average, not a hidden model score.
 * The dashboard shows each part so a student can see what would move the number.
 */
export function readiness({ resumeScore, skillCoverage, prepCompletion, applicationCount }) {
  const parts = [
    {
      key: 'resume',
      label: 'Resume strength',
      weight: 0.3,
      score: resumeScore == null ? 0 : resumeScore,
      detail: resumeScore == null
        ? 'Upload a resume to fill this part of the score.'
        : 'Taken from the latest active resume quality score.',
      href: '/resume',
    },
    {
      key: 'skills',
      label: 'Target-role coverage',
      weight: 0.25,
      score: skillCoverage == null ? 0 : skillCoverage,
      detail: skillCoverage == null
        ? 'Choose a target role on your profile to compare required skills.'
        : 'Share of the target-role skills found on your profile or current resume.',
      href: '/skills',
    },
    {
      key: 'prep',
      label: 'Interview practice',
      weight: 0.25,
      score: prepCompletion == null ? 0 : prepCompletion,
      detail: 'Share of the practice questions you marked as done.',
      href: '/interview',
    },
    {
      key: 'applications',
      label: 'Application activity',
      weight: 0.2,
      score: Math.min(100, ((applicationCount || 0) / 3) * 100),
      detail: 'Reaches full credit when three applications are tracked. Saved jobs are not counted.',
      href: '/applications',
    },
  ];

  const score = Math.round(parts.reduce((sum, part) => sum + part.score * part.weight, 0));
  return {
    score,
    parts: parts.map((part) => ({ ...part, score: Math.round(part.score), weight: part.weight })),
  };
}
