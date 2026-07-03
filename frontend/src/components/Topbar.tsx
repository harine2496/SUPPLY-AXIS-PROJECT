import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface TopbarProps {
  title: string;
  onToggleSidebar: () => void;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  stock: number;
  reorder_point: number;
}

export const Topbar: React.FC<TopbarProps> = ({ title, onToggleSidebar }) => {
  const { user, logout, theme, toggleTheme, apiFetch } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [lowStockAlerts, setLowStockAlerts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const products: Product[] = await apiFetch('/products/');
        const lowStock = products.filter(p => p.stock <= p.reorder_point);
        setLowStockAlerts(lowStock);
      } catch (err) {
        console.error('Failed to load alerts in Topbar:', err);
      }
    };

    fetchAlerts();
    // Refresh alerts every 60 seconds
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, [apiFetch]);

  // Close dropdowns on document click
  useEffect(() => {
    const handleOutsideClick = () => {
      setProfileOpen(false);
      setNotifOpen(false);
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfileOpen(!profileOpen);
    setNotifOpen(false);
  };

  const handleNotifClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifOpen(!notifOpen);
    setProfileOpen(false);
  };

  const getAvatarInitials = () => {
    if (!user || !user.name) return 'U';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="sidebar-toggle" id="sidebarToggleBtn" onClick={onToggleSidebar}>
          <i className="fa-solid fa-bars"></i>
        </button>
        <h1 className="page-title">{title}</h1>
      </div>
      <div className="topbar-right">
        <button id="themeToggleBtn" className="action-btn" title="Toggle Light/Dark Theme" onClick={toggleTheme}>
          <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
        </button>

        <div className="notification-dropdown">
          <button className="action-btn notification-trigger" onClick={handleNotifClick}>
            <i className="fa-solid fa-bell"></i>
            {lowStockAlerts.length > 0 && (
              <span className="badge" id="alertCountBadge">
                {lowStockAlerts.length}
              </span>
            )}
          </button>
          <div className={`dropdown-content notification-menu ${notifOpen ? 'show' : ''}`} id="notificationsDropdown">
            <h3>Alerts & Notifications</h3>
            <div className="notification-list" id="notificationList">
              {lowStockAlerts.length === 0 ? (
                <div className="empty-notif">All systems normal. No stock alerts.</div>
              ) : (
                lowStockAlerts.map(p => (
                  <div className="notif-item alert" key={p.id}>
                    <i className="fa-solid fa-triangle-exclamation"></i>
                    <div>
                      <p className="notif-title">Low Stock Alert: {p.name}</p>
                      <p className="notif-desc">
                        SKU: {p.sku} | Stock: <strong>{p.stock}</strong> (Reorder: {p.reorder_point})
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {user && (
          <div className="profile-dropdown">
            <div className="profile-trigger" onClick={handleProfileClick}>
              <div className="avatar">{getAvatarInitials()}</div>
              <span className="user-name">{user.name}</span>
              <i className="fa-solid fa-chevron-down"></i>
            </div>
            <div className={`dropdown-content profile-menu ${profileOpen ? 'show' : ''}`}>
              <div className="profile-header">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <hr />
              <a
                href="#"
                id="logoutBtn"
                onClick={e => {
                  e.preventDefault();
                  logout();
                }}
              >
                <i className="fa-solid fa-right-from-bracket"></i> Log Out
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
