import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <img src="/logo.png" alt="SupplyAxis Logo" />
        <span>SupplyAxis</span>
      </Link>

      <ul className="nav-links">
        <li>
          <Link to="/" className={isActive('/')}>Home</Link>
        </li>
        <li>
          <Link to="/services" className={isActive('/services')}>Services</Link>
        </li>
        <li>
          <Link to="/statistics" className={isActive('/statistics')}>Statistics</Link>
        </li>
        <li>
          <Link to="/faq" className={isActive('/faq')}>FAQ</Link>
        </li>
        <li>
          <Link to="/contact" className={isActive('/contact')}>Contact</Link>
        </li>
      </ul>

      <div className="nav-actions">
        <button
          id="themeToggleBtn"
          className="action-btn"
          title="Toggle Light/Dark Theme"
          style={{
            borderRadius: '50%',
            border: '1px solid var(--border-color)',
            background: 'none',
            width: '40px',
            height: '40px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
          }}
          onClick={toggleTheme}
        >
          <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
        </button>
        <button id="navBtn" onClick={handleGetStarted}>
          Get Started
        </button>
      </div>
    </nav>
  );
};
