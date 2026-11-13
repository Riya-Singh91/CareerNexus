import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [userSkillCount, setUserSkillCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState({});

  const [search, setSearch] = useState('');
  const [workplace, setWorkplace] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [level, setLevel] = useState('All');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (workplace !== 'All') params.set('workplace', workplace.toLowerCase());
      if (jobType !== 'All') params.set('type', jobType.toLowerCase());
      if (level !== 'All') params.set('level', level.toLowerCase());

      const queryStr = params.toString() ? `?${params.toString()}` : '';
      const [jobsData, appsData] = await Promise.all([
        apiRequest(`/jobs${queryStr}`),
        apiRequest('/applications').catch(() => ({ applications: [] })),
      ]);

      setJobs(jobsData.jobs || []);
      setUserSkillCount(jobsData.skillCount || 0);
      setApplications(appsData.applications || []);
    } catch (err) {
      setError(err.message || 'Could not load jobs from database.');
    } finally {
      setLoading(false);
    }
  }, [search, workplace, jobType, level]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchJobs]);

  const handleApply = async (jobId) => {
    setActionLoading((prev) => ({ ...prev, [jobId]: 'applying' }));
    try {
      const res = await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify({ jobId, status: 'applied' }),
      });
      if (res?.application) {
        setApplications((prev) => {
          const filtered = prev.filter((app) => app.jobId !== jobId);
          return [res.application, ...filtered];
        });
      }
    } catch (err) {
      alert(err.message || 'Failed to submit application.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [jobId]: null }));
    }
  };

  const handleToggleSave = async (jobId) => {
    const existing = applications.find((app) => app.jobId === jobId);
    setActionLoading((prev) => ({ ...prev, [jobId]: 'saving' }));

    try {
      if (existing && existing.status === 'saved') {
        // Remove saved application
        await apiRequest(`/applications/${existing.id}`, { method: 'DELETE' });
        setApplications((prev) => prev.filter((app) => app.id !== existing.id));
      } else {
        const res = await apiRequest('/applications', {
          method: 'POST',
          body: JSON.stringify({ jobId, status: 'saved' }),
        });
        if (res?.application) {
          setApplications((prev) => {
            const filtered = prev.filter((app) => app.jobId !== jobId);
            return [res.application, ...filtered];
          });
        }
      }
    } catch (err) {
      alert(err.message || 'Failed to update saved status.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [jobId]: null }));
    }
  };

  const getApplicationStatus = (jobId) => {
    const app = applications.find((a) => a.jobId === jobId);
    return app ? app.status : null;
  };

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CAREER OPPORTUNITIES</p>
          <h1>Find Your Dream Job</h1>
          <p>
            Explore actual job openings with skill-based matching from your profile and resume.
          </p>
        </div>
        <div className="job-count-card">
          <strong>{jobs.length}</strong>
          <span>Available Jobs</span>
        </div>
      </div>

      {userSkillCount === 0 && (
        <div style={{
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          color: '#1e40af',
          padding: '14px 18px',
          borderRadius: '12px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}>
          <div>
            <strong>Enhance Your Match Accuracy</strong>
            <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
              Upload your resume or set your target skills to see your calculated match percentage for every job.
            </p>
          </div>
          <Link to="/resume" className="primary-btn" style={{ padding: '8px 16px', fontSize: '13px' }}>
            Upload Resume →
          </Link>
        </div>
      )}

      {error && (
        <div style={{
          background: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#b91c1c',
          padding: '12px 16px',
          borderRadius: '10px',
          marginBottom: '20px',
          fontSize: '14px',
        }}>
          ⚠️ {error}
        </div>
      )}

      <section className="dashboard-panel jobs-search-panel">
        <div className="job-search-input">
          <span>🔍</span>
          <input
            type="search"
            placeholder="Search job title, company, location or skill..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="job-filters">
          <label>
            Workplace
            <select value={workplace} onChange={(event) => setWorkplace(event.target.value)}>
              <option>All</option>
              <option>Remote</option>
              <option>Hybrid</option>
              <option>Onsite</option>
            </select>
          </label>

          <label>
            Job Type
            <select value={jobType} onChange={(event) => setJobType(event.target.value)}>
              <option>All</option>
              <option>Full-time</option>
              <option>Internship</option>
              <option>Contract</option>
            </select>
          </label>

          <label>
            Level
            <select value={level} onChange={(event) => setLevel(event.target.value)}>
              <option>All</option>
              <option>Fresher</option>
              <option>Junior</option>
            </select>
          </label>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setSearch('');
              setWorkplace('All');
              setJobType('All');
              setLevel('All');
            }}
          >
            Clear Filters
          </button>
        </div>
      </section>

      <div className="jobs-results-heading">
        <div>
          <h2>Available Opportunities</h2>
          <p>{jobs.length} actual jobs matching criteria</p>
        </div>
        <span className="match-label">
          ✨ Live Skill Match ({userSkillCount} profile skills detected)
        </span>
      </div>

      {loading ? (
        <div className="dashboard-panel empty-state">
          <p>Loading jobs from database...</p>
        </div>
      ) : (
        <div className="jobs-list">
          {jobs.length > 0 ? (
            jobs.map((job) => {
              const appStatus = getApplicationStatus(job.id);
              const isSaved = appStatus === 'saved';
              const isApplied = Boolean(appStatus && appStatus !== 'saved');
              const match = job.matchPercent ?? 0;

              return (
                <article className="dashboard-panel job-card" key={job.id}>
                  <div className="job-card-top">
                    <div className="company-avatar">
                      {job.company.charAt(0).toUpperCase()}
                    </div>
                    <div className="job-main-info">
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>
                      <div className="job-meta">
                        <span>📍 {job.location} ({job.workplace})</span>
                        <span>💼 {job.type} · {job.experienceLevel}</span>
                        {job.salaryRange && <span>💰 {job.salaryRange}</span>}
                      </div>
                    </div>
                    <div className="job-match">
                      <strong style={{ color: match > 60 ? '#15803d' : match > 30 ? '#d97706' : '#64748b' }}>
                        {match}%
                      </strong>
                      <span>Match</span>
                    </div>
                  </div>

                  <p style={{
                    fontSize: '13px',
                    color: '#475569',
                    margin: '12px 0 8px',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-line',
                  }}>
                    {job.description}
                  </p>

                  <div className="job-skills">
                    {job.requiredSkills?.map((skill) => (
                      <span key={skill} style={{ fontWeight: 500 }}>
                        {skill}
                      </span>
                    ))}
                    {job.preferredSkills?.map((skill) => (
                      <span
                        key={skill}
                        style={{
                          background: '#f8fafc',
                          border: '1px dashed #cbd5e1',
                          color: '#64748b',
                        }}
                      >
                        +{skill} (preferred)
                      </span>
                    ))}
                  </div>

                  {job.missingSkills && job.missingSkills.length > 0 && (
                    <div style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 10px' }}>
                      Missing required skills to learn: <strong>{job.missingSkills.join(', ')}</strong>
                    </div>
                  )}

                  <div className="job-card-bottom">
                    <span className="job-category" style={{ textTransform: 'capitalize' }}>
                      {job.type} · {job.workplace}
                    </span>
                    <div className="job-actions">
                      <button
                        type="button"
                        className="secondary-btn"
                        disabled={actionLoading[job.id] || isApplied}
                        onClick={() => handleToggleSave(job.id)}
                      >
                        {isSaved ? '♥ Saved' : '♡ Save Job'}
                      </button>
                      <button
                        type="button"
                        className="primary-btn"
                        disabled={actionLoading[job.id] || isApplied}
                        onClick={() => handleApply(job.id)}
                      >
                        {isApplied ? `Applied (${appStatus}) ✓` : 'Apply Now →'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="dashboard-panel empty-state">
              <span style={{ fontSize: '32px' }}>🔎</span>
              <h3>No matching jobs found</h3>
              <p>Try adjusting your search keywords or clear filters to see all available opportunities.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
