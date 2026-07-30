import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, RefreshCw, Package } from 'lucide-react';
import ProductModal from '../components/ProductModal';
import StockUpdateModal from '../components/StockUpdateModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { createProduct, updateProduct, deleteProduct, updateStock } from '../services/api';

export default function InventoryPage({ products = [], vendors = [], fetchProducts, fetchReorders, forceAddModal = false, onProductSaved, onModalClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockUpdatingProduct, setStockUpdatingProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 8;

  useEffect(() => {
    if (forceAddModal) {
      setEditingProduct(null);
      setIsProductModalOpen(true);
    }
  }, [forceAddModal]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      await fetchProducts();
      await fetchReorders();
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredProducts.length / limit);
  const paginatedProducts = filteredProducts.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  const handleCreateOrUpdateProduct = async (formData) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, formData);
    } else {
      await createProduct(formData);
    }
    await Promise.all([fetchProducts(), fetchReorders()]);
    if (onProductSaved) onProductSaved();
  };

  const handleDeleteProduct = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteProduct(deleteConfirm.id);
      await Promise.all([fetchProducts(), fetchReorders()]);
      setDeleteConfirm(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete product');
    }
  };

  const handleStockUpdateSave = async (id, payload) => {
    await updateStock(id, payload);
    await Promise.all([fetchProducts(), fetchReorders()]);
  };

  return (
    <div>
      <div className="page-title-row">
        <h2 className="page-title">Inventory</h2>
        <div className="header-actions">
          <button onClick={() => { fetchProducts(); fetchReorders(); }} className="btn btn-outline btn-sm">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="search-wrapper">
        <div className="search-bar">
          <Search />
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or SKU..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header">Products</div>
        <div className="table-wrapper">
          <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Threshold</th>
                    <th className="text-right">Price</th>
                    <th>Supplier</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={7}><div className="skeleton skeleton-row" style={{ margin: '4px 0' }} /></td>
                      </tr>
                    ))
                  ) : paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state">
                          <div className="empty-state-icon"><Package size={24} /></div>
                          <div className="empty-state-title">No products found</div>
                          <div className="empty-state-description">Add your first product or adjust your search to see results here.</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontWeight: 600 }}>{p.name}</td>
                        <td data-mono="true">{p.sku}</td>
                        <td className="text-right">
                          <span className="qty-value" data-status={p.available_quantity === 0 ? 'out' : p.available_quantity < p.low_stock_threshold ? 'low' : 'ok'}>
                            {p.available_quantity}
                          </span>
                        </td>
                        <td className="text-right text-secondary mono">{p.low_stock_threshold}</td>
                        <td className="text-right mono" style={{ fontWeight: 600 }}>₹{parseFloat(p.cost_price).toFixed(2)}</td>
                        <td className="text-secondary">{p.supplier_name}</td>
                        <td className="actions-cell">
                          <button
                            onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }}
                            className="btn btn-primary btn-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => { setStockUpdatingProduct(p); setIsStockModalOpen(true); }}
                            className="btn btn-outline btn-sm"
                          >
                            Stock
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(p)}
                            className="btn btn-danger btn-sm"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 size={13} />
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

      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => { setIsProductModalOpen(false); if (onModalClose) onModalClose(); }}
        onSave={handleCreateOrUpdateProduct}
        product={editingProduct}
        vendors={vendors}
      />
      <StockUpdateModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        onUpdateStock={handleStockUpdateSave}
        product={stockUpdatingProduct}
      />
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
