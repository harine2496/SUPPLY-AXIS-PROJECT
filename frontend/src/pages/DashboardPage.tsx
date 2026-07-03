import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../context/AuthContext';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

interface DashboardData {
  metrics: {
    sku_count: number;
    shortage_count: number;
    total_value: number;
    warehouse_count: number;
  };
  activities: Array<{
    id: number;
    time_display: string;
    type: string;
    message: string;
    user: string;
  }>;
  low_stock_products: Array<{
    id: string;
    name: string;
    sku: string;
    category: string;
    warehouse: string;
    stock: number;
    reorder_point: number;
  }>;
  category_chart: Record<string, number>;
}

export const DashboardPage: React.FC = () => {
  const { apiFetch, theme, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      const responseData: DashboardData = await apiFetch('/dashboard/metrics/');
      setData(responseData);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
      setError('Could not connect to backend server. Make sure Django server is running.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [apiFetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getDoughnutData = () => {
    if (!data || !data.category_chart) return null;
    const labels = Object.keys(data.category_chart);
    const chartValues = Object.values(data.category_chart);

    const isDark = theme === 'dark';

    return {
      labels: labels,
      datasets: [
        {
          data: chartValues,
          backgroundColor: [
            'rgba(37, 99, 235, 0.75)',
            'rgba(79, 124, 255, 0.75)',
            'rgba(16, 185, 129, 0.75)',
            'rgba(245, 158, 11, 0.75)',
            'rgba(239, 68, 68, 0.75)',
          ],
          borderColor: isDark ? '#131b2e' : '#ffffff',
          borderWidth: 2,
        },
      ],
    };
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: theme === 'dark' ? '#f8fafc' : '#0f172a',
          font: {
            family: 'Outfit',
            size: 13,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            let label = context.label || '';
            if (label) label += ': ';
            if (context.parsed !== null) {
              label += new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
              }).format(context.parsed);
            }
            return label;
          },
        },
      },
    },
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'stock_update':
        return 'fa-box';
      case 'supplier_add':
        return 'fa-truck';
      case 'warehouse_update':
        return 'fa-warehouse';
      case 'product_add':
        return 'fa-plus';
      case 'login':
        return 'fa-right-to-bracket';
      case 'logout':
        return 'fa-right-from-bracket';
      default:
        return 'fa-circle-info';
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(val);
  };

  if (loading) {
    return (
      <div className="dashboard-body">
        <Sidebar showOnMobile={sidebarOpen} />
        <main className="main-panel">
          <Topbar title="Dashboard Hub" onToggleSidebar={toggleSidebar} />
          <div className="content-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
            <div className="spinner"><i className="fa-solid fa-compass fa-spin" style={{ fontSize: '32px', color: 'var(--primary)' }}></i></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-body">
      <Sidebar showOnMobile={sidebarOpen} />
      <main className="main-panel">
        <Topbar title="Dashboard Hub" onToggleSidebar={toggleSidebar} />

        <div className="content-wrapper">
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', borderRadius: '8px', padding: '16px', marginBottom: '24px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <i className="fa-solid fa-triangle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}

          {data && (
            <>
              {/* Metrics Grid */}
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-info">
                    <h3>Total SKUs</h3>
                    <div className="metric-value" id="skuCount">
                      {data.metrics.sku_count}
                    </div>
                  </div>
                  <div className="metric-icon blue">
                    <i className="fa-solid fa-box"></i>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-info">
                    <h3>Stock Shortages</h3>
                    <div className="metric-value text-danger" id="shortageCount">
                      {data.metrics.shortage_count}
                    </div>
                  </div>
                  <div className="metric-icon red">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-info">
                    <h3>Total Inventory Value</h3>
                    <div className="metric-value" id="totalVal">
                      {formatCurrency(data.metrics.total_value)}
                    </div>
                  </div>
                  <div className="metric-icon green">
                    <i className="fa-solid fa-hand-holding-dollar"></i>
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-info">
                    <h3>Active Warehouses</h3>
                    <div className="metric-value" id="warehouseCount">
                      {data.metrics.warehouse_count}
                    </div>
                  </div>
                  <div className="metric-icon amber">
                    <i className="fa-solid fa-warehouse"></i>
                  </div>
                </div>
              </div>

              {/* Dashboard Analytics Grid */}
              <div className="dashboard-grid" style={{ gridTemplateColumns: user?.is_staff ? '2fr 1fr' : '1fr' }}>
                {/* Left: Chart Panel */}
                <div className="panel-card">
                  <div className="panel-header">
                    <h2>Inventory Value by Category</h2>
                    <i className="fa-solid fa-chart-pie text-secondary"></i>
                  </div>
                  <div className="chart-container">
                    {getDoughnutData() ? (
                      <Doughnut data={getDoughnutData()!} options={doughnutOptions} />
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>No chart data available</div>
                    )}
                  </div>
                </div>

                {/* Right: Recent Activities */}
                {user?.is_staff && (
                  <div className="panel-card">
                    <div className="panel-header">
                      <h2>Recent Activities</h2>
                      <i className="fa-solid fa-clock-rotate-left text-secondary"></i>
                    </div>
                    <div className="activity-list" id="activityLogList">
                      {data.activities.length === 0 ? (
                        <div className="empty-notif">No logged activities.</div>
                      ) : (
                        data.activities.map(act => (
                          <div className="activity-item" key={act.id}>
                            <div className={`activity-badge ${act.type || 'info'}`}>
                              <i className={`fa-solid ${getActivityIcon(act.type)}`}></i>
                            </div>
                            <div className="activity-body">
                              <div className="activity-text">{act.message}</div>
                              <div className="activity-time">
                                {act.time_display} &bull; by {act.user}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom: Low Stock Watchlist */}
              <div className="panel-card" style={{ marginTop: '24px' }}>
                <div className="panel-header">
                  <h2>Stock Alert Warning Watchlist</h2>
                  <span className="badge-status warning">Requires Reorder</span>
                </div>
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product SKU</th>
                        <th>Product Name</th>
                        <th>Category</th>
                        <th>Warehouse Location</th>
                        <th>Available Stock</th>
                        <th>Reorder Limit</th>
                      </tr>
                    </thead>
                    <tbody id="alertsWatchlist">
                      {data.low_stock_products.length === 0 ? (
                        <tr>
                          <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                            <i className="fa-solid fa-circle-check text-success" style={{ fontSize: '20px', marginBottom: '8px', display: 'block' }}></i>
                            All assets satisfy minimum reorder levels.
                          </td>
                        </tr>
                      ) : (
                        data.low_stock_products.map(p => (
                          <tr key={p.id}>
                            <td>
                              <strong>{p.sku}</strong>
                            </td>
                            <td>{p.name}</td>
                            <td>{p.category}</td>
                            <td>{p.warehouse}</td>
                            <td className="text-danger">
                              <strong>{p.stock}</strong>
                            </td>
                            <td>{p.reorder_point}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
