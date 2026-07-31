import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { getVendors } from '../services/api';

export default function ProductModal({ isOpen, onClose, onSave, product = null, vendors = [] }) {
  const [formData, setFormData] = useState({
    name: '', sku: '', available_quantity: 10, low_stock_threshold: 5, threshold_limit: 5,
    cost_price: 49.99, supplier_name: 'Global Supplies Co.', category: 'General', vendor_id: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({});
  const [localVendors, setLocalVendors] = useState([]);
  const [vendorsLoading, setVendorsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && vendors.length === 0) {
      setVendorsLoading(true);
      getVendors().then(res => {
        if (res.data.success) setLocalVendors(res.data.data);
        setVendorsLoading(false);
      }).catch(() => setVendorsLoading(false));
    }
  }, [isOpen, vendors.length]);

  const displayVendors = vendors.length > 0 ? vendors : localVendors;

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '', sku: product.sku || '',
        available_quantity: product.available_quantity ?? 0,
        low_stock_threshold: product.low_stock_threshold ?? 5,
        threshold_limit: product.threshold_limit ?? product.low_stock_threshold ?? 5,
        cost_price: product.cost_price ?? 0,
        supplier_name: product.supplier_name || 'Global Supplies Co.',
        category: product.category || 'General',
        vendor_id: product.vendor_id ?? ''
      });
    } else {
      setFormData({ name: '', sku: '', available_quantity: 10, low_stock_threshold: 5, threshold_limit: 5, cost_price: 49.99, supplier_name: 'Global Supplies Co.', category: 'General', vendor_id: '' });
    }
    setError('');
    setTouched({});
  }, [product, isOpen]);

  if (!isOpen) return null;

  const validateField = (name, value) => {
    if (name === 'name' && !value.trim()) return 'Product name is required';
    if (name === 'sku' && !value.trim()) return 'SKU is required';
    if ((name === 'available_quantity' || name === 'low_stock_threshold' || name === 'threshold_limit') && (value === '' || value < 0)) return 'Must be 0 or greater';
    if (name === 'cost_price' && (value === '' || value < 0.01)) return 'Must be at least 0.01';
    return '';
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    if (fieldError) {
      setError(fieldError);
    } else if (error === validateField(name, formData[name])) {
      setError('');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const fieldError = validateField(name, value);
      if (fieldError) {
        setError(fieldError);
      } else if (error === validateField(name, formData[name])) {
        setError('');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = [];
    Object.keys(formData).forEach(key => {
      const fieldError = validateField(key, formData[key]);
      if (fieldError) errors.push(fieldError);
    });
    if (errors.length) return setError(errors[0]);

    setLoading(true);
    setError('');
    try {
      await onSave(formData);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3>{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button onClick={onClose} className="btn btn-ghost"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="modal-error" role="alert">
                <AlertCircle size={14} className="modal-error-icon" />
                <span>{error}</span>
              </div>
            )}

            <div className="modal-grid modal-grid-2">
              <div className="modal-field">
                <label className="form-label" htmlFor="name">Product Name *</label>
                <input id="name" className="form-input" placeholder="e.g. Keyboard" name="name" value={formData.name} onChange={handleChange} onBlur={handleBlur} required />
                {touched.name && !formData.name.trim() && <span className="field-error">Product name is required</span>}
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="sku">SKU Code *</label>
                <input id="sku" className="form-input sku-input" placeholder="KB-001" name="sku" value={formData.sku} onChange={handleChange} onBlur={handleBlur} required />
                {touched.sku && !formData.sku.trim() && <span className="field-error">SKU is required</span>}
              </div>
            </div>

            <div className="modal-grid modal-grid-3">
              <div className="modal-field">
                <label className="form-label" htmlFor="available_quantity">Quantity *</label>
                <input id="available_quantity" type="number" min="0" className="form-input" name="available_quantity" value={formData.available_quantity} onChange={handleChange} onBlur={handleBlur} required />
                {touched.available_quantity && (formData.available_quantity === '' || formData.available_quantity < 0) && <span className="field-error">Must be 0 or greater</span>}
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="low_stock_threshold">Low Stock Limit *</label>
                <input id="low_stock_threshold" type="number" min="0" className="form-input" name="low_stock_threshold" value={formData.low_stock_threshold} onChange={handleChange} onBlur={handleBlur} required />
                {touched.low_stock_threshold && (formData.low_stock_threshold === '' || formData.low_stock_threshold < 0) && <span className="field-error">Must be 0 or greater</span>}
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="threshold_limit">Threshold Limit *</label>
                <input id="threshold_limit" type="number" min="0" className="form-input" name="threshold_limit" value={formData.threshold_limit} onChange={handleChange} onBlur={handleBlur} required />
                {touched.threshold_limit && (formData.threshold_limit === '' || formData.threshold_limit < 0) && <span className="field-error">Must be 0 or greater</span>}
              </div>
            </div>

            <div className="modal-grid modal-grid-2">
              <div className="modal-field">
                <label className="form-label" htmlFor="cost_price">Cost Price (₹) *</label>
                <input id="cost_price" type="number" step="0.01" min="0.01" className="form-input" name="cost_price" value={formData.cost_price} onChange={handleChange} onBlur={handleBlur} required />
                {touched.cost_price && (formData.cost_price === '' || formData.cost_price < 0.01) && <span className="field-error">Must be at least 0.01</span>}
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="vendor_id">Vendor</label>
                <select id="vendor_id" className="form-input" name="vendor_id" value={formData.vendor_id} onChange={handleChange} disabled={vendorsLoading}>
                  <option value="">{vendorsLoading ? 'Loading vendors...' : 'Select vendor'}</option>
                  {displayVendors.map(v => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-grid modal-grid-2">
              <div className="modal-field">
                <label className="form-label" htmlFor="supplier_name">Supplier</label>
                <input id="supplier_name" className="form-input" placeholder="Supplier name" name="supplier_name" value={formData.supplier_name} onChange={handleChange} />
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="category">Category</label>
                <input id="category" className="form-input" placeholder="Electronics" name="category" value={formData.category} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary btn-sm">
              {loading ? <Loader2 size={14} className="animate-spin" /> : product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
