import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Boxes, Store, Truck, Bell } from 'lucide-react';

export default function MobileNav({ activeTab, setActiveTab, unreadCount = 0 }) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'reorders', label: 'Reorders', icon: Truck },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
  ];

  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <ul className="mobile-nav-items">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <li key={item.id}>
              <motion.button
                className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                whileTap={{ scale: 0.9 }}
              >
                <motion.div
                  className="mobile-nav-icon-wrapper"
                  animate={{
                    scale: isActive ? 1.1 : 1,
                    backgroundColor: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <Icon 
                    size={22} 
                    strokeWidth={isActive ? 2.5 : 2} 
                    className="mobile-nav-icon"
                    aria-hidden="true"
                  />
                  {item.badge > 0 && (
                    <motion.span
                      className="mobile-nav-badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                      aria-label={`${item.badge} unread`}
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </motion.span>
                  )}
                </motion.div>
                <motion.span
                  className="mobile-nav-label"
                  animate={{
                    color: isActive ? '#6366f1' : '#64748b',
                    fontWeight: isActive ? 600 : 500,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  {item.label}
                </motion.span>
                {isActive && (
                  <motion.div
                    className="mobile-nav-indicator"
                    layoutId="mobile-nav-indicator"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

