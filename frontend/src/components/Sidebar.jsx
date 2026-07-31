import React from 'react';
import { LayoutDashboard, Boxes, Truck, Store, Plus, Package } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, lowStockCount, onAddProduct }) {
  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
  ];

  const managementNav = [
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'reorders', label: 'Reorders', icon: Truck, badge: lowStockCount },
    { id: 'analytics', label: 'Analytics', icon: LayoutDashboard },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Package size={22} strokeWidth={2.5} />
        </div>
        <div className="sidebar-brand-text">
          <h1>Invio</h1>
          <span className="sidebar-brand-sub">Inventory Management</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group">
          <span className="nav-group-label">Main</span>
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} strokeWidth={2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="nav-group">
          <span className="nav-group-label">Management</span>
          {managementNav.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={20} strokeWidth={2} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="sidebar-footer">
        <button onClick={onAddProduct} className="sidebar-add-btn">
          <Plus size={18} strokeWidth={2.5} />
          <span>Add Product</span>
        </button>
      </div>
    </aside>
  );
}
