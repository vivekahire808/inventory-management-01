import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, Boxes, Truck, Store, Plus, Package, BarChart3 } from 'lucide-react';

export default function EnhancedSidebar({ activeTab, setActiveTab, lowStockCount, onAddProduct }) {
  const mainNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
  ];

  const managementNav = [
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'reorders', label: 'Reorders', icon: Truck, badge: lowStockCount },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <aside className="sidebar">
      {/* Brand */}
      <motion.div 
        className="sidebar-brand"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3">
          <motion.div
            className="sidebar-logo"
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.6 }}
          >
            <Package size={24} strokeWidth={2.5} />
          </motion.div>
          <div>
            <h1 className="text-xl font-bold text-white">Invio</h1>
            <p className="text-xs text-slate-400">Inventory Pro</p>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <motion.div 
          className="nav-group"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <span className="nav-group-label">Main</span>
          {mainNav.map((item, idx) => (
            <NavItem
              key={item.id}
              item={item}
              isActive={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
              index={idx}
            />
          ))}
        </motion.div>

        <motion.div 
          className="nav-group"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <span className="nav-group-label">Management</span>
          {managementNav.map((item, idx) => (
            <NavItem
              key={item.id}
              item={item}
              isActive={activeTab === item.id}
              onClick={() => setActiveTab(item.id)}
              index={idx}
            />
          ))}
        </motion.div>
      </nav>

      {/* Footer with Add Product button */}
      <motion.div 
        className="sidebar-footer"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <motion.button
          onClick={onAddProduct}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className="sidebar-add-btn"
        >
          <Plus size={20} strokeWidth={2.5} />
          <span>Add Product</span>
        </motion.button>
      </motion.div>
    </aside>
  );
}

function NavItem({ item, isActive, onClick, index }) {
  const Icon = item.icon;

  return (
    <motion.button
      onClick={onClick}
      className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
      aria-current={isActive ? 'page' : undefined}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.3 }}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
    >
      <motion.div
        className="relative"
        animate={{
          scale: isActive ? 1.1 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <Icon 
          size={20} 
          strokeWidth={isActive ? 2.5 : 2} 
        />
        {isActive && (
          <motion.div
            className="absolute -inset-2 bg-blue-500/20 rounded-lg"
            layoutId="sidebar-active-bg"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </motion.div>

      <span className="relative z-10">{item.label}</span>

      {item.badge > 0 && (
        <motion.span
          className="nav-badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ 
            type: 'spring', 
            stiffness: 500, 
            damping: 15,
            delay: 0.2 
          }}
          whileHover={{ scale: 1.2 }}
        >
          {item.badge}
        </motion.span>
      )}
    </motion.button>
  );
}
