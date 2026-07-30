import React, { useState, useEffect } from 'react';
import { X, Link2, Unlink, Plus, Search } from 'lucide-react';

export default function ProductVendorModal({ isOpen, onClose, vendor, vendorProducts, products, onAddProduct, onRemoveProduct }) {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen || !vendor) return null;

  const mappedProductIds = vendorProducts.map(vp => vp.product_id);
  const availableProducts = products.filter(p => !mappedProductIds.includes(p.id));
  const filteredAvailable = availableProducts.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <div>
            <h3>Products for {vendor.name}</h3>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{vendor.email}</p>
          </div>
          <button onClick={onClose} className="btn btn-ghost"><X size={18} /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label className="form-label">Mapped Products ({vendorProducts.length})</label>
            {vendorProducts.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '12px 0' }}>No products mapped yet.</p>
            ) : (
              <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {vendorProducts.map(vp => (
                  <div key={vp.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{vp.products?.name || 'Unknown Product'}</span>
                      <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>{vp.products?.sku}</span>
                      {vp.is_primary && <span style={{ marginLeft: 8, fontSize: 10, background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', padding: '2px 6px', borderRadius: 4, border: '1px solid rgba(99,102,241,0.3)' }}>Primary</span>}
                    </div>
                    <button onClick={() => onRemoveProduct(vp.product_id)} className="btn btn-danger btn-sm" style={{ padding: '4px 8px' }}>
                      <Unlink size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
            <label className="form-label">Add Product</label>
            <div className="search-bar" style={{ maxWidth: '100%' }}>
              <Search />
              <input
                type="text"
                className="form-input"
                placeholder="Search available products..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            {filteredAvailable.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--text-muted)', padding: '12px 0' }}>No available products to add.</p>
            ) : (
              <div style={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
                {filteredAvailable.map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</span>
                      <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>{p.sku}</span>
                    </div>
                    <button onClick={() => onAddProduct(p.id)} className="btn btn-primary btn-sm" style={{ padding: '4px 10px' }}>
                      <Plus size={12} /> Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn btn-outline btn-sm">Close</button>
        </div>
      </div>
    </div>
  );
}