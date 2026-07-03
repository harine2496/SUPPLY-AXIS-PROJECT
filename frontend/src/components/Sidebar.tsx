import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  showOnMobile: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ showOnMobile }) => {
  const location = useLocation();
  const page = location.pathname;
  const { user } = useAuth();

  return (
    <div className={`sidebar ${showOnMobile ? 'show' : ''}`}>
      <div className="sidebar-logo">
        <i className="fa-solid fa-compass"></i>
        <span>SupplyAxis</span>
      </div>
      <div className="sidebar-menu">
        <Link to="/dashboard" className={`menu-item ${page === '/dashboard' ? 'active' : ''}`}>
          <i className="fa-solid fa-chart-pie"></i> Dashboard
        </Link>
        <Link to="/inventory" className={`menu-item ${page === '/inventory' ? 'active' : ''}`}>
          <i className="fa-solid fa-box"></i> Inventory
        </Link>
        <Link to="/warehouses" className={`menu-item ${page === '/warehouses' ? 'active' : ''}`}>
          <i className="fa-solid fa-warehouse"></i> Warehouses
        </Link>
        {user?.is_staff && (
          <Link to="/suppliers" className={`menu-item ${page === '/suppliers' ? 'active' : ''}`}>
            <i className="fa-solid fa-truck-field"></i> Suppliers
          </Link>
        )}
        {user?.is_staff && (
          <Link to="/reports" className={`menu-item ${page === '/reports' ? 'active' : ''}`}>
            <i className="fa-solid fa-chart-simple"></i> Reports
          </Link>
        )}
      </div>
      <div className="sidebar-footer">
        <Link to="/" className="menu-item">
          <i className="fa-solid fa-house"></i> Public Site
        </Link>
      </div>
    </div>
  );
};
