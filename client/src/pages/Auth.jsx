import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Auth() {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <Link to="/" style={styles.brand}>← CareerNexus</Link>

        <h1>{mode === 'login' ? 'Welcome Back!' : 'Create Account'}</h1>

        <p style={styles.subtitle}>
          {mode === 'login'
            ? 'Login to continue your career journey.'
            : 'Create your student account to get started.'}
        </p>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <input
              style={styles.input}
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            style={styles.input}
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            style={styles.input}
            type="password"
            placeholder={mode === 'register' ? 'Password (min 8 characters, letters & numbers)' : 'Password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading
              ? 'Please wait...'
              : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>

        <p style={styles.switchText}>
          {mode === 'login'
            ? "Don't have an account? "
            : 'Already have an account? '}
          <button
            type="button"
            style={styles.switchButton}
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: '#f4f7fb',
    padding: '24px',
  },
  card: {
    width: '100%',
    maxWidth: '430px',
    background: '#fff',
    padding: '36px',
    borderRadius: '18px',
    boxShadow: '0 12px 40px rgba(20,40,80,0.09)',
    boxSizing: 'border-box',
  },
  brand: {
    textDecoration: 'none',
    color: '#2563eb',
    fontWeight: '700',
  },
  subtitle: {
    color: '#64748b',
    marginBottom: '25px',
  },
  input: {
    width: '100%',
    padding: '13px',
    marginBottom: '15px',
    border: '1px solid #dbe2ea',
    borderRadius: '8px',
    fontSize: '15px',
    boxSizing: 'border-box',
  },
  button: {
    width: '100%',
    padding: '14px',
    marginTop: '10px',
    border: 'none',
    borderRadius: '9px',
    background: '#2563eb',
    color: '#fff',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  error: {
    color: '#dc2626',
    fontSize: '14px',
    marginBottom: '10px',
  },
  switchText: {
    textAlign: 'center',
    marginTop: '22px',
    color: '#64748b',
  },
  switchButton: {
    border: 'none',
    background: 'none',
    color: '#2563eb',
    fontWeight: '700',
    cursor: 'pointer',
  },
};
