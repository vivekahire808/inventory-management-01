import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumTabs({
  tabs = [],
  activeTab,
  onTabChange,
  variant = 'default',
  className = '',
}) {
  const variants = {
    default: 'bg-slate-800/50 border border-slate-700',
    pills: 'bg-transparent',
    underline: 'bg-transparent border-b border-slate-700',
  };

  return (
    <div className={`relative ${className}`}>
      <div className={`flex items-center gap-1 p-1 rounded-xl ${variants[variant]}`}>
        {tabs.map((tab, idx) => {
          const isActive = activeTab === tab.id || activeTab === tab.value;

          return (
            <motion.button
              key={tab.id || tab.value}
              onClick={() => onTabChange?.(tab.id || tab.value)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                relative flex-1 px-4 py-2.5 rounded-lg
                text-sm font-medium transition-colors
                ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-300'}
              `}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              
              <div className="relative z-10 flex items-center justify-center gap-2">
                {tab.icon && <span>{tab.icon}</span>}
                <span>{tab.label}</span>
                {tab.badge && (
                  <motion.span
                    className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-bold"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                  >
                    {tab.badge}
                  </motion.span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
