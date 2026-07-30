import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, RefreshCw, X, Package, Store, Link } from 'lucide-react';
import VendorModal from '../components/VendorModal';
import ProductVendorModal from '../components/ProductVendorModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { getVendors, createVendor, updateVendor, deleteVendor, addProductToVendor, removeProductFromVendor, getVendorProducts } from '../services/api';

export default function VendorsPage({ products = [] }) {
  const [vendors, setVendors] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [isProductVendorModalOpen, setIsProductVendorModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [vendorProducts, setVendorProducts] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const limit = 8;

  const fetchVendors = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getVendors({ page, limit });
      console.log('Vendors API response:', res.data);
      if (res.data.success) {
        setVendors(res.data.data);
        setTotalPages(res.data.totalPages || 1);
      } else {
        const msg = res.data?.error || 'Failed to load vendors';
        setError(msg);
        setVendors([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to fetch vendors:', err);
      setError(err?.message || 'Failed to load vendors');
      setVendors([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [page]);

  const filteredVendors = vendors.filter(v =>
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateOrUpdateVendor = async (formData) => {
    if (editingVendor) {
      await updateVendor(editingVendor.id, formData);
    } else {
      await createVendor(formData);
    }
    await fetchVendors();
  };

  const handleDeleteVendor = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteVendor(deleteConfirm.id);
      await fetchVendors();
      setDeleteConfirm(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete vendor');
    }
  };

  const handleViewProducts = async (vendor) => {
    setSelectedVendor(vendor);
    try {
      const res = await getVendorProducts(vendor.id);
      if (res.data.success) {
        setVendorProducts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vendor products:', err);
    }
    setIsProductVendorModalOpen(true);
  };

  const handleAddProductToVendor = async (productId) => {
    if (!selectedVendor) return;
    try {
      await addProductToVendor(selectedVendor.id, productId);
      const res = await getVendorProducts(selectedVendor.id);
      if (res.data.success) setVendorProducts(res.data.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add product');
    }
  };

  const handleRemoveProductFromVendor = async (productId) => {
    if (!selectedVendor) return;
    try {
      await removeProductFromVendor(selectedVendor.id, productId);
      const res = await getVendorProducts(selectedVendor.id);
      if (res.data.success) setVendorProducts(res.data.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove product');
    }
  };

  return (
    <div>
      <div className="page-title-row">
        <h2 className="page-title">Vendor Management</h2>
        <div className="header-actions">
          <button onClick={fetchVendors} disabled={loading} className="btn btn-outline btn-sm">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={() => { setEditingVendor(null); setIsVendorModalOpen(true); }} className="btn btn-primary btn-sm">
            <Plus size={14} /> Add Vendor
          </button>
        </div>
      </div>

      <div className="search-wrapper">
        <div className="search-bar">
          <Search />
          <input
            type="text"
            className="form-input"
            placeholder="Search vendors by name or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header">Vendors ({vendors.length})</div>
        <div className="table-wrapper">
          <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5}><div className="skeleton skeleton-row" style={{ margin: '4px 0' }} /></td>
                  </tr>
                ))
              ) : filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><Store size={24} /></div>
                      <div className="empty-state-title">No vendors found</div>
                      <div className="empty-state-description">Add your first vendor to start managing supplier relationships.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredVendors.map(v => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600 }}>{v.name}</td>
                    <td data-mono="true" className="text-secondary">{v.email}</td>
                    <td className="text-secondary mono" style={{ fontSize: 12 }}>{v.phone || '-'}</td>
                    <td>
                      <span className={`status-badge ${v.is_active ? 'status-completed' : 'status-failed'}`}>
                        {v.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button onClick={() => handleViewProducts(v)} className="btn btn-outline btn-sm">
                        <Package size={13} /> Products
                      </button>
                      <button onClick={() => { setEditingVendor(v); setIsVendorModalOpen(true); }} className="btn btn-primary btn-sm">
                        <Edit2 size={13} /> Edit
                      </button>
                      <button onClick={() => setDeleteConfirm(v)} className="btn btn-danger btn-sm">
                        <Trash2 size={13} /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && !loading && (
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="pagination-btn">Prev</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} className={`pagination-btn ${page === p ? 'active' : ''}`}>{p}</button>
            ))}
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="pagination-btn">Next</button>
            <span className="pagination-info">Page {page} of {totalPages}</span>
          </div>
        )}
      </div>

      <VendorModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        onSave={handleCreateOrUpdateVendor}
        vendor={editingVendor}
      />

      <ProductVendorModal
        isOpen={isProductVendorModalOpen}
        onClose={() => { setIsProductVendorModalOpen(false); setSelectedVendor(null); setVendorProducts([]); }}
        vendor={selectedVendor}
        vendorProducts={vendorProducts}
        products={products}
        onAddProduct={handleAddProductToVendor}
        onRemoveProduct={handleRemoveProductFromVendor}
      />

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteVendor}
        title="Delete Vendor"
        message={`Are you sure you want to delete vendor "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}