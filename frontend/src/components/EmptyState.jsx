import React from 'react';
import { motion } from 'framer-motion';
import { Package, Store, Truck, BarChart3, Inbox, SearchX } from 'lucide-react';

export default function EmptyState({ 
  type = 'default', 
  title = 'No data found', 
  description = 'Start by adding your first item',
  actionLabel,
  onAction,
  icon: CustomIcon
}) {
  const icons = {
    products: Package,
    vendors: Store,
    reorders: Truck,
    analytics: BarChart3,
    default: Inbox,
    search: SearchX,
  };

  const Icon = CustomIcon || icons[type] || icons.default;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      <motion.div
        className="relative mb-6"
        animate={{ 
          y: [0, -10, 0],
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: 'easeInOut' 
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-full blur-3xl" />
        <div className="relative p-6 rounded-full bg-slate-800/50 border border-slate-700">
          <Icon size={48} className="text-slate-400" />
        </div>
      </motion.div>

      <motion.h3
        className="text-2xl font-bold text-white mb-2 text-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {title}
      </motion.h3>

      <motion.p
        className="text-slate-400 text-center max-w-md mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        {description}
      </motion.p>

      {actionLabel && onAction && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAction}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
        >
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
