export function presentJob(job) {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    workplace: job.workplace,
    type: job.type,
    experienceLevel: job.experienceLevel,
    salaryRange: job.salaryRange,
    description: job.description,
    requiredSkills: job.requiredSkills || [],
    preferredSkills: job.preferredSkills || [],
    deadline: job.deadline,
    isActive: job.isActive,
    createdAt: job.createdAt,
  };
}

export function presentApplication(application) {
  return {
    id: application.id,
    jobId: application.job ? String(application.job) : null,
    company: application.company,
    role: application.role,
    location: application.location,
    status: application.status,
    appliedAt: application.appliedAt,
    interviewAt: application.interviewAt,
    notes: application.notes || '',
    updatedAt: application.updatedAt,
  };
}

export function presentResume(resume, { includeText = true } = {}) {
  return {
    id: resume.id,
    source: resume.source,
    originalName: resume.originalName,
    hasFile: Boolean(resume.filePath),
    active: resume.active,
    createdAt: resume.createdAt,
    text: includeText ? resume.text : undefined,
    parsed: resume.parsed,
    analysis: resume.analysis,
  };
}

export function presentResumeSummary(resume) {
  return {
    id: resume.id,
    source: resume.source,
    originalName: resume.originalName,
    hasFile: Boolean(resume.filePath),
    active: resume.active,
    createdAt: resume.createdAt,
    resumeScore: resume.analysis?.resumeScore ?? null,
    atsScore: resume.analysis?.atsScore ?? null,
    narrative: resume.analysis?.narrative || 'rules',
  };
}
