import React, { useState, useEffect } from 'react';
import { RefreshCw, Eye, Loader2, Plus, Truck, X } from 'lucide-react';
import ReorderDetailModal from '../components/ReorderDetailModal';
import { reorderProduct } from '../services/api';

export default function ReordersPage({ products = [], reorders = [], fetchProducts, fetchReorders }) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedReorderDetail, setSelectedReorderDetail] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const limit = 8;

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      await fetchReorders();
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReorders();
    setTimeout(() => setRefreshing(false), 500);
  };

  const filteredReorders = reorders.filter(r => statusFilter === 'ALL' || r.reorder_status === statusFilter);
  const totalPages = Math.ceil(filteredReorders.length / limit);
  const paginatedReorders = filteredReorders.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  const selectedProduct = products.find(product => String(product.id) === String(productId));
  const defaultQuantity = selectedProduct
    ? Math.max(20, selectedProduct.low_stock_threshold * 2 - selectedProduct.available_quantity)
    : 0;

  const openCreateReorder = () => {
    const firstProduct = products[0];
    setProductId(firstProduct ? String(firstProduct.id) : '');
    setQuantity(firstProduct ? String(Math.max(20, firstProduct.low_stock_threshold * 2 - firstProduct.available_quantity)) : '');
    setError('');
    setIsCreateOpen(true);
  };

  const handleProductChange = (event) => {
    const nextProduct = products.find(product => String(product.id) === event.target.value);
    setProductId(event.target.value);
    setQuantity(nextProduct ? String(Math.max(20, nextProduct.low_stock_threshold * 2 - nextProduct.available_quantity)) : '');
  };

  const handleCreateReorder = async (event) => {
    event.preventDefault();
    if (!productId) return setError('Select a product to reorder.');
    setSubmitting(true);
    setError('');
    try {
      await reorderProduct(productId, Number(quantity));
      await Promise.all([fetchProducts(), fetchReorders()]);
      setIsCreateOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create reorder.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusClass = (s) => {
    switch (s) {
      case 'COMPLETED': return 'status-completed';
      case 'PROCESSING': return 'status-processing';
      case 'PENDING': return 'status-pending';
      case 'FAILED': return 'status-failed';
      default: return 'status-pending';
    }
  };

  return (
    <div>
      <div className="page-title-row">
        <h2 className="page-title">Supplier Reorders</h2>
        <div className="header-actions">
          <button onClick={handleRefresh} disabled={refreshing} className="btn btn-outline btn-sm">
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={openCreateReorder} disabled={!products.length} className="btn btn-primary btn-sm">
            <Plus size={14} /> Create Reorder
          </button>
        </div>
      </div>

      {/* Filter pills */}
      <div className="filter-pills">
        {['ALL', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'].map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
          >
            {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Reorders Table */}
      <div className="card">
        <div className="card-header">Reorder Requests</div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th className="text-right">Qty</th>
                <th>Supplier</th>
                <th className="text-right">Total Cost</th>
                <th>Status</th>
                <th>Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={8}><div className="skeleton skeleton-row" style={{ margin: '4px 0' }} /></td>
                  </tr>
                ))
              ) : paginatedReorders.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-state-icon"><Truck size={24} /></div>
                      <div className="empty-state-title">No reorders found</div>
                      <div className="empty-state-description">Create a reorder to start tracking supplier orders.</div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedReorders.map(r => (
                  <tr key={r.id}>
                    <td data-mono="true" style={{ fontWeight: 700 }}>#{r.id}</td>
                    <td style={{ fontWeight: 600 }}>{r.product_name}</td>
                    <td className="text-right mono">{r.quantity_ordered}</td>
                    <td className="text-secondary">{r.supplier_name}</td>
                    <td className="text-right mono" style={{ fontWeight: 600, color: '#4ade80' }}>
                      ₹{parseFloat(r.total_cost).toFixed(2)}
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(r.reorder_status)}`}>
                        {r.reorder_status === 'PROCESSING' && <Loader2 size={12} className="animate-spin" />}
                        {r.reorder_status}
                      </span>
                    </td>
                    <td className="text-secondary mono" style={{ fontSize: 12 }}>
                      {new Date(r.created_at).toLocaleDateString()}
                    </td>
                    <td className="actions-cell">
                      <button onClick={() => setSelectedReorderDetail(r)} className="btn btn-outline btn-sm">
                        <Eye size={13} /> View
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

      {/* Modals */}
      <ReorderDetailModal
        isOpen={!!selectedReorderDetail}
        onClose={() => setSelectedReorderDetail(null)}
        reorder={selectedReorderDetail}
      />
      {isCreateOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-container" onClick={event => event.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <h3>Create Reorder</h3>
              <button onClick={() => setIsCreateOpen(false)} className="btn btn-ghost"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateReorder}>
              <div className="modal-body">
                {error && <div className="alert alert-error" role="alert">{error}</div>}
                <div className="modal-field">
                  <label className="form-label">Product</label>
                  <select value={productId} onChange={handleProductChange} className="form-input" required>
                    {products.map(product => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label className="form-label">Quantity to add</label>
                  <input type="number" min="1" value={quantity} onChange={event => setQuantity(event.target.value)} className="form-input" required />
                  {selectedProduct && <p className="form-hint">Default: {defaultQuantity} units. Current stock: {selectedProduct.available_quantity}; new stock: {selectedProduct.available_quantity + (Number(quantity) || 0)}.</p>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setIsCreateOpen(false)} className="btn btn-outline btn-sm">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary btn-sm"><Truck size={14} /> {submitting ? 'Creating...' : 'Create Reorder'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
