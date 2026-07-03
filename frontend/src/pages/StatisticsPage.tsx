import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export const StatisticsPage: React.FC = () => {
  const { theme } = useAuth();
  const isDark = theme === 'dark';

  // Chart configuration options
  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: isDark ? '#cbd5e1' : '#475569',
          font: {
            family: 'Outfit, Inter, sans-serif',
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: isDark ? '#1e293b' : '#cbd5e1',
        },
        ticks: {
          color: isDark ? '#94a3b8' : '#475569',
        },
      },
      y: {
        grid: {
          color: isDark ? '#1e293b' : '#cbd5e1',
        },
        ticks: {
          color: isDark ? '#94a3b8' : '#475569',
        },
      },
    },
  };

  // Warehouse Occupancy Data
  const barData = {
    labels: ['Warehouse North', 'Central Hub', 'Coimbatore Depot', 'South Terminal', 'East Junction'],
    datasets: [
      {
        label: 'Occupancy %',
        data: [72, 85, 40, 95, 60],
        backgroundColor: 'rgba(37, 99, 235, 0.85)',
        borderColor: 'rgba(37, 99, 235, 1)',
        borderWidth: 1,
        borderRadius: 8,
      },
      {
        label: 'Safety Limit %',
        data: [80, 80, 80, 80, 80],
        backgroundColor: 'rgba(239, 68, 68, 0.4)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
        borderDash: [5, 5],
        borderRadius: 8,
      },
    ],
  };

  // Stock Distribution Data
  const doughnutData = {
    labels: ['Electronics', 'Chemicals', 'Raw Steel', 'Machinery Parts', 'Finished Units'],
    datasets: [
      {
        label: 'Units Held',
        data: [350, 180, 520, 290, 410],
        backgroundColor: [
          '#2563eb',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#8b5cf6',
        ],
        borderWidth: isDark ? 2 : 1,
        borderColor: isDark ? '#131b2e' : '#ffffff',
      },
    ],
  };

  return (
    <>
      <Navbar />
      <div className="stats-page-container">
        <h1 className="utility-title">Supply Chain Analytics</h1>
        <p className="utility-meta">Real-time performance indexes and warehouse logistics stats from across the platform.</p>

        {/* Core Stats Overview */}
        <section className="stats" style={{ borderRadius: '24px', marginBottom: '50px' }}>
          <div className="counter-box">
            <h2>2,500+</h2>
            <p>Active Shipments</p>
          </div>
          <div className="counter-box">
            <h2>98.7%</h2>
            <p>On-Time Deliveries</p>
          </div>
          <div className="counter-box">
            <h2>45</h2>
            <p>Hubs Connected</p>
          </div>
          <div className="counter-box">
            <h2>1.2s</h2>
            <p>Sync Latency</p>
          </div>
        </section>

        {/* Charts Grid */}
        <div className="stats-grid">
          <div className="chart-card">
            <h3>Warehouse Utilization (%)</h3>
            <Bar data={barData} options={options} />
          </div>

          <div className="chart-card">
            <h3>Inventory Category Distribution</h3>
            <div style={{ maxWidth: '340px', margin: '0 auto' }}>
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        color: isDark ? '#cbd5e1' : '#475569',
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Analytical Callout */}
        <div className="card-doc" style={{ marginTop: '50px' }}>
          <h2>Global Performance Metrics</h2>
          <p>
            The charts above compile operational activity details sourced from active distribution grids. Central Hub is currently running close to its warning margins at 85% occupancy, while South Terminal has reached critical occupancy levels at 95%. Automated reorders have been restricted for South Terminal to prevent stock overflows.
          </p>
          <p>
            Logistics turnaround speeds remain stable with an average delivery success index of 98.7%. Database syncing latency between offline caches and the server rests at a reliable 1.2s runtime speed.
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
};
