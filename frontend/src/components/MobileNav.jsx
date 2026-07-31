import React from 'react';
import { LayoutDashboard, Boxes, Store, Truck } from 'lucide-react';

export default function MobileNav({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'reorders', label: 'Reorders', icon: Truck }
  ];

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <ul className="mobile-nav-items">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <li key={item.id}>
              <button
                className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="mobile-nav-icon">
                  <Icon size={22} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="mobile-nav-label">{item.label}</span>
                {isActive && <span className="mobile-nav-indicator" />}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
