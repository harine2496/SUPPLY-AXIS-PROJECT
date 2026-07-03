import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  date: string;
}
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  warehouse: string;
  stock: number;
  price: number;
}

interface Warehouse {
  id: string;
  name: string;
  occupancy: number;
  capacity: number;
}

interface Supplier {
  id: string;
  rating: number;
  status: string;
}

export const ReportsPage: React.FC = () => {
  const { apiFetch, theme, user, signup } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [printDate, setPrintDate] = useState('');

  // Operator Form States
  const [opName, setOpName] = useState('');
  const [opEmail, setOpEmail] = useState('');
  const [opUsername, setOpUsername] = useState('');
  const [opPassword, setOpPassword] = useState('');
  const [opError, setOpError] = useState('');
  const [opSuccess, setOpSuccess] = useState('');
  const [opSubmitting, setOpSubmitting] = useState(false);

  if (user && !user.is_staff) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleCreateOperator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opName || !opEmail || !opUsername || !opPassword) {
      setOpError('Please fill in all fields.');
      return;
    }
    setOpError('');
    setOpSuccess('');
    setOpSubmitting(true);
    try {
      const res = await signup(opName, opEmail, opUsername, opPassword, false);
      setOpSubmitting(false);
      if (res.success) {
        setOpSuccess(`Successfully created standard operator account for "${opUsername}"!`);
        setOpName('');
        setOpEmail('');
        setOpUsername('');
        setOpPassword('');
      } else {
        setOpError(res.message || 'Failed to create operator.');
      }
    } catch (err: any) {
      setOpSubmitting(false);
      setOpError(err.message || 'Error occurred during operator creation.');
    }
  };

  const fetchData = async () => {
    try {
      const [prodsData, whsData, supsData, contactsData] = await Promise.all([
        apiFetch('/products/'),
        apiFetch('/warehouses/'),
        apiFetch('/suppliers/'),
        apiFetch('/contacts/'),
      ]);
      setProducts(prodsData);
      setWarehouses(whsData);
      setSuppliers(supsData);
      setContacts(contactsData);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load reports data:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    setPrintDate(new Date().toLocaleString('en-IN'));
  }, [apiFetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Calculations
  const getInventoryMetrics = () => {
    let totalVal = 0;
    let maxPrice = 0;
    products.forEach(p => {
      totalVal += p.stock * p.price;
      if (p.price > maxPrice) maxPrice = p.price;
    });
    const avgPrice = products.length > 0 ? products.reduce((acc, p) => acc + p.price, 0) / products.length : 0;

    return { totalVal, avgPrice, maxPrice };
  };

  const getWarehouseMetrics = () => {
    const avgOcc = warehouses.length > 0 ? warehouses.reduce((acc, w) => acc + Number(w.occupancy), 0) / warehouses.length : 0;
    const crowdedCount = warehouses.filter(w => Number(w.occupancy) > 80).length;

    return { avgOcc, totalCount: warehouses.length, crowdedCount };
  };

  const getSupplierMetrics = () => {
    const avgRating = suppliers.length > 0 ? suppliers.reduce((acc, s) => acc + Number(s.rating), 0) / suppliers.length : 0.0;
    const activeCount = suppliers.filter(s => s.status === 'Active').length;

    return { totalCount: suppliers.length, avgRating, activeCount };
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  // Chart configs
  const getQtyChartData = () => {
    const categoriesQty: Record<string, number> = {};
    products.forEach(p => {
      if (!categoriesQty[p.category]) categoriesQty[p.category] = 0;
      categoriesQty[p.category] += p.stock;
    });

    return {
      labels: Object.keys(categoriesQty),
      datasets: [
        {
          label: 'Total Stock Qty',
          data: Object.values(categoriesQty),
          backgroundColor: 'rgba(37, 99, 235, 0.75)',
          borderColor: 'var(--primary)',
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    };
  };

  const getCapacityChartData = () => {
    return {
      labels: warehouses.map(w => w.name),
      datasets: [
        {
          label: 'Max Volume Capacity',
          data: warehouses.map(w => w.capacity),
          backgroundColor: 'rgba(16, 185, 129, 0.75)',
          borderColor: 'var(--success)',
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        ticks: { color: theme === 'dark' ? '#f8fafc' : '#0f172a' },
        grid: { color: theme === 'dark' ? '#1e293b' : '#e2e8f0' },
      },
      y: {
        ticks: { color: theme === 'dark' ? '#f8fafc' : '#0f172a' },
        grid: { color: theme === 'dark' ? '#1e293b' : '#e2e8f0' },
      },
    },
  };

  // CSV Export
  const exportInventoryToCSV = () => {
    if (products.length === 0) {
      alert('Inventory is empty. Nothing to export.');
      return;
    }

    const headers = ['ID', 'SKU', 'Product Name', 'Category', 'Warehouse', 'Stock', 'Unit Price', 'Total Valuation'];
    const rows = products.map(p => [
      p.id,
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      p.category,
      `"${p.warehouse.replace(/"/g, '""')}"`,
      p.stock,
      p.price,
      (p.stock * p.price).toFixed(2),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SupplyAxis_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="dashboard-body">
        <Sidebar showOnMobile={sidebarOpen} />
        <main className="main-panel">
          <Topbar title="Reports & Analytics" onToggleSidebar={toggleSidebar} />
          <div className="content-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="spinner"><i className="fa-solid fa-compass fa-spin" style={{ fontSize: '32px', color: 'var(--primary)' }}></i></div>
          </div>
        </main>
      </div>
    );
  }

  const { totalVal, avgPrice, maxPrice } = getInventoryMetrics();
  const { avgOcc, totalCount: totalWh, crowdedCount } = getWarehouseMetrics();
  const { totalCount: totalSup, avgRating, activeCount } = getSupplierMetrics();

  return (
    <div className="dashboard-body">
      <Sidebar showOnMobile={sidebarOpen} />
      <main className="main-panel">
        <Topbar title="Reports & Analytics" onToggleSidebar={toggleSidebar} />

        <div className="content-wrapper">
          {/* Print Header */}
          <div className="print-only-header" style={{ display: 'none' }}>
            <h2>SupplyAxis Business Operations Report</h2>
            <p>Generated on: {printDate} | System Administrator</p>
          </div>

          {/* Controls Bar */}
          <div className="controls-bar">
            <div>
              <h2 style={{ fontSize: '15px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Operational reports and exports.
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <button className="btn-secondary" onClick={() => window.print()}>
                <i className="fa-solid fa-print"></i> Print Document
              </button>
              <button className="btn-primary" onClick={exportInventoryToCSV}>
                <i className="fa-solid fa-file-csv"></i> Export CSV
              </button>
            </div>
          </div>

          {/* Analytics Summary Widgets */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '24px',
              marginBottom: '32px',
            }}
          >
            <div className="panel-card">
              <div className="panel-header">
                <h2>Inventory Value Overview</h2>
                <i className="fa-solid fa-sack-dollar text-success"></i>
              </div>
              <ul className="stat-list" style={{ listStyle: 'none', padding: 0 }}>
                <div style={{ height: '10px' }}></div>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Total Asset Value</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{formatCurrency(totalVal)}</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Average Asset Price</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{formatCurrency(avgPrice)}</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Highest Item Cost</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{formatCurrency(maxPrice)}</span>
                </li>
              </ul>
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>Warehouse Metrics</h2>
                <i className="fa-solid fa-warehouse text-primary"></i>
              </div>
              <ul className="stat-list" style={{ listStyle: 'none', padding: 0 }}>
                <div style={{ height: '10px' }}></div>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Average Occupancy Rate</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{Math.round(avgOcc)}%</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Total Warehouse Units</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{totalWh}</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Crowded Hubs (&gt;80%)</span>
                  <span className="stat-value text-danger" style={{ fontWeight: 700 }}>{crowdedCount}</span>
                </li>
              </ul>
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>Partner & Contacts Summary</h2>
                <i className="fa-solid fa-handshake text-warning"></i>
              </div>
              <ul className="stat-list" style={{ listStyle: 'none', padding: 0 }}>
                <div style={{ height: '10px' }}></div>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Total Partners</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{totalSup}</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-color)', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Average Rating Score</span>
                  <span className="stat-value" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{avgRating.toFixed(1)}</span>
                </li>
                <li className="stat-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: '14px' }}>
                  <span className="stat-label" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Active Suppliers</span>
                  <span className="stat-value text-success" style={{ fontWeight: 700 }}>{activeCount}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Double Chart Visualizer Layout */}
          <div
            className="charts-report-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: window.innerWidth <= 991 ? '1fr' : '1fr 1fr',
              gap: '24px',
              marginBottom: '32px',
            }}
          >
            <div className="panel-card">
              <div className="panel-header">
                <h2>Stock Quantity by Category</h2>
                <i className="fa-solid fa-chart-bar text-secondary"></i>
              </div>
              <div className="chart-container">
                <Bar data={getQtyChartData()} options={chartOptions} />
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <h2>Warehouse Capacities (Max Units)</h2>
                <i className="fa-solid fa-chart-column text-secondary"></i>
              </div>
              <div className="chart-container">
                <Bar data={getCapacityChartData()} options={chartOptions} />
              </div>
            </div>
          </div>

          {/* Bottom Datatable details */}
          <div className="panel-card">
            <div className="panel-header">
              <h2>Master Inventory Audit Log</h2>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Verify all SKUs currently on ledger
              </span>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU Code</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Warehouse Location</th>
                    <th>Stock</th>
                    <th>Unit Price</th>
                    <th>Total Valuation</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No products logged.
                      </td>
                    </tr>
                  ) : (
                    products.map(p => (
                      <tr key={p.id}>
                        <td>
                          <strong>{p.sku}</strong>
                        </td>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{p.warehouse}</td>
                        <td>{p.stock}</td>
                        <td>{formatCurrency(p.price)}</td>
                        <td>
                          <strong>{formatCurrency(p.stock * p.price)}</strong>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Two-Column Admin Utility Grid: Create Operator + Customer Inquiries */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '24px' }}>
            {/* Create System Operator Form */}
            <div className="panel-card">
              <div className="panel-header">
                <h2>Create System Operator Account</h2>
                <i className="fa-solid fa-user-plus text-primary"></i>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Only administrators can provision credentials for standard floor operators.
              </p>

              {opError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '12px', marginBottom: '16px', color: 'var(--danger)', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <i className="fa-solid fa-triangle-exclamation"></i>
                  <span>{opError}</span>
                </div>
              )}

              {opSuccess && (
                <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', borderRadius: '8px', padding: '12px', marginBottom: '16px', color: '#10b981', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <i className="fa-solid fa-circle-check"></i>
                  <span>{opSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreateOperator}>
                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="opName" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Full Operator Name</label>
                  <input 
                    type="text" 
                    id="opName" 
                    placeholder="e.g. Rajesh Kumar" 
                    required 
                    value={opName}
                    onChange={e => setOpName(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)' }}
                  />
                </div>

                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="opEmail" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Email Address</label>
                  <input 
                    type="email" 
                    id="opEmail" 
                    placeholder="name@company.com" 
                    required 
                    value={opEmail}
                    onChange={e => setOpEmail(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)' }}
                  />
                </div>

                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="opUsername" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Username</label>
                  <input 
                    type="text" 
                    id="opUsername" 
                    placeholder="e.g. rajesh01" 
                    required 
                    value={opUsername}
                    onChange={e => setOpUsername(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)' }}
                  />
                </div>

                <div className="input-group" style={{ marginBottom: '20px' }}>
                  <label htmlFor="opPassword" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Operator Password</label>
                  <input 
                    type="password" 
                    id="opPassword" 
                    placeholder="Minimum 6 characters" 
                    required 
                    value={opPassword}
                    onChange={e => setOpPassword(e.target.value)}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-body)', color: 'var(--text-primary)' }}
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', padding: '12px' }} disabled={opSubmitting}>
                  {opSubmitting ? 'Creating Operator...' : 'Create Operator'}
                </button>
              </form>
            </div>

            {/* Customer Inquiries Table */}
            <div className="panel-card">
              <div className="panel-header">
                <h2>Customer Inquiries Log</h2>
                <i className="fa-solid fa-inbox text-secondary"></i>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                View and manage incoming queries submitted via the public contact forms.
              </p>

              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Sender</th>
                      <th>Email</th>
                      <th>Company</th>
                      <th>Service Area</th>
                      <th>Message Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contacts.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                          No customer queries logged in the system.
                        </td>
                      </tr>
                    ) : (
                      contacts.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.date}</strong></td>
                          <td>{c.name}</td>
                          <td><a href={`mailto:${c.email}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>{c.email}</a></td>
                          <td>{c.company || 'N/A'}</td>
                          <td><span className="badge-status active">{c.service}</span></td>
                          <td style={{ maxWidth: '280px', whiteSpace: 'normal', wordBreak: 'break-word', fontSize: '13px', color: 'var(--text-secondary)' }}>{c.message}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
