import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api.js';

const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer Received' },
  { value: 'saved', label: 'Saved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    company: '',
    role: '',
    location: '',
    status: 'applied',
    notes: '',
    interviewAt: '',
  });

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/applications');
      setApplications(res?.applications || []);
    } catch (err) {
      setError(err.message || 'Could not load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const counts = {
    total: applications.length,
    interview: applications.filter((app) => app.status === 'interview').length,
    offer: applications.filter((app) => app.status === 'offer').length,
    inProgress: applications.filter((app) => ['applied', 'saved'].includes(app.status)).length,
  };

  const filteredApplications = filter === 'All'
    ? applications
    : applications.filter((app) => app.status === filter);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim() || undefined,
        status: form.status,
        notes: form.notes.trim() || undefined,
        interviewAt: form.interviewAt ? new Date(form.interviewAt).toISOString() : null,
      };

      const res = await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res?.application) {
        setApplications((prev) => [res.application, ...prev]);
        setForm({
          company: '',
          role: '',
          location: '',
          status: 'applied',
          notes: '',
          interviewAt: '',
        });
        setShowForm(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to create application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await apiRequest(`/applications/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });

      if (res?.application) {
        setApplications((prev) =>
          prev.map((app) => (app.id === id ? res.application : app))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update application status.');
    }
  };

  const handleDelete = async (id, companyName) => {
    if (!window.confirm(`Are you sure you want to remove the application for ${companyName}?`)) {
      return;
    }

    try {
      await apiRequest(`/applications/${id}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((app) => app.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete application.');
    }
  };

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PLACEMENT MANAGEMENT</p>
          <h1>Application Tracker</h1>
          <p>Manage your job applications, interview schedules, and offers in one place.</p>
        </div>
        <button
          type="button"
          className="primary-btn"
          onClick={() => { setShowForm(!showForm); setError(''); }}
        >
          {showForm ? '✕ Close Form' : '+ Add Application'}
        </button>
      </div>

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

      {/* Actual Metrics Grid */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-top">
            <span>Total Applications</span>
            <span className="stat-icon">📨</span>
          </div>
          <h2>{counts.total}</h2>
          <p>Tracked opportunities</p>
        </div>

        <div className="stat-card purple">
          <div className="stat-card-top">
            <span>Interviews</span>
            <span className="stat-icon">🎤</span>
          </div>
          <h2>{counts.interview}</h2>
          <p>Scheduled interview rounds</p>
        </div>

        <div className="stat-card green">
          <div className="stat-card-top">
            <span>Offers Received</span>
            <span className="stat-icon">🏆</span>
          </div>
          <h2>{counts.offer}</h2>
          <p>Successful job offers</p>
        </div>

        <div className="stat-card orange">
          <div className="stat-card-top">
            <span>In Progress</span>
            <span className="stat-icon">⏳</span>
          </div>
          <h2>{counts.inProgress}</h2>
          <p>Awaiting review or decision</p>
        </div>
      </div>

      {/* Add New Application Form Panel */}
      {showForm && (
        <section className="dashboard-panel application-form-panel">
          <div className="panel-heading">
            <div>
              <h2>Track a New Job Application</h2>
              <p>Record details for a job you applied for.</p>
            </div>
          </div>

          <form className="application-form" onSubmit={handleCreate}>
            <label>
              Company Name *
              <input
                required
                value={form.company}
                onChange={(event) => setForm({ ...form, company: event.target.value })}
                placeholder="e.g. Google, Microsoft, Startup"
              />
            </label>

            <label>
              Job Role *
              <input
                required
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value })}
                placeholder="e.g. Junior Frontend Developer"
              />
            </label>

            <label>
              Location
              <input
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
                placeholder="e.g. Remote, Bengaluru, Mumbai"
              />
            </label>

            <label>
              Current Status
              <select
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value })}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Interview Date & Time (Optional)
              <input
                type="datetime-local"
                value={form.interviewAt}
                onChange={(event) => setForm({ ...form, interviewAt: event.target.value })}
              />
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Notes / Next Steps
              <textarea
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                placeholder="e.g. Round 1 coding round cleared, waiting for HR interview date."
              />
            </label>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowForm(false)}
                style={{ marginRight: '10px' }}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? 'Saving to Database...' : 'Save Application'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Applications List */}
      <section className="dashboard-panel applications-panel">
        <div className="panel-heading">
          <div>
            <h2>Your Tracked Applications</h2>
            <p>Full history and status tracking saved in MongoDB.</p>
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All Statuses ({applications.length})</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p style={{ color: '#64748b' }}>Loading applications...</p>
        ) : filteredApplications.length > 0 ? (
          <div className="applications-list">
            {filteredApplications.map((app) => (
              <article className="application-item" key={app.id}>
                <div className="company-avatar">
                  {app.company.charAt(0).toUpperCase()}
                </div>
                <div className="application-details">
                  <h3>{app.role}</h3>
                  <p><strong>{app.company}</strong></p>
                  <div className="job-meta">
                    <span>📍 {app.location || 'Location not specified'}</span>
                    <span>
                      📅 Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recently'}
                    </span>
                    {app.interviewAt && (
                      <span style={{ color: '#6256e8', fontWeight: 600 }}>
                        🎤 Interview: {new Date(app.interviewAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                  {app.notes && (
                    <p style={{ fontSize: '13px', color: '#64748b', marginTop: '6px' }}>
                      💬 {app.notes}
                    </p>
                  )}
                </div>

                <div className="application-controls">
                  <select
                    aria-label={`Status for ${app.company}`}
                    value={app.status}
                    onChange={(event) => handleUpdateStatus(app.id, event.target.value)}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="delete-application"
                    aria-label={`Delete ${app.company} application`}
                    onClick={() => handleDelete(app.id, app.company)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span style={{ fontSize: '32px' }}>📭</span>
            <h3>No applications found</h3>
            <p>
              {filter === 'All'
                ? 'You have not added any job applications yet. Click "+ Add Application" or save jobs from the job board.'
                : `No applications with status "${filter}". Try another filter.`}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
