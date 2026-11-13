import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const result = await apiRequest('/dashboard');
        if (active) setData(result);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="dashboard-content"><p>Loading dashboard from MongoDB...</p></div>;
  }

  if (error) {
    return (
      <div className="dashboard-content">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
      </div>
    );
  }

  const resumeScore = data?.resume?.resumeScore ?? 0;
  const matchedJobs = data?.matchedJobCount ?? 0;
  const skillCount = data?.skillCount ?? 0;
  const applications = data?.applications?.total ?? 0;
  const readiness = data?.readiness?.score ?? 0;
  const prep = data?.readiness?.parts?.find((part) => part.key === 'prep')?.score ?? 0;
  const targetCoverage = data?.readiness?.parts?.find((part) => part.key === 'skills')?.score ?? 0;

  const stats = [
    { title: 'Resume Score', value: `${resumeScore}%`, icon: '📄', color: 'blue' },
    { title: 'Matched Jobs', value: matchedJobs, icon: '💼', color: 'purple' },
    { title: 'Profile Skills', value: skillCount, icon: '🎯', color: 'green' },
    { title: 'Applications', value: applications, icon: '📨', color: 'orange' },
  ];

  const recommendations = data?.resume?.topSuggestions ?? [];
  const activities = data?.applications?.recent ?? [];
  const jobs = data?.recommendedJobs ?? [];

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Welcome back, {user?.name || 'Explorer'}! 👋</h1>
          <p>Here is your actual career progress and placement readiness overview.</p>
        </div>
        <Link to="/resume" className="primary-btn">
          Analyze Resume ↗
        </Link>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className={`stat-card ${stat.color}`} key={stat.title}>
            <div className="stat-card-top">
              <span>{stat.title}</span>
              <span className="stat-icon">{stat.icon}</span>
            </div>
            <h2>{stat.value}</h2>
            <p>Based on your actual data</p>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Career Readiness</h2>
              <p>Calculated from your actual career progress</p>
            </div>
            <span className="readiness-badge">
              {readiness === 0 ? 'Not started (0%)' : `${readiness}% Ready`}
            </span>
          </div>

          <div className="readiness-content">
            <div className="readiness-circle">
              <div>
                <strong>{readiness}%</strong>
                <span>Ready</span>
              </div>
            </div>
            <div className="readiness-info">
              <h3>
                {readiness === 0
                  ? 'Your placement journey starts here!'
                  : 'Keep making steady progress!'}
              </h3>
              <p>
                Upload your resume, build target skills, and practice questions
                to improve your placement readiness score.
              </p>
              <div style={{ margin: '10px 0', fontSize: '13px', color: '#64748b' }}>
                <span>Resume: {resumeScore}% · </span>
                <span>Role Coverage: {targetCoverage}% · </span>
                <span>Prep: {prep}%</span>
              </div>
              <Link to="/skills" className="text-link">
                View skill gaps →
              </Link>
            </div>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Continue your career journey</p>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/resume" className="quick-action">
              <span>📄</span>
              <div>
                <strong>Resume Analyzer</strong>
                <small>Upload PDF or paste text</small>
              </div>
              <b>→</b>
            </Link>

            <Link to="/jobs" className="quick-action">
              <span>💼</span>
              <div>
                <strong>Find Jobs</strong>
                <small>Explore matched opportunities</small>
              </div>
              <b>→</b>
            </Link>

            <Link to="/interview" className="quick-action">
              <span>🎤</span>
              <div>
                <strong>Interview Prep</strong>
                <small>Practice questions and save progress</small>
              </div>
              <b>→</b>
            </Link>
          </div>
        </section>
      </div>

      <div className="dashboard-grid lower-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Resume Suggestions</h2>
              <p>Based on your latest resume analysis</p>
            </div>
            <Link to="/resume" className="text-link">View all →</Link>
          </div>

          <div className="recommendation-list">
            {recommendations.length > 0 ? (
              recommendations.map((item, index) => (
                <div className="recommendation" key={index}>
                  <strong>
                    {typeof item === 'string' ? item : item.title || item.text}
                  </strong>
                </div>
              ))
            ) : (
              <p>No resume suggestions yet. Upload your resume to get started.</p>
            )}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Your actual application activity</p>
            </div>
            <Link to="/applications" className="text-link">View all →</Link>
          </div>

          <div className="activity-list">
            {activities.length > 0 ? (
              activities.map((item) => (
                <div className="activity-item" key={item.id}>
                  <span className="activity-icon">📨</span>
                  <div>
                    <strong>{item.company} - {item.role}</strong>
                    <p style={{ textTransform: 'capitalize' }}>{item.status}</p>
                  </div>
                </div>
              ))
            ) : (
              <p>No applications yet. Track your real applications in Application Tracker.</p>
            )}
          </div>
        </section>
      </div>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Recommended Jobs</h2>
            <p>Jobs matched using your actual skills</p>
          </div>
          <Link to="/jobs" className="text-link">View all →</Link>
        </div>

        {jobs.length > 0 ? (
          <div className="recommendation-list">
            {jobs.map((job) => (
              <div className="recommendation" key={job.id}>
                <strong>{job.title}</strong>
                <p>{job.company} · {job.matchPercent}% skill match</p>
              </div>
            ))}
          </div>
        ) : (
          <p>No matching jobs available yet.</p>
        )}
      </section>

      <section className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h2>Interview Preparation</h2>
            <p>Actual completed practice questions</p>
          </div>
          <Link to="/interview" className="text-link">Practice now →</Link>
        </div>
        <h2>{prep}%</h2>
      </section>
    </div>
  );
}
