import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, logout, theme, toggleTheme } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setSubmitting(true);

    const result = await login(username, password);
    setSubmitting(false);

    if (result.success) {
      const loggedUser = localStorage.getItem('sa_logged_in_user');
      if (loggedUser) {
        const parsedUser = JSON.parse(loggedUser);
        if (!parsedUser.is_staff) {
          // It's a standard user! Block access
          await logout();
          setError('Access Denied: Standard operators cannot access the Admin portal.');
          return;
        }
      }
      navigate(from);
    } else {
      setError(result.message || 'Invalid username or password');
    }
  };

  return (
    <div className="login-wrapper">
      {/* Dynamic Background Grid Lines */}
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

      {/* Auth Panel */}
      <div className="auth-card" style={{ border: '2px solid var(--primary)' }}>
        <div className="auth-header">
          <Link to="/" className="auth-logo">
            <img src="/logo.png" alt="SupplyAxis Logo" />
            <span>SupplyAxis</span>
          </Link>
          <h2>System Admin Control</h2>
          <p style={{ color: 'var(--primary)' }}>Authorization gate for verified system administrators</p>
        </div>

        {error && (
          <div className="auth-error-badge">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Admin Username</label>
            <div className="input-field-wrapper">
              <i className="fa-solid fa-user-shield"></i>
              <input 
                type="text" 
                id="username" 
                placeholder="Enter admin username" 
                required 
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Security Password</label>
            <div className="input-field-wrapper">
              <i className="fa-solid fa-lock"></i>
              <input 
                type="password" 
                id="password" 
                placeholder="Enter password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={submitting}>
            {submitting ? 'Verifying Admin...' : 'Authorize Admin Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Standard Operator? <Link to="/login" style={{ color: 'var(--secondary)' }}>Access Operator Portal</Link></p>
          <p>New operator? <Link to="/signup">Register new account</Link></p>
          <div className="back-link">
            <Link to="/"><i className="fa-solid fa-arrow-left"></i> Return to Public Site</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
