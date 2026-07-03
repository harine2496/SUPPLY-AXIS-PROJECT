import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { useAuth } from '../context/AuthContext';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  warehouse: string;
  stock: number;
  price: number;
  reorder_point: number;
}

interface Warehouse {
  id: string;
  name: string;
}

export const InventoryPage: React.FC = () => {
  const { apiFetch, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('');

  // Modal form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pSku, setPSku] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pWarehouse, setPWarehouse] = useState('');
  const [pStock, setPStock] = useState(0);
  const [pPrice, setPPrice] = useState(0);
  const [pReorder, setPReorder] = useState(10);

  const fetchData = async () => {
    try {
      const [prodsData, whsData] = await Promise.all([
        apiFetch('/products/'),
        apiFetch('/warehouses/'),
      ]);
      setProducts(prodsData);
      setWarehouses(whsData);
      setLoading(false);
    } catch (err) {
      console.error('Failed to load inventory data:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [apiFetch]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleOpenModal = (prod: Product | null = null) => {
    if (prod) {
      setEditId(prod.id);
      setPName(prod.name);
      setPSku(prod.sku);
      setPCategory(prod.category);
      setPWarehouse(prod.warehouse);
      setPStock(prod.stock);
      setPPrice(prod.price);
      setPReorder(prod.reorder_point);
    } else {
      setEditId(null);
      setPName('');
      setPSku('');
      setPCategory('');
      setPWarehouse('');
      setPStock(0);
      setPPrice(0);
      setPReorder(10);
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pSku || !pCategory || !pWarehouse || pStock < 0 || pPrice <= 0 || pReorder < 0) {
      alert('Please fill out all fields correctly.');
      return;
    }

    const payload = {
      name: pName.trim(),
      sku: pSku.trim().toUpperCase(),
      category: pCategory,
      warehouse: pWarehouse,
      stock: Number(pStock),
      price: Number(pPrice),
      reorder_point: Number(pReorder),
    };

    try {
      if (editId) {
        // Edit mode
        await apiFetch(`/products/${editId}/`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        alert('Product modified successfully.');
      } else {
        // Create mode
        // Check local duplicate SKU
        if (products.some(p => p.sku === payload.sku)) {
          alert('A product with this SKU already exists!');
          return;
        }
        await apiFetch('/products/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        alert('Product added successfully.');
      }
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      console.error('Save error:', err);
      alert(err.message || 'Error processing request.');
    }
  };

  const handleDelete = async (prod: Product) => {
    if (window.confirm(`Are you sure you want to delete SKU: ${prod.sku} (${prod.name})? This cannot be undone.`)) {
      try {
        await apiFetch(`/products/${prod.id}/`, {
          method: 'DELETE',
        });
        alert('Product deleted.');
        fetchData();
      } catch (err: any) {
        console.error('Delete error:', err);
        alert(err.message || 'Failed to delete product.');
      }
    }
  };

  const filteredProducts = products.filter(p => {
    const term = search.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term);
    const matchesCategory = categoryFilter === '' || p.category === categoryFilter;
    const matchesWarehouse = warehouseFilter === '' || p.warehouse === warehouseFilter;
    return matchesSearch && matchesCategory && matchesWarehouse;
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val);
  };

  if (loading) {
    return (
      <div className="dashboard-body">
        <Sidebar showOnMobile={sidebarOpen} />
        <main className="main-panel">
          <Topbar title="Inventory Manager" onToggleSidebar={toggleSidebar} />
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
        <Topbar title="Inventory Manager" onToggleSidebar={toggleSidebar} />

        <div className="content-wrapper">
          {/* Controls Bar */}
          <div className="controls-bar">
            <div className="search-box">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input
                type="text"
                placeholder="Search by SKU or name..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-group">
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="">All Categories</option>
                <option value="Raw Materials">Raw Materials</option>
                <option value="Packaging">Packaging</option>
                <option value="Electronics">Electronics</option>
                <option value="Finished Goods">Finished Goods</option>
              </select>

              <select value={warehouseFilter} onChange={e => setWarehouseFilter(e.target.value)}>
                <option value="">All Warehouses</option>
                {warehouses.map(w => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>

              {user?.is_staff && (
                <button className="btn-primary" onClick={() => handleOpenModal()}>
                  <i className="fa-solid fa-plus"></i> Add Product
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="panel-card">
            <div className="table-responsive">
              <table className="data-table" id="inventoryTable">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Warehouse Location</th>
                    <th>Available Stock</th>
                    <th>Unit Price</th>
                    <th>Total Value</th>
                    <th>Status</th>
                    {user?.is_staff && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={user?.is_staff ? 9 : 8} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                        <i className="fa-solid fa-box-open" style={{ fontSize: '24px', marginBottom: '8px', display: 'block', color: '#cbd5e1' }}></i>
                        No products match search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map(p => {
                      const totalValue = p.stock * p.price;
                      const isLow = p.stock <= p.reorder_point;

                      return (
                        <tr key={p.id}>
                          <td>
                            <strong>{p.sku}</strong>
                          </td>
                          <td>{p.name}</td>
                          <td>{p.category}</td>
                          <td>{p.warehouse}</td>
                          <td className={isLow ? 'text-danger font-weight-bold' : ''}>{p.stock}</td>
                          <td>{formatCurrency(p.price)}</td>
                          <td>{formatCurrency(totalValue)}</td>
                          <td>
                            {isLow ? (
                              <span className="badge-status warning">Low Stock</span>
                            ) : (
                              <span className="badge-status active">Optimal</span>
                            )}
                          </td>
                          {user?.is_staff && (
                            <td>
                              <div className="action-row-buttons">
                                <button className="btn-icon" onClick={() => handleOpenModal(p)} title="Edit Product">
                                  <i className="fa-solid fa-pen"></i>
                                </button>
                                <button className="btn-icon delete" onClick={() => handleDelete(p)} title="Delete Product">
                                  <i className="fa-solid fa-trash"></i>
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="modal show" id="productModal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editId ? 'Edit Product Details' : 'Add New Product'}</h3>
              <button className="close-modal" onClick={handleCloseModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="pName">Product Name *</label>
                  <input
                    type="text"
                    id="pName"
                    placeholder="e.g. Heavy Duty Steel Sheets"
                    required
                    value={pName}
                    onChange={e => setPName(e.target.value)}
                  />
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="pSku">SKU Code *</label>
                    <input
                      type="text"
                      id="pSku"
                      placeholder="e.g. ST-SHEET-01"
                      required
                      disabled={!!editId}
                      value={pSku}
                      onChange={e => setPSku(e.target.value)}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="pCategory">Category *</label>
                    <select id="pCategory" required value={pCategory} onChange={e => setPCategory(e.target.value)}>
                      <option value="">Select Category</option>
                      <option value="Raw Materials">Raw Materials</option>
                      <option value="Packaging">Packaging</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Finished Goods">Finished Goods</option>
                    </select>
                  </div>
                </div>

                <div className="input-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="pWarehouse">Warehouse Location *</label>
                  <select id="pWarehouse" required value={pWarehouse} onChange={e => setPWarehouse(e.target.value)}>
                    <option value="">Select Warehouse</option>
                    {warehouses.map(w => (
                      <option key={w.id} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row" style={{ display: 'flex', gap: '16px' }}>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="pStock">Stock Quantity *</label>
                    <input
                      type="number"
                      id="pStock"
                      min="0"
                      placeholder="0"
                      required
                      value={pStock}
                      onChange={e => setPStock(Number(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="pPrice">Unit Price (INR) *</label>
                    <input
                      type="number"
                      step="0.01"
                      id="pPrice"
                      min="0.01"
                      placeholder="0.00"
                      required
                      value={pPrice}
                      onChange={e => setPPrice(Number(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ marginBottom: '16px', flex: 1 }}>
                    <label htmlFor="pReorder">Reorder Level *</label>
                    <input
                      type="number"
                      id="pReorder"
                      min="1"
                      placeholder="10"
                      required
                      value={pReorder}
                      onChange={e => setPReorder(Number(e.target.value))}
                    />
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
