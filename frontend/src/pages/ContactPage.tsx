import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { API_URL } from '../context/AuthContext';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !service || !message) {
      alert('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/contacts/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          company: company || 'N/A',
          service,
          message,
        }),
      });

      if (res.ok) {
        alert(`Thank you, ${name}! Your inquiry about "${service}" has been received. Our team will contact you shortly.`);
        setName('');
        setEmail('');
        setCompany('');
        setService('');
        setMessage('');
      } else {
        const errData = await res.json();
        alert(errData.message || 'Failed to submit message. Please try again.');
      }
    } catch (err) {
      console.error('Contact submit error:', err);
      alert('Failed to connect to backend server. Please check if backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div style={{ height: '80px' }}></div>
      <section className="contact-section">
        <div className="contact-container">
          <div className="contact-info">
            <h1>Get In Touch</h1>
            <p>Have questions about inventory synchronization, warehouse setups, or logistics reporting? Submit a request and our support desk will contact you within 24 hours.</p>

            <div className="info-box">
              <i className="fa-solid fa-location-dot"></i>
              <p>Coimbatore, Tamil Nadu, India</p>
            </div>

            <div className="info-box">
              <i className="fa-solid fa-envelope"></i>
              <p>support@supplyaxis.com</p>
            </div>

            <div className="info-box">
              <i className="fa-solid fa-phone"></i>
              <p>+91 98765 43210</p>
            </div>
          </div>

          <div className="contact-form">
            <h2>Send a Message</h2>
            <form onSubmit={handleSubmit}>
              <div className="row">
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <input
                type="text"
                placeholder="Company Name"
                value={company}
                onChange={e => setCompany(e.target.value)}
              />

              <select
                required
                value={service}
                onChange={e => setService(e.target.value)}
              >
                <option value="">Select Service Area</option>
                <option value="Inventory Management">Inventory Management</option>
                <option value="Warehouse Control">Warehouse Control</option>
                <option value="Logistics Analytics">Logistics & Analytics</option>
              </select>

              <textarea
                rows={5}
                placeholder="Your Message / Inquiries"
                required
                value={message}
                onChange={e => setMessage(e.target.value)}
              ></textarea>

              <button type="submit" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Map */}
      <section className="map">
        <iframe
          src="https://maps.google.com/maps?q=coimbatore&t=&z=13&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="300"
          style={{ border: 0 }}
          allowFullScreen={true}
          loading="lazy"
        ></iframe>
      </section>
      <Footer />
    </>
  );
};
