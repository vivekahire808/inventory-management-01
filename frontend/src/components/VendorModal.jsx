import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';

export default function VendorModal({ isOpen, onClose, onSave, vendor = null }) {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', address: '', contact_person: '', is_active: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (vendor) {
      setFormData({
        name: vendor.name || '',
        email: vendor.email || '',
        phone: vendor.phone || '',
        address: vendor.address || '',
        contact_person: vendor.contact_person || '',
        is_active: vendor.is_active !== undefined ? vendor.is_active : true
      });
    } else {
      setFormData({ name: '', email: '', phone: '', address: '', contact_person: '', is_active: true });
    }
    setError('');
    setTouched({});
  }, [vendor, isOpen]);

  if (!isOpen) return null;

  const validateField = (name, value) => {
    if (name === 'name' && !value.trim()) return 'Vendor name is required';
    if (name === 'email' && !value.trim()) return 'Email is required';
    if (name === 'email' && value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address';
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

  const handleCheckboxChange = (e) => {
    setFormData(prev => ({ ...prev, is_active: e.target.checked }));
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
          <h3>{vendor ? 'Edit Vendor' : 'Add New Vendor'}</h3>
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
                <label className="form-label" htmlFor="name">Vendor Name *</label>
                <input id="name" className="form-input" placeholder="e.g. Acme Supplies" name="name" value={formData.name} onChange={handleChange} onBlur={handleBlur} required />
                {touched.name && !formData.name.trim() && <span className="field-error">Vendor name is required</span>}
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="email">Email *</label>
                <input id="email" type="email" className="form-input" placeholder="vendor@example.com" name="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} required />
                {touched.email && !formData.email.trim() && <span className="field-error">Email is required</span>}
              </div>
            </div>

            <div className="modal-grid modal-grid-2">
              <div className="modal-field">
                <label className="form-label" htmlFor="phone">Phone</label>
                <input id="phone" className="form-input" placeholder="+1-555-0000" name="phone" value={formData.phone} onChange={handleChange} />
              </div>
              <div className="modal-field">
                <label className="form-label" htmlFor="contact_person">Contact Person</label>
                <input id="contact_person" className="form-input" placeholder="John Doe" name="contact_person" value={formData.contact_person} onChange={handleChange} />
              </div>
            </div>

            <div className="modal-field">
              <label className="form-label" htmlFor="address">Address</label>
              <textarea id="address" className="form-input textarea-resize-vertical" placeholder="Vendor address..." name="address" value={formData.address} onChange={handleChange} rows={2} />
            </div>

            <div className="modal-checkbox-field">
              <input type="checkbox" id="is_active" checked={formData.is_active} onChange={handleCheckboxChange} />
              <label htmlFor="is_active">Active vendor</label>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn btn-primary btn-sm">
              {loading ? <Loader2 size={14} className="animate-spin" /> : vendor ? 'Save Changes' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}