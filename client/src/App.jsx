import React, { useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
} from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ResumeAnalyzer from './pages/ResumeAnalyzer.jsx';
import Jobs from './pages/Jobs.jsx';
import Skills from './pages/Skills.jsx';
import Applications from './pages/Applications.jsx';
import InterviewPrep from './pages/InterviewPrep.jsx';

const menuItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '▦' },
  { label: 'Resume Analyzer', path: '/resume', icon: '▤' },
  { label: 'Find Jobs', path: '/jobs', icon: '💼' },
  { label: 'Skill Analysis', path: '/skills', icon: '◎' },
  { label: 'Applications', path: '/applications', icon: '▣' },
  { label: 'Interview Prep', path: '/interview', icon: '🎤' },
];

const pageInfo = {
  '/dashboard': 'Dashboard',
  '/resume': 'Resume Analyzer',
  '/jobs': 'Find Jobs',
  '/skills': 'Skill Analysis',
  '/applications': 'Applications',
  '/interview': 'Interview Preparation',
};

function Sidebar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  const initial = (user?.name?.[0] || 'S').toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">C</span>
          <span>Career<span className="brand-light">Nexus</span></span>
        </Link>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-icon">💡</span>
            <strong>Need Help?</strong>
            <p>Keep learning and take the next step in your career.</p>
            <Link to="/interview" onClick={() => setMobileOpen(false)}>
              Explore Resources →
            </Link>
          </div>

          <div className="profile-mini">
            <div className="avatar">{initial}</div>
            <div className="profile-details">
              <strong>{user?.name || 'Student Account'}</strong>
              <span>{user?.targetRole || user?.email || 'Career Explorer'}</span>
            </div>
            <button
              type="button"
              className="logout-btn"
              onClick={logout}
              title="Sign Out"
              style={{
                background: 'none',
                border: 'none',
                color: '#64748b',
                cursor: 'pointer',
                fontSize: '14px',
                padding: '4px 8px',
                borderRadius: '6px',
              }}
            >
              Exit
            </button>
          </div>
        </div>
      </aside>

      <button
        type="button"
        className="mobile-menu-button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation"
      >
        ☰
      </button>
    </>
  );
}

function Topbar() {
  const location = useLocation();
  const title = pageInfo[location.pathname] || 'Dashboard';
  const { user, logout } = useAuth();
  const initial = (user?.name?.[0] || 'S').toUpperCase();

  return (
    <header className="topbar">
      <div>
        <span className="topbar-breadcrumb">Workspace / </span>
        <strong>{title}</strong>
      </div>

      <div className="topbar-right">
        <span className="topbar-date">
          {user ? `Welcome, ${user.name}` : 'Your Career Growth Starts Here'}
        </span>
        <div className="topbar-avatar" title={user?.name || 'User'}>{initial}</div>
        {user && (
          <button
            type="button"
            onClick={logout}
            style={{
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '13px',
              color: '#475569',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
}

function ProtectedLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8fafc' }}>
        <p style={{ color: '#64748b' }}>Loading CareerNexus...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-area">
        <Topbar />

        <div className="page-content">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/resume" element={<ResumeAnalyzer />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/interview" element={<InterviewPrep />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="landing-page">
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          <span>Career<span className="brand-light">Nexus</span></span>
        </Link>

        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to={user ? '/dashboard' : '/auth'} className="primary-btn">
            {user ? 'Go to Dashboard →' : 'Get Started →'}
          </Link>
        </div>
      </nav>

      <section className="landing-hero">
        <div className="landing-hero-content">
          <span className="eyebrow">YOUR SMART CAREER COMPANION</span>

          <h1>
            Build Your Career.
            <br />
            <span>Unlock Your Potential.</span>
          </h1>

          <p>
            Analyze your resume, discover skill gaps, find matching
            opportunities and prepare for interviews — all in one place.
          </p>

          <div className="landing-buttons">
            <Link to={user ? '/dashboard' : '/auth'} className="primary-btn">
              Explore Dashboard →
            </Link>
            <a href="#features" className="secondary-btn">
              Explore Features
            </a>
          </div>

          <div className="landing-trust">
            <span>✓ Resume Insights</span>
            <span>✓ Career Planning</span>
            <span>✓ Job Discovery</span>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="hero-visual-card">
            <div className="hero-card-header">
              <span>Career Readiness</span>
              <span className="readiness-badge">Good Progress</span>
            </div>

            <div className="hero-score">
              <strong>78%</strong>
              <span>Overall Readiness</span>
            </div>

            <div className="hero-mini-progress">
              <div><span>Resume Strength</span><strong>85%</strong></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: '85%' }} /></div>
              <div><span>Skill Development</span><strong>72%</strong></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: '72%' }} /></div>
              <div><span>Interview Preparation</span><strong>68%</strong></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: '68%' }} /></div>
            </div>
          </div>

          <div className="hero-floating-card">
            <span>🎯</span>
            <div><strong>Career Goals</strong><small>Keep moving forward</small></div>
          </div>
        </div>
      </section>

      <section className="landing-features" id="features">
        <div className="landing-section-heading">
          <span className="eyebrow">POWERFUL CAREER TOOLS</span>
          <h2>Everything You Need to Get Career-Ready</h2>
          <p>Make smarter career decisions with one unified platform.</p>
        </div>

        <div className="landing-feature-grid">
          {[
            { icon: '📄', title: 'AI Resume Analyzer', detail: 'Review your resume and identify areas for improvement.', path: '/resume' },
            { icon: '💼', title: 'Smart Job Matching', detail: 'Explore job opportunities based on your skills.', path: '/jobs' },
            { icon: '🎯', title: 'Skill Gap Analysis', detail: 'Discover skills to improve your career readiness.', path: '/skills' },
            { icon: '📨', title: 'Application Tracker', detail: 'Organize and track your job applications.', path: '/applications' },
            { icon: '🎤', title: 'Interview Preparation', detail: 'Practice HR and technical interview questions.', path: '/interview' },
            { icon: '📊', title: 'Career Dashboard', detail: 'See your progress and career journey in one place.', path: '/dashboard' },
          ].map((feature) => (
            <Link to={user ? feature.path : '/auth'} className="landing-feature-card" key={feature.title}>
              <span className="landing-feature-icon">{feature.icon}</span>
              <h3>{feature.title}</h3>
              <p>{feature.detail}</p>
              <span className="text-link">Explore feature →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="landing-cta" id="about">
        <span className="eyebrow">TAKE THE NEXT STEP</span>
        <h2>Your Career Journey Starts Today.</h2>
        <p>Build your skills, prepare with confidence and move closer to your goals.</p>
        <Link to={user ? '/dashboard' : '/auth'} className="primary-btn">Get Started Now →</Link>
      </section>

      <footer className="landing-footer">
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          <span>Career<span className="brand-light">Nexus</span></span>
        </Link>
        <p>© 2026 CareerNexus. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/*" element={<ProtectedLayout />} />
    </Routes>
  );
}
