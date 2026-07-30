import React from 'react';
import { LayoutDashboard, Boxes, Truck, Store, Plus } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, lowStockCount, onAddProduct }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'add-product', label: 'Add Product', icon: Plus, isAction: true },
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'reorders', label: 'Reorders', icon: Truck },
    { id: 'analytics', label: 'Analytics', icon: LayoutDashboard }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>Inventory System</h1>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => item.isAction ? onAddProduct() : setActiveTab(item.id)}
              className={`sidebar-nav-item ${isActive ? 'active' : ''} ${item.isAction ? 'action-item' : ''}`}
            >
              <Icon />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
