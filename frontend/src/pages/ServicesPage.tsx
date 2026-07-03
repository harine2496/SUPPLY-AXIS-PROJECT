import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';

export const ServicesPage: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="utility-container" style={{ minHeight: 'calc(100vh - 400px)', paddingTop: '100px' }}>
        <h1 className="utility-title">Our Services & Solutions</h1>
        <p className="utility-meta">Explore the core engine capabilities powering our smart supply chain ecosystem.</p>

        <div className="card-doc" style={{ marginBottom: '40px' }}>
          <h2>1. Inventory Management</h2>
          <p>
            Gain absolute visibility over your physical assets. SupplyAxis offers an intelligent multi-warehouse inventory engine that updates catalog data in real time.
          </p>
          <ul>
            <li><strong>Automated Stock Adjustments:</strong> Add, edit, or remove products instantly with synchronized counts.</li>
            <li><strong>Low-Stock Notifications:</strong> Receive immediate visual alerts and notification warnings before essential items sell out.</li>
            <li><strong>Detailed Product Filtering:</strong> Search products by SKU codes, categories, warehouses, or price tags.</li>
          </ul>
        </div>

        <div className="card-doc" style={{ marginBottom: '40px' }}>
          <h2>2. Warehouse Control & Management</h2>
          <p>
            Strategically map managers to key logistics hubs and monitor fill levels with modern telemetry meters.
          </p>
          <ul>
            <li><strong>Occupancy Gauges:</strong> Real-time fill alerts. Gages dynamically change color from green (optimal) to red (high capacity).</li>
            <li><strong>Manager Mapping:</strong> Assign active floor managers to specific warehouse zones to streamline task ownership.</li>
            <li><strong>Zone Customization:</strong> Configure exact physical volumes, street addresses, and contact profiles for each hub.</li>
          </ul>
        </div>

        <div className="card-doc" style={{ marginBottom: '40px' }}>
          <h2>3. Logistics Analytics & Reporting</h2>
          <p>
            Translate raw warehousing and inventory logs into actionable data points to scale business efficiency.
          </p>
          <ul>
            <li><strong>CSV Exporters:</strong> Download full snapshot inventories in CSV formats to load directly into Excel or Google Sheets.</li>
            <li><strong>Supplier Performance Indicators:</strong> Track response turnarounds and log supplier contacts.</li>
            <li><strong>Dynamic Dashboards:</strong> Modern visualizations detailing total deliveries, delivery speed percentages, and active SKU numbers.</li>
          </ul>
        </div>
      </div>
      <Footer />
    </>
  );
};
