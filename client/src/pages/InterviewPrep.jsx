import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api.js';

const TIPS = [
  'Research the company products, culture, and recent news before the call.',
  'Structure your answers using the STAR method: Situation, Task, Action, Result.',
  'Revise core computer science and web development fundamentals from your resume.',
  'Practice explaining your personal projects clearly without reading from a script.',
  'Prepare 2–3 thoughtful questions to ask the interviewer at the end.',
];

export default function InterviewPrep() {
  const [questions, setQuestions] = useState([]);
  const [progress, setProgress] = useState({});
  const [summary, setSummary] = useState({ done: 0, total: 0, byTrack: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [track, setTrack] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [revealed, setRevealed] = useState([]);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    async function loadPrepData() {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest('/prep');
        setQuestions(res?.questions || []);
        setProgress(res?.progress || {});
        setSummary(res?.summary || { done: 0, total: 0, byTrack: {} });
      } catch (err) {
        setError(err.message || 'Could not load interview preparation questions.');
      } finally {
        setLoading(false);
      }
    }

    loadPrepData();
  }, []);

  const toggleReveal = (id) => {
    setRevealed((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleComplete = async (questionId) => {
    const isCurrentlyDone = Boolean(progress[questionId]?.done);
    const newDone = !isCurrentlyDone;

    setActionLoading((prev) => ({ ...prev, [questionId]: true }));

    // Optimistically update
    setProgress((prev) => ({
      ...prev,
      [questionId]: { ...(prev[questionId] || {}), done: newDone },
    }));

    try {
      const res = await apiRequest('/prep/progress', {
        method: 'POST',
        body: JSON.stringify({ questionId, done: newDone, confidence: 'medium' }),
      });

      if (res?.summary) {
        setSummary(res.summary);
      }
    } catch (err) {
      // Revert on error
      setProgress((prev) => ({
        ...prev,
        [questionId]: { ...(prev[questionId] || {}), done: isCurrentlyDone },
      }));
      alert(err.message || 'Failed to update question progress in database.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  const filteredQuestions = questions.filter((item) => {
    const matchesTrack =
      track === 'All' || item.track?.toLowerCase() === track.toLowerCase();

    const isDone = Boolean(progress[item.id]?.done);
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Completed' && isDone) ||
      (statusFilter === 'Remaining' && !isDone);

    const matchesSearch =
      item.prompt?.toLowerCase().includes(search.toLowerCase()) ||
      item.topic?.toLowerCase().includes(search.toLowerCase());

    return matchesTrack && matchesStatus && matchesSearch;
  });

  const technicalDone = summary.byTrack?.technical?.done || 0;
  const technicalTotal = summary.byTrack?.technical?.total || 0;
  const behavioralDone = summary.byTrack?.hr?.done || summary.byTrack?.behavioral?.done || 0;
  const behavioralTotal = summary.byTrack?.hr?.total || summary.byTrack?.behavioral?.total || 0;

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CAREER PREPARATION</p>
          <h1>Interview Preparation</h1>
          <p>
            Practice real technical and behavioral interview questions and save your progress directly in MongoDB.
          </p>
        </div>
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

      <div className="interview-hero">
        <div>
          <span className="interview-hero-label">YOUR NEXT INTERVIEW STARTS HERE</span>
          <h2>Prepare Today.<br />Perform Confidently.</h2>
          <p>Guided practice with answer hints, key points, and persistent progress tracking.</p>
          <a href="#practice-questions" className="primary-btn">
            Start Practicing ({summary.done}/{summary.total} Completed) →
          </a>
        </div>
        <div className="interview-hero-graphic">🎤</div>
      </div>

      {/* Real Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-top">
            <span>Total Questions</span>
            <span className="stat-icon">❓</span>
          </div>
          <h2>{summary.total}</h2>
          <p>Verified practice catalog</p>
        </div>

        <div className="stat-card green">
          <div className="stat-card-top">
            <span>Practiced & Done</span>
            <span className="stat-icon">✓</span>
          </div>
          <h2>{summary.done}</h2>
          <p>{summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : 0}% completion rate</p>
        </div>

        <div className="stat-card purple">
          <div className="stat-card-top">
            <span>Technical Prep</span>
            <span className="stat-icon">💻</span>
          </div>
          <h2>{technicalDone}/{technicalTotal}</h2>
          <p>Technical & API questions</p>
        </div>

        <div className="stat-card orange">
          <div className="stat-card-top">
            <span>Behavioral Prep</span>
            <span className="stat-icon">🤝</span>
          </div>
          <h2>{behavioralDone}/{behavioralTotal}</h2>
          <p>HR & scenario questions</p>
        </div>
      </div>

      {/* Questions Section */}
      <section className="dashboard-panel interview-questions-panel" id="practice-questions">
        <div className="panel-heading">
          <div>
            <h2>Practice Questions</h2>
            <p>Test your recall first, then reveal key points and mark as practiced.</p>
          </div>
          <span className="readiness-badge">
            {summary.done}/{summary.total} Completed ({summary.total > 0 ? Math.round((summary.done / summary.total) * 100) : 0}%)
          </span>
        </div>

        <div className="interview-filters">
          <input
            type="search"
            placeholder="Search questions or topics (e.g. React, JavaScript, HTTP)..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={track} onChange={(event) => setTrack(event.target.value)}>
            <option value="All">All Tracks</option>
            <option value="technical">Technical</option>
            <option value="behavioral">Behavioral</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All Statuses</option>
            <option value="Remaining">Needs Practice</option>
            <option value="Completed">Practiced ✓</option>
          </select>
        </div>

        {loading ? (
          <p style={{ color: '#64748b' }}>Loading practice questions...</p>
        ) : filteredQuestions.length > 0 ? (
          <div className="interview-question-list">
            {filteredQuestions.map((item, index) => {
              const isDone = Boolean(progress[item.id]?.done);
              const isRevealed = revealed.includes(item.id);

              return (
                <article className="interview-question-card" key={item.id}>
                  <div className="question-card-top">
                    <span className="question-number">QUESTION {index + 1}</span>
                    <div className="question-tags">
                      <span style={{ textTransform: 'capitalize' }}>{item.track}</span>
                      <span>{item.topic}</span>
                      {isDone && (
                        <span style={{ background: '#dcfce7', color: '#166534', fontWeight: 600 }}>
                          Practiced ✓
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 style={{ fontSize: '16px', lineHeight: 1.5, margin: '12px 0' }}>
                    {item.prompt}
                  </h3>

                  {isRevealed && (
                    <div className="answer-guidance">
                      <strong style={{ display: 'block', marginBottom: '8px', color: '#1e293b' }}>
                        💡 Key Discussion Points & Guidance:
                      </strong>
                      <ul style={{ margin: 0, paddingLeft: '20px', color: '#475569', fontSize: '13px', lineHeight: 1.6 }}>
                        {item.guidance?.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="question-actions">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => toggleReveal(item.id)}
                    >
                      {isRevealed ? 'Hide Guidance' : 'Reveal Guidance'}
                    </button>
                    <button
                      type="button"
                      className={isDone ? 'completed-btn' : 'primary-btn'}
                      disabled={actionLoading[item.id]}
                      onClick={() => handleToggleComplete(item.id)}
                    >
                      {isDone ? 'Practiced ✓' : 'Mark as Practiced'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span style={{ fontSize: '32px' }}>🔎</span>
            <h3>No questions found</h3>
            <p>Try clearing your search or filters to see more practice questions.</p>
          </div>
        )}
      </section>

      {/* Interview Success Tips */}
      <section className="dashboard-panel interview-tips-panel">
        <div className="panel-heading">
          <div>
            <h2>Interview Success Tips</h2>
            <p>Proven preparation strategies for students and freshers.</p>
          </div>
          <span className="stat-icon">💡</span>
        </div>

        <div className="interview-tips-list">
          {TIPS.map((tip, index) => (
            <div className="interview-tip" key={tip}>
              <span style={{ fontWeight: 700, color: '#6256e8', marginRight: '10px' }}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <p style={{ display: 'inline', margin: 0 }}>{tip}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
