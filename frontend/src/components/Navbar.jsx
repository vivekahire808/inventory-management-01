import React, { useState } from 'react';
import { Package, Download, Bell, Volume2, VolumeX } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { exportProductsCSVUrl, exportReordersCSVUrl } from '../services/api';

export default function Navbar({ activeTab, setActiveTab }) {
  const { isConnected, unreadCount, soundEnabled, toggleSound } = useSocket();
  const [showExportMenu, setShowExportMenu] = useState(false);

  const pageTitle = {
    dashboard: 'Inventory Dashboard',
    inventory: 'Inventory Dashboard',
    vendors: 'Vendor Management',
    reorders: 'Supplier Reorders',
    notifications: 'Notifications',
    audit: 'Audit Logs',
    analytics: 'Analytics Dashboard',
    'add-product': 'Add New Product'
  };

  return (
    <header className="top-header">
      <div className="top-header-title">
        <span className="header-icon"><Package size={18} className="text-slate-400" aria-hidden="true" /></span>
        <span>{pageTitle[activeTab] || 'Inventory Dashboard'}</span>
      </div>

      <div className="top-header-actions">
        {/* Connection status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 600,
          background: isConnected ? 'rgba(5,150,105,0.15)' : 'rgba(220,38,38,0.15)',
          color: isConnected ? '#4ade80' : '#f87171',
          border: `1px solid ${isConnected ? 'rgba(5,150,105,0.3)' : 'rgba(220,38,38,0.3)'}`,
          fontFamily: 'var(--font-mono)'
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: isConnected ? '#059669' : '#dc2626',
            display: 'inline-block'
          }} />
          {isConnected ? 'Connected' : 'Offline'}
        </div>

        {/* Sound toggle */}
        <button
          onClick={toggleSound}
          className="btn btn-ghost"
          aria-label={soundEnabled ? 'Mute notifications' : 'Unmute notifications'}
          title={soundEnabled ? 'Mute' : 'Unmute'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        {/* Export CSV */}
        <div className="export-menu" style={{ position: 'relative' }}>
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="btn btn-outline btn-sm"
            aria-expanded={showExportMenu}
            aria-haspopup="true"
          >
            <Download size={14} /> Export CSV
          </button>
          {showExportMenu && (
            <div className="export-dropdown">
              <a
                href={exportProductsCSVUrl}
                download
                onClick={() => setShowExportMenu(false)}
                className="export-dropdown-item"
              >
                Export Inventory CSV
              </a>
              <a
                href={exportReordersCSVUrl}
                download
                onClick={() => setShowExportMenu(false)}
                className="export-dropdown-item"
              >
                Export Reorders CSV
              </a>
            </div>
          )}
        </div>

        {/* Notifications bell */}
        <button
          onClick={() => setActiveTab('notifications')}
          className="btn btn-ghost"
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'View notifications'}
          style={{ position: 'relative' }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
