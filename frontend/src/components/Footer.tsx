import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer>
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src="/logo.png" alt="SupplyAxis Logo" />
            <span>SupplyAxis</span>
          </Link>
          <p>Connecting hubs, tracking assets, and delivering supply chain clarity on a single, responsive platform.</p>
        </div>

        <div className="footer-links-col">
          <h4>Platform</h4>
          <ul className="footer-links">
            <li><Link to="/login">Operator Login</Link></li>
            <li><Link to="/admin-login">Admin Login</Link></li>
            <li><Link to="/faq">FAQ Helpdesk</Link></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h4>Legal</h4>
          <ul className="footer-links">
            <li><Link to="/privacy">Privacy Policy</Link></li>
            <li><Link to="/terms">Terms of Service</Link></li>
          </ul>
        </div>

        <div className="footer-links-col">
          <h4>Connect</h4>
          <div className="social-links">
            <a href="#"><i className="fa-brands fa-x-twitter"></i></a>
            <a href="#"><i className="fa-brands fa-linkedin-in"></i></a>
            <a href="#"><i className="fa-brands fa-github"></i></a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-contact">
          &copy; 2026 SupplyAxis. All rights reserved.<br />
          Email: support@supplyaxis.com | Tel: +91 98765 43210
        </div>
        <div>
          Coimbatore, TN, India
        </div>
      </div>
    </footer>
  );
};
