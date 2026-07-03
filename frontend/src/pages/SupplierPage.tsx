import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  category: string;
  rating: number;
  status: string;
}

export const SupplierPage: React.FC = () => {
  const { apiFetch, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  // Search and filter
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  if (user && !user.is_staff) {
    return <Navigate to="/dashboard" replace />;
  }

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sContact, setSContact] = useState('');
  const [sCategory, setSCategory] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sRating, setSRating] = useState(4.5);
  const [sStatus, setSStatus] = useState('Active');

  const fetchSuppliers = async () => {
    try {
      const data = await apiFetch('/suppliers/');
      setSuppliers(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load suppliers:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, [apiFetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleOpenModal = (sup: Supplier | null = null) => {
    if (sup) {
      setEditId(sup.id);
      setSName(sup.name);
      setSContact(sup.contact);
      setSCategory(sup.category);
      setSEmail(sup.email);
      setSPhone(sup.phone);
      setSRating(sup.rating);
      setSStatus(sup.status);
    } else {
      setEditId(null);
      setSName('');
      setSContact('');
      setSCategory('');
      setSEmail('');
      setSPhone('');
      setSRating(4.5);
      setSStatus('Active');
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName || !sContact || !sCategory || !sEmail || !sPhone || sRating < 1.0 || sRating > 5.0) {
      alert('Please fill out all fields correctly.');
      return;
    }

    const payload = {
      name: sName.trim(),
      contact: sContact.trim(),
      category: sCategory,
      email: sEmail.trim(),
      phone: sPhone.trim(),
      rating: Number(sRating),
      status: sStatus,
    };

    try {
      if (editId) {
        // Edit mode
        await apiFetch(`/suppliers/${editId}/`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        alert('Supplier details updated successfully.');
      } else {
        // Create mode
        if (suppliers.some(s => s.name.toLowerCase() === payload.name.toLowerCase())) {
          alert('A supplier partner with this name already exists!');
          return;
        }
        await apiFetch('/suppliers/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        alert('Supplier partnership registered successfully.');
      }
      setModalOpen(false);
      fetchSuppliers();
    } catch (err: any) {
      console.error('Save supplier error:', err);
      alert(err.message || 'Error processing request.');
    }
  };

  const handleDelete = async (sup: Supplier) => {
    if (window.confirm(`Are you sure you want to remove supplier partner: "${sup.name}"? This cannot be undone.`)) {
      try {
        await apiFetch(`/suppliers/${sup.id}/`, {
          method: 'DELETE',
        });
        alert('Supplier removed.');
        fetchSuppliers();
      } catch (err: any) {
        console.error('Delete supplier error:', err);
        alert(err.message || 'Failed to remove supplier.');
      }
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;

    const stars = [];
    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`f-${i}`} className="fa-solid fa-star"></i>);
    }
    if (halfStar) {
      stars.push(<i key="h" className="fa-solid fa-star-half-stroke"></i>);
    }
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`e-${i}`} className="fa-regular fa-star"></i>);
    }

    return (
      <span className="rating-stars" title={`${rating} out of 5`}>
        {stars}{' '}
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600, marginLeft: '4px' }}>
          {rating.toFixed(1)}
        </span>
      </span>
    );
  };

  const filteredSuppliers = suppliers.filter(s => {
    const term = search.toLowerCase();
    const matchesSearch =
      s.name.toLowerCase().includes(term) ||
      s.contact.toLowerCase().includes(term) ||
      s.email.toLowerCase().includes(term);
    const matchesCategory = categoryFilter === '' || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="dashboard-body">
        <Sidebar showOnMobile={sidebarOpen} />
        <main className="main-panel">
          <Topbar title="Suppliers Log" onToggleSidebar={toggleSidebar} />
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
        <Topbar title="Suppliers Log" onToggleSidebar={toggleSidebar} />

        <div className="content-wrapper">
          {/* Controls Bar */}
          <div className="controls-bar">
            <div className="search-box">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="Search suppliers by name, category or contact..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="">All Categories</option>
                <option value="Raw Materials">Raw Materials</option>
                <option value="Logistics">Logistics</option>
                <option value="Electronics">Electronics</option>
                <option value="Packaging">Packaging</option>
              </select>

              <button className="btn-primary" onClick={() => handleOpenModal()}>
                <i className="fa-solid fa-plus"></i> Add Supplier
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="panel-card">
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Supplier Name</th>
                    <th>Contact Person</th>
                    <th>Email</th>
                    <th>Phone Number</th>
                    <th>Category</th>
                    <th>Service Rating</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSuppliers.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                        <i className="fa-solid fa-truck-field" style={{ fontSize: '24px', marginBottom: '8px', display: 'block', color: '#cbd5e1' }}></i>
                        No suppliers match search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredSuppliers.map(s => (
                      <tr key={s.id}>
                        <td>
                          <strong>{s.name}</strong>
                        </td>
                        <td>{s.contact}</td>
                        <td>
                          <a href={`mailto:${s.email}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                            {s.email}
                          </a>
                        </td>
                        <td>{s.phone}</td>
                        <td>{s.category}</td>
                        <td>{renderStars(s.rating)}</td>
                        <td>
                          <span className={`badge-status ${s.status === 'Active' ? 'active' : 'inactive'}`}>
                            {s.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-row-buttons">
                            <button className="btn-icon" onClick={() => handleOpenModal(s)} title="Edit Supplier">
                              <i className="fa-solid fa-pen"></i>
                            </button>
                            <button className="btn-icon delete" onClick={() => handleDelete(s)} title="Delete Supplier">
                              <i className="fa-solid fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="modal show" id="supplierModal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editId ? 'Modify Supplier Details' : 'Add New Supplier'}</h3>
              <button className="close-modal" onClick={handleCloseModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="sName">Supplier Company Name *</label>
                  <input
                    type="text"
                    id="sName"
                    placeholder="e.g. Apex Materials Co."
                    required
                    value={sName}
                    onChange={e => setSName(e.target.value)}
                  />
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sContact">Contact Person *</label>
                    <input
                      type="text"
                      id="sContact"
                      placeholder="e.g. Rajesh Patel"
                      required
                      value={sContact}
                      onChange={e => setSContact(e.target.value)}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sCategory">Supply Category *</label>
                    <select id="sCategory" required value={sCategory} onChange={e => setSCategory(e.target.value)}>
                      <option value="">Select Category</option>
                      <option value="Raw Materials">Raw Materials</option>
                      <option value="Logistics">Logistics</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Packaging">Packaging</option>
                    </select>
                  </div>
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sEmail">Email Address *</label>
                    <input
                      type="email"
                      id="sEmail"
                      placeholder="patel@apexmaterials.com"
                      required
                      value={sEmail}
                      onChange={e => setSEmail(e.target.value)}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sPhone">Phone Number *</label>
                    <input
                      type="text"
                      id="sPhone"
                      placeholder="+91 98765 00112"
                      required
                      value={sPhone}
                      onChange={e => setSPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sRating">Rating (1.0 - 5.0) *</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="5.0"
                      id="sRating"
                      placeholder="4.5"
                      required
                      value={sRating}
                      onChange={e => setSRating(Number(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="sStatus">Status *</label>
                    <select id="sStatus" required value={sStatus} onChange={e => setSStatus(e.target.value)}>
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
