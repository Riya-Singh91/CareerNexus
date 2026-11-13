import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Skills() {
  const { user, refreshUser } = useAuth();

  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(user?.targetRole || '');
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingSkill, setUpdatingSkill] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All'); // 'All', 'Acquired', 'Missing'

  // Load roles catalog
  useEffect(() => {
    async function loadRoles() {
      try {
        const res = await apiRequest('/skills/roles');
        if (res?.roles) {
          setRoles(res.roles);
          if (!selectedRole && res.roles.length > 0) {
            setSelectedRole(user?.targetRole || res.roles[0].name);
          }
        }
      } catch (err) {
        console.error('Failed to load roles:', err);
      }
    }

    loadRoles();
  }, [user?.targetRole]);

  // Load skill gap analysis for selected role
  const loadGap = useCallback(async (roleName) => {
    if (!roleName) return;
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest(`/skills/gap?role=${encodeURIComponent(roleName)}`);
      setGapData(res);
    } catch (err) {
      setError(err.message || 'Could not load skill gap analysis.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedRole) {
      loadGap(selectedRole);
    }
  }, [selectedRole, loadGap]);

  const handleRoleChange = async (newRole) => {
    setSelectedRole(newRole);
    try {
      await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ targetRole: newRole }),
      });
      refreshUser();
    } catch (err) {
      console.warn('Could not persist target role:', err.message);
    }
  };

  const handleUpdateProgress = async (skill, level) => {
    setUpdatingSkill(skill);
    try {
      const res = await apiRequest('/skills/progress', {
        method: 'PUT',
        body: JSON.stringify({ skill, level }),
      });

      if (res?.plan && gapData) {
        setGapData((prev) => ({
          ...prev,
          plan: res.plan,
        }));
      }
      refreshUser();
    } catch (err) {
      alert(err.message || 'Failed to update skill progress.');
    } finally {
      setUpdatingSkill(null);
    }
  };

  // Helper to get user's self-assessed level for a skill
  const getSkillLevel = (skillName) => {
    const entry = gapData?.plan?.find((item) => item.skill === skillName);
    if (entry) return entry.level;
    // If the skill was detected in the user's resume, default to 75%
    if (gapData?.yourSkills?.includes(skillName)) return 75;
    return 0;
  };

  const requiredSkills = gapData?.requiredRows || [];
  const yourSkills = gapData?.yourSkills || [];
  const learningList = gapData?.learning || [];
  const coverageScore = gapData?.matchPercent ?? 0;

  // Filter skills based on user selection
  const filteredSkills = requiredSkills.filter((row) => {
    if (filter === 'Acquired') return row.have;
    if (filter === 'Missing') return !row.have;
    return true;
  });

  const missingCount = requiredSkills.filter((row) => !row.have).length;
  const acquiredCount = requiredSkills.filter((row) => row.have).length;

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CAREER DEVELOPMENT</p>
          <h1>Skill Gap Analysis</h1>
          <p>
            Compare your profile and resume against actual industry requirements for your target role.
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

      {/* Target Role Selector Panel */}
      <section className="dashboard-panel" style={{ marginBottom: '22px' }}>
        <div className="panel-heading" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2>Target Role Benchmark</h2>
            <p>Select your desired career path to analyze required skills.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label htmlFor="role-select" style={{ fontSize: '14px', fontWeight: 600 }}>
              Role:
            </label>
            <select
              id="role-select"
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              style={{
                padding: '8px 14px',
                border: '1px solid #dce3ef',
                borderRadius: '8px',
                background: '#fff',
                fontWeight: 600,
                color: '#1e293b',
              }}
            >
              {roles.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Real Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-card-top">
            <span>Target Role Coverage</span>
            <span className="stat-icon">📊</span>
          </div>
          <h2>{coverageScore}%</h2>
          <p>Of {selectedRole || 'target'} required skills</p>
        </div>

        <div className="stat-card green">
          <div className="stat-card-top">
            <span>Skills Acquired</span>
            <span className="stat-icon">🎯</span>
          </div>
          <h2>{acquiredCount}</h2>
          <p>Present in your resume / profile</p>
        </div>

        <div className="stat-card orange">
          <div className="stat-card-top">
            <span>Skill Gaps</span>
            <span className="stat-icon">⚡</span>
          </div>
          <h2>{missingCount}</h2>
          <p>Required skills to develop</p>
        </div>

        <div className="stat-card purple">
          <div className="stat-card-top">
            <span>Total Profile Skills</span>
            <span className="stat-icon">📚</span>
          </div>
          <h2>{yourSkills.length}</h2>
          <p>Extracted technical skills</p>
        </div>
      </div>

      {/* Skills Evaluation & Adjustment Panel */}
      <section className="dashboard-panel skills-panel">
        <div className="panel-heading">
          <div>
            <h2>Role Skill Requirements</h2>
            <p>Adjust your proficiency level to track self-improvement in MongoDB.</p>
          </div>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All Skills ({requiredSkills.length})</option>
            <option value="Acquired">Acquired ({acquiredCount})</option>
            <option value="Missing">Needs Attention ({missingCount})</option>
          </select>
        </div>

        {loading ? (
          <p style={{ color: '#64748b' }}>Analyzing skills for {selectedRole}...</p>
        ) : filteredSkills.length > 0 ? (
          <div className="skills-list">
            {filteredSkills.map((row) => {
              const currentLevel = getSkillLevel(row.skill);
              const isStrong = currentLevel >= 80;
              const isImproving = currentLevel > 0 && currentLevel < 80;
              const statusText = row.have
                ? isStrong ? 'Strong' : 'Acquired'
                : isImproving ? 'Improving' : 'Needs attention';
              const statusClass = row.have ? 'strong' : isImproving ? 'improving' : 'attention';

              return (
                <div className="skill-item" key={row.skill}>
                  <div className="skill-item-heading">
                    <div>
                      <strong style={{ textTransform: 'capitalize' }}>{row.skill}</strong>
                      <span style={{ marginLeft: '10px', fontSize: '13px', color: '#64748b' }}>
                        {row.have ? '✓ In Profile / Resume' : '⚠️ Missing Requirement'}
                      </span>
                    </div>
                    <span className={`skill-status ${statusClass}`}>
                      {statusText}
                    </span>
                  </div>

                  <div className="skill-progress-labels">
                    <span>Your proficiency: {currentLevel}%</span>
                    <span>Target: 80%</span>
                  </div>

                  <div className="skill-track">
                    <div className="skill-current" style={{ width: `${currentLevel}%` }} />
                  </div>

                  <label className="skill-adjust">
                    <span>Adjust proficiency:</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={currentLevel}
                      onChange={(event) =>
                        handleUpdateProgress(row.skill, Number(event.target.value))
                      }
                    />
                    <span style={{ minWidth: '40px', fontWeight: 600 }}>{currentLevel}%</span>
                  </label>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span>🎯</span>
            <h3>No skills match filter</h3>
            <p>Select another filter option above.</p>
          </div>
        )}
      </section>

      {/* Recommended Learning Topics */}
      <section className="dashboard-panel learning-panel">
        <div className="panel-heading">
          <div>
            <h2>Targeted Learning Recommendations</h2>
            <p>Practice exercises to close your specific skill gaps for {selectedRole}.</p>
          </div>
        </div>

        {learningList.length > 0 ? (
          <div className="learning-grid">
            {learningList.map((item) => (
              <article className="learning-card" key={item.skill}>
                <span className="learning-icon">💡</span>
                <h3 style={{ textTransform: 'capitalize' }}>{item.skill}</h3>
                <div style={{ marginTop: '10px' }}>
                  {item.topics?.map((topic, i) => (
                    <p key={i} style={{ fontSize: '13px', color: '#475569', margin: '6px 0', lineHeight: 1.5 }}>
                      • {topic}
                    </p>
                  ))}
                </div>
                <div className="learning-meta" style={{ marginTop: '12px' }}>
                  <span>🎯 Gap to close</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state" style={{ background: '#f0fdf4' }}>
            <span style={{ fontSize: '32px' }}>🎉</span>
            <h3 style={{ color: '#166534' }}>Full Target Skill Coverage!</h3>
            <p style={{ color: '#15803d' }}>
              You have all the required baseline skills for {selectedRole} on your resume and profile.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
