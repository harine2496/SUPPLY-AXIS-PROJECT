import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const TermsPage: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="utility-container" style={{ minHeight: 'calc(100vh - 400px)', paddingTop: '100px', paddingBottom: '50px' }}>
        <h1 className="utility-title">Terms of Service</h1>
        <p className="utility-meta">Last Updated: June 30, 2026</p>
        <div style={{ color: 'var(--text-primary)', lineHeight: '1.6', fontSize: '15px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '800px', margin: '0 auto', textAlign: 'justify' }}>
          <p>
            Welcome to SupplyAxis. These Terms of Service outline the rules and regulations for the use of SupplyAxis's Smart Supply Chain Platform.
          </p>
          <p>
            By accessing this platform, we assume you accept these terms and conditions in full. Do not continue to use SupplyAxis if you do not agree to take all of the terms and conditions stated on this page.
          </p>
          <h2>License</h2>
          <p>
            Unless otherwise stated, SupplyAxis and/or its licensors own the intellectual property rights for all material on SupplyAxis. All intellectual property rights are reserved. You may access this from SupplyAxis for your own personal use subjected to restrictions set in these terms and conditions.
          </p>
          <h2>User Account</h2>
          <p>
            To access certain features of the platform, you must create a user account. You are responsible for maintaining the confidentiality of your username, password, and session tokens. You agree to accept responsibility for all activities that occur under your account.
          </p>
          <h2>Liability</h2>
          <p>
            SupplyAxis will not be held liable for any data loss, server downtime, or inventory inaccuracies due to cache mismatch or database issues. The software is provided "as is" without warranty of any kind.
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};
