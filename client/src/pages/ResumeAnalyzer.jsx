import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api.js';

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [tab, setTab] = useState('upload'); // 'upload' or 'paste'
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentResume, setCurrentResume] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    async function loadResume() {
      try {
        const [currentRes, historyRes] = await Promise.allSettled([
          apiRequest('/resume/current'),
          apiRequest('/resume'),
        ]);

        if (currentRes.status === 'fulfilled' && currentRes.value?.resume) {
          setCurrentResume(currentRes.value.resume);
        }
        if (historyRes.status === 'fulfilled' && historyRes.value?.resumes) {
          setHistory(historyRes.value.resumes);
        }
      } catch (err) {
        console.error('Error loading resume data:', err);
      } finally {
        setInitialLoading(false);
      }
    }

    loadResume();
  }, []);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF format resume.');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('PDF file size must be 5 MB or smaller.');
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const res = await apiRequest('/resume/upload', {
        method: 'POST',
        body: formData,
      });

      if (res?.resume) {
        setCurrentResume(res.resume);
        setFile(null);
        // Refresh history
        const histRes = await apiRequest('/resume').catch(() => null);
        if (histRes?.resumes) setHistory(histRes.resumes);
      }
    } catch (err) {
      setError(err.message || 'Failed to upload and analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async (e) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    if (pasteText.trim().length < 80) {
      setError('Please paste at least a few lines (80+ characters) of your resume.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const res = await apiRequest('/resume/paste', {
        method: 'POST',
        body: JSON.stringify({ text: pasteText }),
      });

      if (res?.resume) {
        setCurrentResume(res.resume);
        setPasteText('');
        const histRes = await apiRequest('/resume').catch(() => null);
        if (histRes?.resumes) setHistory(histRes.resumes);
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze pasted resume.');
    } finally {
      setLoading(false);
    }
  };

  const analysis = currentResume?.analysis || null;
  const parsed = currentResume?.parsed || null;
  const resumeScore = analysis?.resumeScore ?? 0;
  const atsScore = analysis?.atsScore ?? 0;
  const skillsDetected = parsed?.skills || [];
  const suggestions = analysis?.suggestions || [];
  const strengths = analysis?.strengths || [];

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AI CAREER TOOLS</p>
          <h1>Resume Analyzer</h1>
          <p>Analyze your resume with real ATS parsing, skill detection, and feedback.</p>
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

      {/* Upload & Paste Control Panel */}
      <div className="dashboard-panel resume-upload-panel">
        <div className="panel-heading" style={{ marginBottom: '16px' }}>
          <div>
            <h2>Upload or Paste Your Resume</h2>
            <p>Upload your resume in PDF format or paste the text directly for instant evaluation.</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={tab === 'upload' ? 'primary-btn' : 'secondary-btn'}
              onClick={() => { setTab('upload'); setError(''); }}
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              PDF Upload
            </button>
            <button
              type="button"
              className={tab === 'paste' ? 'primary-btn' : 'secondary-btn'}
              onClick={() => { setTab('paste'); setError(''); }}
              style={{ padding: '8px 16px', fontSize: '13px' }}
            >
              Paste Text
            </button>
          </div>
        </div>

        {tab === 'upload' ? (
          <div>
            <label
              className={`resume-dropzone ${dragging ? 'dragging' : ''}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                handleFile(event.dataTransfer.files[0]);
              }}
            >
              <input
                type="file"
                accept=".pdf,application/pdf"
                hidden
                onChange={(event) => handleFile(event.target.files[0])}
              />
              <span className="upload-icon">☁️</span>
              <h3>Drag and drop your PDF resume here</h3>
              <p>or click anywhere to browse files</p>
              <span className="upload-format">PDF format · Maximum 5 MB</span>
            </label>

            {file && (
              <div className="uploaded-file">
                <span style={{ fontSize: '24px' }}>📄</span>
                <div>
                  <strong>{file.name}</strong>
                  <small style={{ display: 'block', color: '#64748b' }}>
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </small>
                </div>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#dc2626',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  Remove
                </button>
              </div>
            )}

            <button
              type="button"
              className="primary-btn analyze-button"
              disabled={!file || loading}
              onClick={handleUpload}
            >
              {loading ? 'Analyzing Resume...' : 'Analyze PDF Resume →'}
            </button>
          </div>
        ) : (
          <form onSubmit={handlePaste}>
            <textarea
              className="job-search-input"
              style={{
                width: '100%',
                minHeight: '180px',
                padding: '14px',
                fontFamily: 'inherit',
                fontSize: '14px',
                lineHeight: 1.5,
                border: '1px solid #dce3ef',
                borderRadius: '10px',
                resize: 'vertical',
                boxSizing: 'border-box',
              }}
              placeholder="Paste your full resume text here (Summary, Experience, Education, Skills, Projects)..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              required
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>
                {pasteText.trim().length} characters (minimum 80)
              </span>
              <button
                type="submit"
                className="primary-btn"
                disabled={pasteText.trim().length < 80 || loading}
              >
                {loading ? 'Analyzing Text...' : 'Analyze Pasted Resume →'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Analysis Metrics & Results */}
      {currentResume ? (
        <div style={{ marginTop: '28px' }}>
          <div className="page-heading" style={{ marginBottom: '18px' }}>
            <div>
              <p className="eyebrow">ANALYSIS RESULTS</p>
              <h2>{currentResume.originalName || 'Current Resume'}</h2>
              <p style={{ color: '#64748b', fontSize: '13px' }}>
                Analyzed on {new Date(currentResume.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-card-top">
                <span>Resume Strength</span>
                <span className="stat-icon">📄</span>
              </div>
              <h2>{resumeScore}%</h2>
              <p>Based on structure and content quality</p>
            </div>

            <div className="stat-card green">
              <div className="stat-card-top">
                <span>ATS Score</span>
                <span className="stat-icon">🎯</span>
              </div>
              <h2>{atsScore}%</h2>
              <p>Applicant Tracking System readiness</p>
            </div>

            <div className="stat-card purple">
              <div className="stat-card-top">
                <span>Skills Detected</span>
                <span className="stat-icon">⚡</span>
              </div>
              <h2>{skillsDetected.length}</h2>
              <p>Matched with industry catalog</p>
            </div>

            <div className="stat-card orange">
              <div className="stat-card-top">
                <span>Word Count</span>
                <span className="stat-icon">📝</span>
              </div>
              <h2>{parsed?.wordCount || 0}</h2>
              <p>{parsed?.wordCount >= 250 && parsed?.wordCount <= 900 ? 'Ideal length (250–900 words)' : 'Review length recommendation'}</p>
            </div>
          </div>

          {/* Skills Detected Panel */}
          <section className="dashboard-panel" style={{ marginTop: '22px' }}>
            <div className="panel-heading">
              <div>
                <h2>Extracted Skills</h2>
                <p>Skills found directly in your resume text.</p>
              </div>
              <span className="stat-icon">💼</span>
            </div>

            {skillsDetected.length > 0 ? (
              <div className="job-skills" style={{ gap: '10px' }}>
                {skillsDetected.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      background: '#f0efff',
                      color: '#4f46e5',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: 600,
                    }}
                  >
                    ✓ {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p style={{ color: '#64748b' }}>No catalog skills were detected in this resume.</p>
            )}
          </section>

          {/* Feedback: Strengths and Suggestions Grid */}
          <div className="dashboard-grid" style={{ marginTop: '22px' }}>
            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Identified Strengths</h2>
                  <p>Things done well in your resume</p>
                </div>
                <span className="stat-icon">🏆</span>
              </div>

              {strengths.length > 0 ? (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {strengths.map((str, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px 14px',
                        background: '#f0fdf4',
                        border: '1px solid #dcfce7',
                        borderRadius: '10px',
                        color: '#166534',
                        fontSize: '14px',
                      }}
                    >
                      ✓ {str}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b' }}>Add more specific sections, skills, and metrics to highlight strengths.</p>
              )}
            </section>

            <section className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recommendations for Improvement</h2>
                  <p>Actionable changes to boost your score</p>
                </div>
                <span className="stat-icon">💡</span>
              </div>

              {suggestions.length > 0 ? (
                <div style={{ display: 'grid', gap: '12px' }}>
                  {suggestions.map((sug, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '14px',
                        background: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                      }}
                    >
                      <strong style={{ color: '#1e293b', display: 'block', marginBottom: '4px' }}>
                        {sug.title}
                      </strong>
                      <p style={{ margin: 0, color: '#64748b', fontSize: '13px', lineHeight: 1.5 }}>
                        {sug.detail}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b' }}>Great job! No major checklist issues found.</p>
              )}
            </section>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: '28px' }}>
          <div className="stats-grid">
            <div className="stat-card blue">
              <div className="stat-card-top">
                <span>Resume Strength</span>
                <span className="stat-icon">📄</span>
              </div>
              <h2>0%</h2>
              <p>Upload a resume to begin</p>
            </div>

            <div className="stat-card green">
              <div className="stat-card-top">
                <span>ATS Score</span>
                <span className="stat-icon">🎯</span>
              </div>
              <h2>0%</h2>
              <p>Applicant Tracking System readiness</p>
            </div>

            <div className="stat-card purple">
              <div className="stat-card-top">
                <span>Skills Detected</span>
                <span className="stat-icon">⚡</span>
              </div>
              <h2>0</h2>
              <p>Extracted from your resume</p>
            </div>

            <div className="stat-card orange">
              <div className="stat-card-top">
                <span>Word Count</span>
                <span className="stat-icon">📝</span>
              </div>
              <h2>0</h2>
              <p>Resume length evaluation</p>
            </div>
          </div>

          <div className="dashboard-panel empty-state" style={{ marginTop: '22px' }}>
            <span style={{ fontSize: '36px' }}>📄</span>
            <h3>No Resume Analyzed Yet</h3>
            <p>Upload your PDF or paste your resume text above to get your real score, detected skills, and ATS feedback.</p>
          </div>
        </div>
      )}

      {/* Guidelines Grid */}
      <div className="dashboard-grid resume-info-grid" style={{ marginTop: '26px' }}>
        <section className="dashboard-panel">
          <h2>What We Analyze</h2>
          <div className="analysis-feature-list">
            <div>
              <span>🎯</span>
              <div>
                <strong>ATS Compatibility</strong>
                <p>Calculated using real parsing of headings, contact links, and standard section formats.</p>
              </div>
            </div>
            <div>
              <span>💡</span>
              <div>
                <strong>Skills Detection</strong>
                <p>Identifies actual technical and professional skills matching industry job requirements.</p>
              </div>
            </div>
            <div>
              <span>📊</span>
              <div>
                <strong>Resume Structure</strong>
                <p>Reviews summary, experience, education, and project sections for completeness.</p>
              </div>
            </div>
            <div>
              <span>🚀</span>
              <div>
                <strong>Improvement Tips</strong>
                <p>Pinpoints missing metrics, weak verbs, or length issues to make your resume stand out.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="dashboard-panel">
          <h2>Tips for Best Results</h2>
          <ul className="resume-tips">
            <li>Use clean section headers (Summary, Skills, Experience, Education, Projects).</li>
            <li>Include measurable numbers or percentages in your project descriptions.</li>
            <li>List relevant technical skills separated by commas or clear bullets.</li>
            <li>Keep the length between 250 and 900 words for optimal ATS parsing.</li>
            <li>Provide valid LinkedIn, GitHub, and email links at the top of your resume.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
