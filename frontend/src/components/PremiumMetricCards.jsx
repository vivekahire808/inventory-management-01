import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

export default function PremiumMetricCards({ products = [], reorders = [] }) {
  const metrics = [
    {
      label: 'Total Inventory Value',
      value: products.reduce((sum, p) => sum + (p.available_quantity * p.cost_price), 0),
      format: (v) => `₹${(v / 100000).toFixed(1)}L`,
      icon: '💰',
      color: 'from-emerald-500 to-teal-600',
      lightColor: 'from-emerald-400/20 to-teal-500/20',
    },
    {
      label: 'Low Stock Alerts',
      value: products.filter(p => p.available_quantity < p.low_stock_threshold).length,
      format: (v) => v,
      icon: '⚠️',
      color: 'from-orange-500 to-red-600',
      lightColor: 'from-orange-400/20 to-red-500/20',
    },
    {
      label: 'Active Reorders',
      value: reorders.filter(r => r.reorder_status === 'PENDING').length,
      format: (v) => v,
      icon: '🔄',
      color: 'from-blue-500 to-purple-600',
      lightColor: 'from-blue-400/20 to-purple-500/20',
    },
    {
      label: 'Total Products',
      value: products.length,
      format: (v) => v,
      icon: '📦',
      color: 'from-indigo-500 to-blue-600',
      lightColor: 'from-indigo-400/20 to-blue-500/20',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-8 py-6"
    >
      {metrics.map((metric, idx) => (
        <motion.div
          key={idx}
          variants={cardVariants}
          whileHover={{ y: -8, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${metric.color} p-6 cursor-pointer group shadow-lg`}
        >
          {/* Animated background gradient */}
          <motion.div
            className={`absolute inset-0 bg-gradient-to-br ${metric.lightColor} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
            animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
            transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
          />

          {/* Glass morphism effect */}
          <div className="absolute inset-0 backdrop-blur-sm opacity-20" />

          {/* Content */}
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-3xl">{metric.icon}</span>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, repeatType: 'loop', ease: 'linear' }}
                className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
              >
                <TrendingUp size={20} className="text-white" />
              </motion.div>
            </div>

            <p className="text-white/80 text-sm font-medium mb-2">{metric.label}</p>
            <div className="flex items-baseline gap-2 mb-4">
              <h3 className="text-4xl font-bold text-white">
                {metric.format(metric.value)}
              </h3>
            </div>

            <div className="flex items-center gap-2 text-white/70 text-xs font-semibold">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white/50 animate-pulse" />
                Live
              </span>
              <ChevronRight size={14} />
            </div>
          </div>

          {/* Bottom accent */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-white/0 to-white/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </motion.div>
      ))}
    </motion.div>
  );
}
