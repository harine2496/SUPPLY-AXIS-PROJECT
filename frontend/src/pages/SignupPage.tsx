import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup, theme, toggleTheme } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const role = 'admin';
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !username || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setSubmitting(true);

    const result = await signup(name, email, username, password, role === 'admin');
    setSubmitting(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Registration failed');
    }
  };

  return (
    <div className="login-wrapper">
      <div className="bg-grid"></div>

      {/* Floating Theme Toggle (Corner) */}
      <button 
        id="themeToggleBtn" 
        className="action-btn" 
        title="Toggle Light/Dark Theme"
        onClick={toggleTheme}
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          borderRadius: '50%',
          border: '1px solid var(--border-color)',
          background: 'var(--panel-bg)',
          width: '45px',
          height: '45px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-md)',
          zIndex: 10
        }}
      >
        <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
      </button>

      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <img src="/logo.png" alt="SupplyAxis Logo" />
            <span>SupplyAxis</span>
          </Link>
          <h2>Administrator Registration</h2>
          <p>Create a secure account to access the System Admin portal</p>
        </div>

        {error && (
          <div className="auth-error-badge">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="fullName">Full Operator Name</label>
            <div className="input-field-wrapper">
              <i className="fa-solid fa-address-card"></i>
              <input 
                type="text" 
                id="fullName" 
                placeholder="e.g. Rajesh Kumar" 
                required 
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          </div>

          <div className="row" style={{ display: 'flex', gap: '16px' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label htmlFor="email">Email Address</label>
              <div className="input-field-wrapper">
                <i className="fa-solid fa-envelope"></i>
                <input 
                  type="email" 
                  id="email" 
                  placeholder="name@company.com" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group" style={{ flex: 1 }}>
              <label htmlFor="username">Username</label>
              <div className="input-field-wrapper">
                <i className="fa-solid fa-user"></i>
                <input 
                  type="text" 
                  id="username" 
                  placeholder="e.g. rajesh01" 
                  required 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="row" style={{ display: 'flex', gap: '16px' }}>
            <div className="input-group" style={{ flex: 1 }}>
              <label htmlFor="password">Security Password</label>
              <div className="input-field-wrapper">
                <i className="fa-solid fa-lock"></i>
                <input 
                  type="password" 
                  id="password" 
                  placeholder="Minimum 6 characters" 
                  required 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group" style={{ flex: 1 }}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="input-field-wrapper">
                <i className="fa-solid fa-lock"></i>
                <input 
                  type="password" 
                  id="confirmPassword" 
                  placeholder="Re-enter password" 
                  required 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting ? 'Registering Admin...' : 'Register Administrator'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already registered? <Link to="/login">Sign in here</Link></p>
          <div className="back-link">
            <Link to="/"><i className="fa-solid fa-arrow-left"></i> Return to Public Site</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
