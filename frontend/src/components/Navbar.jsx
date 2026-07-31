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
        <span className="header-icon"><Package size={18} strokeWidth={2} aria-hidden="true" /></span>
        <span>{pageTitle[activeTab] || 'Inventory Dashboard'}</span>
      </div>

      <div className="top-header-actions">
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          <span className="connection-dot" />
          <span className="connection-text">{isConnected ? 'Connected' : 'Offline'}</span>
        </div>

        <button
          onClick={toggleSound}
          className="btn btn-ghost btn-icon"
          aria-label={soundEnabled ? 'Mute notifications' : 'Unmute notifications'}
          title={soundEnabled ? 'Mute' : 'Unmute'}
        >
          {soundEnabled ? <Volume2 size={16} strokeWidth={2} /> : <VolumeX size={16} strokeWidth={2} />}
        </button>

        <div className="export-menu">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="btn btn-outline btn-sm"
            aria-expanded={showExportMenu}
            aria-haspopup="true"
          >
            <Download size={14} strokeWidth={2} /> Export CSV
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

        <button
          onClick={() => setActiveTab('notifications')}
          className="btn btn-ghost btn-icon btn-notification"
          aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'View notifications'}
        >
          <Bell size={16} strokeWidth={2} />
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
