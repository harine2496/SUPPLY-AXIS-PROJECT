import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [counts, setCounts] = useState({
    orders: 0,
    suppliers: 0,
    deliveryRate: 0,
    warehouses: 0,
    skus: 0
  });

  const statsSectionRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const slides = [
    '/banner1.png',
    '/banner4.png',
    '/banner6.png'
  ];

  // Auto Slider
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(slideInterval);
  }, [slides.length]);

  // Show Popup on Load
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Stats Counter Animation
  useEffect(() => {
    const targets = {
      orders: 2500,
      suppliers: 150,
      deliveryRate: 98,
      warehouses: 45,
      skus: 1000
    };

    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          let step = 0;
          const duration = 80; // duration in animation frames
          const interval = setInterval(() => {
            step++;
            setCounts({
              orders: Math.min(Math.ceil((targets.orders / duration) * step), targets.orders),
              suppliers: Math.min(Math.ceil((targets.suppliers / duration) * step), targets.suppliers),
              deliveryRate: Math.min(Math.ceil((targets.deliveryRate / duration) * step), targets.deliveryRate),
              warehouses: Math.min(Math.ceil((targets.warehouses / duration) * step), targets.warehouses),
              skus: Math.min(Math.ceil((targets.skus / duration) * step), targets.skus)
            });

            if (step >= duration) {
              clearInterval(interval);
            }
          }, 16); // ~60fps
          
          if (statsSectionRef.current) {
            observerRef.current?.unobserve(statsSectionRef.current);
          }
        }
      });
    }, { threshold: 0.2 });

    if (statsSectionRef.current) {
      observerRef.current.observe(statsSectionRef.current);
    }

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  // Custom Cursor
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorHover, setCursorHover] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseEnter = () => setCursorHover(true);
    const handleMouseLeave = () => setCursorHover(false);

    document.addEventListener('mousemove', handleMouseMove);
    
    // Attach hover listener to interactive elements
    const interactives = document.querySelectorAll('a, button, .card, select, input, textarea');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      interactives.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  const handleActionClick = (targetPath: string = '/dashboard') => {
    navigate('/login', { state: { from: { pathname: targetPath } } });
  };

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formService, setFormService] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  // FAQ state
  const [faqExpandedIndex, setFaqExpandedIndex] = useState<number | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formEmail || !formService || !formMessage) {
      alert('Please fill in all fields.');
      return;
    }
    setFormSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/contacts/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          company: 'N/A',
          service: formService,
          message: formMessage
        })
      });
      if (res.ok) {
        alert(`Thank you, ${formName}! Your inquiry about "${formService}" has been received. Our team will contact you shortly.`);
        setFormName('');
        setFormEmail('');
        setFormService('');
        setFormMessage('');
      } else {
        const errData = await res.json();
        alert(errData.message || 'Failed to submit inquiry. Please try again.');
      }
    } catch (err) {
      console.error('Landing page form submit error:', err);
      alert('Failed to connect to backend server. Please verify if backend is running.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const toggleFaq = (idx: number) => {
    setFaqExpandedIndex(prev => (prev === idx ? null : idx));
  };

  return (
    <>
      {/* Custom Cursor */}
      <div 
        className={`cursor ${cursorHover ? 'cursor-hover' : ''}`} 
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}
      ></div>

      {/* Popup */}
      {showPopup && (
        <div className="popup active" id="popup">
          <div className="popup-content">
            <h2>Welcome to SupplyAxis</h2>
            <p>Experience the next generation of smart supply chain & inventory management. Monitor, track, and optimize with ease.</p>
            <button id="closePopup" onClick={() => setShowPopup(false)}>Explore Platform</button>
          </div>
        </div>
      )}

      <Navbar />

      {/* ================= DIVISION 1: HERO BANNER SLIDER ================= */}
      <section className="banner" id="home">
        {slides.map((img, idx) => (
          <div className={`slide ${idx === currentSlide ? 'active' : ''}`} key={idx}>
            <img src={img} alt={`Logistics Banner ${idx + 1}`} />
          </div>
        ))}

        <div className="banner-content">
          <h1>Smart Supply Chain Solutions</h1>
          <p>Manage raw assets, distribution warehouses, and multi-tier logistics with real-time analytics, automated restocks, and custom dashboards.</p>
          <button id="bannerBtn" onClick={() => handleActionClick('/dashboard')}>
            Explore Dashboard
          </button>
        </div>
      </section>



      {/* ================= DIVISION 3: CORE OFFERINGS / SERVICES ================= */}
      <section className="cards-section" id="services">
        <h2>Our Core Offerings</h2>
        <p className="section-subtitle">Accelerate performance and optimize overheads with our cloud-integrated modules.</p>

        <div className="cards">
          <div className="card" onClick={() => handleActionClick('/inventory')}>
            <i className="fa-solid fa-box"></i>
            <h3>Inventory Management</h3>
            <p>Track multi-warehouse inventory levels, manage stock inputs, and configure low-stock alerts dynamically.</p>
          </div>

          <div className="card" onClick={() => handleActionClick('/warehouses')}>
            <i className="fa-solid fa-warehouse"></i>
            <h3>Warehouse Control</h3>
            <p>Monitor warehouse volume utilization with interactive capacity gauges and map managers to hubs.</p>
          </div>

          <div className="card" onClick={() => handleActionClick('/reports')}>
            <i className="fa-solid fa-chart-line"></i>
            <h3>Logistics & Analytics</h3>
            <p>Generate detailed performance statistics, download CSV reports, and forecast supplier turnarounds.</p>
          </div>
        </div>
      </section>

      {/* ================= DIVISION 4: ABOUT PLATFORM ================= */}
      <section className="about-platform" id="about">
        <h2>About SupplyAxis</h2>
        <p className="section-subtitle">A state-of-the-art enterprise ecosystem designed for complete operations visibility.</p>
        
        <div className="about-grid">
          <div className="about-item">
            <i className="fa-solid fa-bolt"></i>
            <h3>Real-time Sync</h3>
            <p>Your backend database updates instantly as shipments move. Access up-to-the-minute reports on any device.</p>
          </div>
          <div className="about-item">
            <i className="fa-solid fa-shield-halved"></i>
            <h3>Offline Capable Storage</h3>
            <p>Built with SQLite backend redundancy, safeguarding business logs, supplier information, and inventory transactions offline.</p>
          </div>
          <div className="about-item">
            <i className="fa-solid fa-bell"></i>
            <h3>Instant Reorder Alerts</h3>
            <p>Never run out of key SKUs. Smart warning filters notify designated warehouse managers when stock levels drop below reorder margins.</p>
          </div>
        </div>
      </section>

      {/* ================= DIVISION 5: ONBOARDING WORKFLOW ================= */}
      <section className="workflow-section" id="workflow">
        <h2>How It Works</h2>
        <p className="section-subtitle">Get started with our system in three easy steps.</p>
        
        <div className="workflow-steps">
          <div className="workflow-step">
            <div className="step-num">1</div>
            <h3>Connect Inventory</h3>
            <p>Register your warehouses, configure low stock thresholds, and map active supplier lists to automate inbound flow.</p>
          </div>
          <div className="workflow-step">
            <div className="step-num">2</div>
            <h3>Configure Alerts</h3>
            <p>Set custom notification rules so managers and supply operators get pinged before critical stock depletion events occur.</p>
          </div>
          <div className="workflow-step">
            <div className="step-num">3</div>
            <h3>Optimize & Scale</h3>
            <p>Analyze performance indexes using our responsive chart dashboards. Export data reports in CSV with a single click.</p>
          </div>
        </div>
      </section>

      {/* ================= DIVISION 6: MAP & INQUIRY FORM ================= */}
      <section className="map-form-section" id="contact" style={{ paddingTop: '80px' }}>
        <div className="map-form-container">
          <div className="map-half">
            <iframe
              src="https://maps.google.com/maps?q=coimbatore&t=&z=13&ie=UTF8&iwloc=&output=embed"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              title="SupplyAxis Coimbatore Head Office Map"
            ></iframe>
          </div>

          <div className="form-half">
            <h2>Send an Inquiry</h2>
            <p className="subtitle">Have questions? Fill out the form below, and our support team will reach out directly.</p>
            <form onSubmit={handleFormSubmit}>
              <div className="form-row">
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={formEmail}
                  onChange={e => setFormEmail(e.target.value)}
                />
              </div>

              <select
                required
                value={formService}
                onChange={e => setFormService(e.target.value)}
              >
                <option value="">Select Service Area</option>
                <option value="Inventory Management">Inventory Management</option>
                <option value="Warehouse Control">Warehouse Control</option>
                <option value="Logistics Analytics">Logistics & Analytics</option>
              </select>

              <textarea
                rows={4}
                placeholder="Write your message here..."
                required
                value={formMessage}
                onChange={e => setFormMessage(e.target.value)}
              ></textarea>

              <button type="submit" disabled={formSubmitting}>
                {formSubmitting ? 'Submitting...' : 'Send Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================= DIVISION 6: COUNTERS STATS ================= */}
      <section className="stats" id="stats" ref={statsSectionRef} style={{ marginTop: '0', marginBottom: '50px' }}>
        <div className="counter-box">
          <h2 className="counter">{counts.orders}{counts.orders === 2500 ? '+' : ''}</h2>
          <p>Orders Delivered</p>
        </div>

        <div className="counter-box">
          <h2 className="counter">{counts.suppliers}{counts.suppliers === 150 ? '+' : ''}</h2>
          <p>Suppliers Integrated</p>
        </div>

        <div className="counter-box">
          <h2 className="counter">{counts.deliveryRate}%</h2>
          <p>Delivery Rate %</p>
        </div>

        <div className="counter-box">
          <h2 className="counter">{counts.warehouses}{counts.warehouses === 45 ? '+' : ''}</h2>
          <p>Warehouses Connected</p>
        </div>

        <div className="counter-box">
          <h2 className="counter">{counts.skus}{counts.skus === 1000 ? '+' : ''}</h2>
          <p>SKUs Managed</p>
        </div>
      </section>

      {/* ================= OFFICES SECTION ================= */}
      <section className="offices-section" id="offices">
        <div className="section-header-centered">
          <span className="overline">Where We Work</span>
          <h2>Offices across India</h2>
          <p className="subtitle-centered">Four locations. One team. Closer to every supply chain we orchestrate.</p>
        </div>

        <div className="offices-grid">
          <div className="office-card">
            <span className="office-tag hq"><i className="fa-solid fa-building-circle-check"></i> Headquarters</span>
            <h3>Coimbatore</h3>
            <p>SupplyAxis Hub, 1st Floor</p>
            <p>Avinashi Road, Peelamedu</p>
            <p className="state-zip">Coimbatore, Tamil Nadu 641004</p>
          </div>

          <div className="office-card">
            <span className="office-tag regional"><i className="fa-solid fa-location-dot"></i> Regional Office</span>
            <h3>Gurugram</h3>
            <p>6th Floor, Suncity Success Tower</p>
            <p>Golf Course Ext Rd, Sector 65</p>
            <p className="state-zip">Gurugram, Haryana 122005</p>
          </div>

          <div className="office-card">
            <span className="office-tag regional"><i className="fa-solid fa-location-dot"></i> Regional Office</span>
            <h3>Mumbai</h3>
            <p>4th Floor, R City Mall, R City</p>
            <p>LBS Road, Ghatkopar West</p>
            <p className="state-zip">Mumbai, Maharashtra 400086</p>
          </div>

          <div className="office-card">
            <span className="office-tag regional"><i className="fa-solid fa-location-dot"></i> Regional Office</span>
            <h3>Chennai</h3>
            <p>KURIOS Software Park</p>
            <p>Opulence, 5th Floor</p>
            <p>Enmovil, Ambattur Industrial Estate</p>
            <p className="state-zip">Chennai, Tamil Nadu 600058</p>
          </div>
        </div>
      </section>

      {/* ================= DIVISION 7: FAQs PREVIEW ================= */}
      <section className="faq-preview-section" id="faq-preview">
        <h2>Got Questions?</h2>
        <p className="section-subtitle">Quick answers to common questions about our platform.</p>
        
        <div className="faq-preview-container">
          <div className="faq-accordion">
            <div className={`faq-item ${faqExpandedIndex === 0 ? 'active' : ''}`}>
              <div className="faq-question" onClick={() => toggleFaq(0)}>
                <span>How do I add a new product to my inventory?</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>To add a product, log in to the system, navigate to the Inventory page from the dashboard sidebar, and click the Add Product button at the top right. Fill out the Product Name, unique SKU, Category, designated Warehouse, Stock quantity, Unit Price, and Reorder Point limits in the modal form, then click save. The list will sync automatically.</p>
              </div>
            </div>

            <div className={`faq-item ${faqExpandedIndex === 1 ? 'active' : ''}`}>
              <div className="faq-question" onClick={() => toggleFaq(1)}>
                <span>What does the "Low Stock" warning mean?</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>When the current stock level of a product drops to or below the configured Reorder Point, the system triggers a warning status. The product will be flagged with a yellow status indicator in the inventory table, and a notification will appear in the bell dropdown at the top right of your dashboard screen.</p>
              </div>
            </div>

            <div className={`faq-item ${faqExpandedIndex === 2 ? 'active' : ''}`}>
              <div className="faq-question" onClick={() => toggleFaq(2)}>
                <span>Can I export inventory data reports?</span>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
              <div className="faq-answer">
                <p>Yes. Open the Reports tab in your dashboard sidebar. At the top of the reporting view, click the Export CSV button. The system will immediately package all current local inventory details into a downloadable CSV file compatible with Excel, Google Sheets, or LibreOffice.</p>
              </div>
            </div>
          </div>
          
          <div className="faq-preview-more">
            <Link to="/faq" className="faq-preview-more-btn">
              View All FAQs <i className="fa-solid fa-arrow-right" style={{ marginLeft: '8px' }}></i>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};
