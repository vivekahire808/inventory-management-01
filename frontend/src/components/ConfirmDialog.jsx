import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = false }) {
  if (!isOpen) return null;

  return (
    <div className="confirm-overlay" onClick={onClose}>
      <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ padding: '8px 12px', borderRadius: 10, background: danger ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)', color: danger ? '#f87171' : '#3b82f6' }}>
            <AlertTriangle size={20} />
          </div>
          <h3>{title}</h3>
        </div>
        <p>{message}</p>
        <div className="confirm-dialog-actions">
          <button onClick={onClose} className="btn btn-outline btn-sm">Cancel</button>
          <button onClick={onConfirm} className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}