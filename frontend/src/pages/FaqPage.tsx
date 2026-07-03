import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

interface FaqItem {
  question: string;
  answer: string;
  keywords: string;
}

export const FaqPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const faqs: FaqItem[] = [
    {
      question: 'How do I add a new product to my inventory?',
      answer: 'To add a product, log in to the system, navigate to the Inventory page from the dashboard sidebar, and click the Add Product button at the top right. Fill out the Product Name, unique SKU, Category, designated Warehouse, Stock quantity, Unit Price, and Reorder Point limits in the modal form, then click save. The list will sync automatically.',
      keywords: 'how to add product inventory sku details create'
    },
    {
      question: 'What does the "Low Stock" warning mean?',
      answer: 'When the current stock level of a product drops to or below the configured Reorder Point, the system triggers a warning status. The product will be flagged with a yellow status indicator in the inventory table, and a notification will appear in the bell dropdown at the top right of your dashboard screen.',
      keywords: 'low stock alert reorder point notification yellow warning red'
    },
    {
      question: 'Can I export inventory data reports?',
      answer: 'Yes. Open the Reports tab in your dashboard sidebar. At the top of the reporting view, click the Export CSV button. The system will immediately package all current local inventory details into a downloadable CSV file compatible with Excel, Google Sheets, or LibreOffice.',
      keywords: 'how to export data report print excel csv csv download sheets'
    },
    {
      question: 'Where is my application data stored?',
      answer: 'This system utilizes a secure backend REST API configured to a database (SQLite by default). All user registrations, products, warehouses, supplier relations, activity logs, and contact inquiries are safely stored in the server database, allowing real-time multi-user operations.',
      keywords: 'security login admin credentials change database sqlite pg mysql server'
    },
    {
      question: 'How is warehouse occupancy calculated?',
      answer: 'Warehouse capacity is represented as a percentage of total volume capacity. You can update this on the Warehouses page. If the occupancy is above 80%, the progress gauge turns red to indicate a high-fill state. If below 40%, it indicates a low-fill state (green).',
      keywords: 'warehouse capacity manage occupancy volume full'
    }
  ];

  const filteredFaqs = faqs.filter(
    f =>
      f.question.toLowerCase().includes(search.toLowerCase()) ||
      f.answer.toLowerCase().includes(search.toLowerCase()) ||
      f.keywords.toLowerCase().includes(search.toLowerCase())
  );

  const toggleExpand = (idx: number) => {
    if (expandedIndex === idx) {
      setExpandedIndex(null);
    } else {
      setExpandedIndex(idx);
    }
  };

  return (
    <>
      <Navbar />
      <div className="utility-container" style={{ minHeight: 'calc(100vh - 400px)', paddingTop: '100px' }}>
        <h1 className="utility-title">Frequently Asked Questions</h1>
        <p className="utility-meta">Find answers to general questions about SupplyAxis settings, configurations, and tools.</p>

        {/* Search Bar */}
        <div className="faq-search-wrapper">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            className="faq-search-input"
            placeholder="Search questions or keywords..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* FAQ Accordion */}
        <div className="faq-accordion" id="faqAccordion">
          {filteredFaqs.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
              No matching questions found. Try searching for other keywords like "inventory", "alert", or "warehouse".
            </p>
          ) : (
            filteredFaqs.map((faq, idx) => (
              <div className={`faq-item ${expandedIndex === idx ? 'active' : ''}`} key={idx}>
                <div className="faq-question" onClick={() => toggleExpand(idx)}>
                  <span>{faq.question}</span>
                  <i className="fa-solid fa-chevron-down"></i>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};