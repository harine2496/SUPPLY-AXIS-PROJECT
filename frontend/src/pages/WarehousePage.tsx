import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

interface Warehouse {
  id: string;
  name: string;
  location: string;
  manager: string;
  capacity: number;
  occupancy: number;
  status: string;
}

export const WarehousePage: React.FC = () => {
  const { apiFetch, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);

  // Search filter
  const [search, setSearch] = useState('');

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [wName, setWName] = useState('');
  const [wLocation, setWLocation] = useState('');
  const [wManager, setWManager] = useState('');
  const [wCapacity, setWCapacity] = useState(5000);
  const [wOccupancy, setWOccupancy] = useState(30);
  const [wStatus, setWStatus] = useState('Active');

  const fetchWarehouses = async () => {
    try {
      const data = await apiFetch('/warehouses/');
      setWarehouses(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load warehouses:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, [apiFetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleOpenModal = (wh: Warehouse | null = null) => {
    if (wh) {
      setEditId(wh.id);
      setWName(wh.name);
      setWLocation(wh.location);
      setWManager(wh.manager);
      setWCapacity(wh.capacity);
      setWOccupancy(wh.occupancy);
      setWStatus(wh.status);
    } else {
      setEditId(null);
      setWName('');
      setWLocation('');
      setWManager('');
      setWCapacity(5000);
      setWOccupancy(30);
      setWStatus('Active');
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wName || !wLocation || !wManager || wCapacity < 100 || wOccupancy < 0 || wOccupancy > 100) {
      alert('Please enter valid details.');
      return;
    }

    const payload = {
      name: wName.trim(),
      location: wLocation.trim(),
      manager: wManager.trim(),
      capacity: Number(wCapacity),
      occupancy: Number(wOccupancy),
      status: wStatus,
    };

    try {
      if (editId) {
        // Edit mode
        await apiFetch(`/warehouses/${editId}/`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        alert('Warehouse details modified successfully.');
      } else {
        // Create mode
        if (warehouses.some(w => w.name.toLowerCase() === payload.name.toLowerCase())) {
          alert('A warehouse with this name already exists!');
          return;
        }
        await apiFetch('/warehouses/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        alert('Warehouse hub initialized successfully.');
      }
      setModalOpen(false);
      fetchWarehouses();
    } catch (err: any) {
      console.error('Save warehouse error:', err);
      alert(err.message || 'Error processing request.');
    }
  };

  const handleDelete = async (wh: Warehouse) => {
    if (window.confirm(`Are you sure you want to delete warehouse: "${wh.name}"? This cannot be undone.`)) {
      try {
        await apiFetch(`/warehouses/${wh.id}/`, {
          method: 'DELETE',
        });
        alert('Warehouse deleted.');
        fetchWarehouses();
      } catch (err: any) {
        console.error('Delete warehouse error:', err);
        alert(err.message || 'Failed to delete warehouse. Make sure there are no products mapped to it.');
      }
    }
  };

  const filteredWarehouses = warehouses.filter(w => {
    const term = search.toLowerCase();
    return (
      w.name.toLowerCase().includes(term) ||
      w.location.toLowerCase().includes(term) ||
      w.manager.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="dashboard-body">
        <Sidebar showOnMobile={sidebarOpen} />
        <main className="main-panel">
          <Topbar title="Warehouse Control" onToggleSidebar={toggleSidebar} />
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
        <Topbar title="Warehouse Control" onToggleSidebar={toggleSidebar} />

        <div className="content-wrapper">
          {/* Controls Bar */}
          <div className="controls-bar">
            <div className="search-box">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="Search warehouses by name or location..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-group">
              {user?.is_staff && (
                <button className="btn-primary" onClick={() => handleOpenModal()}>
                  <i className="fa-solid fa-plus"></i> Create Warehouse
                </button>
              )}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="warehouse-grid" id="warehouseGrid">
            {filteredWarehouses.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-secondary)', padding: '40px' }}>
                <i className="fa-solid fa-warehouse" style={{ fontSize: '32px', marginBottom: '8px', display: 'block', color: '#cbd5e1' }}></i>
                No warehouses match search criteria.
              </div>
            ) : (
              filteredWarehouses.map(w => {
                const occupancy = parseInt(w.occupancy.toString());
                let progressClass = 'low'; // green
                if (occupancy > 80) progressClass = 'high'; // red
                else if (occupancy >= 40) progressClass = 'med'; // orange

                return (
                  <div className="warehouse-card" key={w.id}>
                    <div className="warehouse-card-header">
                      <div>
                        <h3>{w.name}</h3>
                        <span>{w.location}</span>
                      </div>
                      <span className={`badge-status ${w.status === 'Active' ? 'active' : 'inactive'}`}>
                        {w.status}
                      </span>
                    </div>

                    <div className="warehouse-stat">
                      <div className="warehouse-stat-row">
                        <span>Occupancy Density</span>
                        <strong>{occupancy}%</strong>
                      </div>
                      <div className="progress-bar-bg">
                        <div className={`progress-bar ${progressClass}`} style={{ width: `${occupancy}%` }}></div>
                      </div>
                    </div>

                    <div className="warehouse-meta">
                      <div>
                        <i className="fa-solid fa-user-tie"></i> Manager: <strong>{w.manager}</strong>
                      </div>
                      <div>
                        <i className="fa-solid fa-cubes"></i> Total Volume: <strong>{w.capacity.toLocaleString()} units</strong>
                      </div>
                    </div>

                    {user?.is_staff && (
                      <div className="warehouse-actions">
                        <button className="btn-icon" onClick={() => handleOpenModal(w)} title="Edit Warehouse">
                          <i className="fa-solid fa-pen"></i>
                        </button>
                        <button className="btn-icon delete" onClick={() => handleDelete(w)} title="Delete Warehouse">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="modal show" id="warehouseModal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editId ? 'Modify Warehouse Details' : 'Create New Warehouse'}</h3>
              <button className="close-modal" onClick={handleCloseModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="wName">Warehouse Name *</label>
                  <input
                    type="text"
                    id="wName"
                    placeholder="e.g. Coimbatore Hub"
                    required
                    value={wName}
                    onChange={e => setWName(e.target.value)}
                  />
                </div>

                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="wLocation">Geographic Location *</label>
                  <input
                    type="text"
                    id="wLocation"
                    placeholder="e.g. Coimbatore, Tamil Nadu"
                    required
                    value={wLocation}
                    onChange={e => setWLocation(e.target.value)}
                  />
                </div>

                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="wManager">Assigned Warehouse Manager *</label>
                  <input
                    type="text"
                    id="wManager"
                    placeholder="e.g. Rajesh Kumar"
                    required
                    value={wManager}
                    onChange={e => setWManager(e.target.value)}
                  />
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="wCapacity">Total Capacity (units) *</label>
                    <input
                      type="number"
                      id="wCapacity"
                      min="100"
                      placeholder="5000"
                      required
                      value={wCapacity}
                      onChange={e => setWCapacity(Number(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="wOccupancy">Occupancy % *</label>
                    <input
                      type="number"
                      id="wOccupancy"
                      min="0"
                      max="100"
                      placeholder="30"
                      required
                      value={wOccupancy}
                      onChange={e => setWOccupancy(Number(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="wStatus">Status *</label>
                    <select id="wStatus" required value={wStatus} onChange={e => setWStatus(e.target.value)}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
