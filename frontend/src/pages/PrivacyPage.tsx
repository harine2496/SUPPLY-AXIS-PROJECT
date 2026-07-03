import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const PrivacyPage: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="utility-container" style={{ minHeight: 'calc(100vh - 400px)', paddingTop: '100px', paddingBottom: '50px' }}>
        <h1 className="utility-title">Privacy Policy</h1>
        <p className="utility-meta">Last Updated: June 30, 2026</p>
        <div style={{ color: 'var(--text-primary)', lineHeight: '1.6', fontSize: '15px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '800px', margin: '0 auto', textAlign: 'justify' }}>
          <p>
            At SupplyAxis, accessible from supplyaxis.com, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by SupplyAxis and how we use it.
          </p>
          <h2>Information We Collect</h2>
          <p>
            The personal information that you are asked to provide, and the reasons why you are asked to provide it, will be made clear to you at the point we ask you to provide your personal information.
          </p>
          <p>
            If you register for an Account, we may ask for your contact information, including items such as name, company name, address, email address, and telephone number.
          </p>
          <h2>How We Use Your Information</h2>
          <p>We use the information we collect in various ways, including to:</p>
          <ul style={{ paddingLeft: '20px' }}>
            <li>Provide, operate, and maintain our platform</li>
            <li>Improve, personalize, and expand our platform</li>
            <li>Understand and analyze how you use our platform</li>
            <li>Develop new products, services, features, and functionality</li>
            <li>Communicate with you, either directly or through one of our partners, for customer service, updates, and other information</li>
          </ul>
          <h2>Security</h2>
          <p>
            We take the security of your data seriously. Your information is securely stored inside database environments protected by industry-standard access tokens and passwords.
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};
