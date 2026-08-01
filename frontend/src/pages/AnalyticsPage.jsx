import React from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { RefreshCw, TrendingUp, Package, AlertTriangle, CheckCircle, Truck, DollarSign, Activity } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AnalyticsPage({ analytics, inventoryValue }) {
  if (!analytics) {
    return (
      <div>
        <h2 className="page-title">Analytics</h2>
        <div className="skeleton-card" style={{ marginTop: 20 }}>
          <div className="skeleton skeleton-title"></div>
          <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
          <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
        </div>
      </div>
    );
  }

  const metrics = [
    { label: 'Total Products', value: analytics.totalProducts, icon: Package, color: '#3b82f6', bgColor: 'from-blue-600 to-blue-700' },
    { label: 'Low Stock Items', value: analytics.lowStockCount, icon: AlertTriangle, color: '#f59e0b', bgColor: 'from-amber-600 to-orange-700' },
    { label: 'Inventory Value', value: `$${analytics.totalInventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: TrendingUp, color: '#22c55e', bgColor: 'from-green-600 to-emerald-700' },
    { label: 'Total Reorder Value', value: `$${analytics.totalReorderValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: Truck, color: '#6366f1', bgColor: 'from-indigo-600 to-purple-700' },
    { label: 'Processing Reorders', value: analytics.processingReorders, icon: Truck, color: '#6366f1', bgColor: 'from-blue-600 to-indigo-700' },
    { label: 'Completed Reorders', value: analytics.completedReorders, icon: CheckCircle, color: '#22c55e', bgColor: 'from-emerald-600 to-teal-700' },
    { label: 'Active Vendors', value: analytics.activeVendors, icon: Package, color: '#8b5cf6', bgColor: 'from-purple-600 to-pink-700' },
    { label: 'Health Score', value: `${analytics.healthScore}%`, icon: Activity, color: analytics.healthScore >= 80 ? '#22c55e' : analytics.healthScore >= 50 ? '#f59e0b' : '#ef4444', bgColor: analytics.healthScore >= 80 ? 'from-green-600 to-emerald-700' : analytics.healthScore >= 50 ? 'from-amber-600 to-orange-700' : 'from-red-600 to-rose-700' }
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

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  };

  const chartData = analytics.categoryBreakdown && Object.keys(analytics.categoryBreakdown).length > 0
    ? Object.entries(analytics.categoryBreakdown).map(([cat, data]) => ({
        name: cat,
        products: data.count,
        value: data.value,
      }))
    : [];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-slate-400 mt-2">Comprehensive inventory insights and metrics</p>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={idx}
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${m.bgColor} p-6 text-white shadow-xl`}
            >
              <div className="absolute top-0 right-0 opacity-10">
                <Icon size={80} strokeWidth={1} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Icon size={20} />
                  </div>
                  <span className="text-sm font-medium opacity-90">{m.label}</span>
                </div>
                <h3 className="text-3xl font-bold">{m.value}</h3>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-black opacity-10" />
            </motion.div>
          );
        })}
      </motion.div>

      {/* Category Breakdown Chart */}
      {chartData.length > 0 && (
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
          whileHover={{ boxShadow: '0 25px 50px rgba(99, 102, 241, 0.2)' }}
        >
          <h2 className="text-2xl font-bold text-white mb-6">Category Breakdown</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="products" fill="#6366f1" radius={[8, 8, 0, 0]} animationDuration={800} />
              <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Category Breakdown Table */}
      {analytics.categoryBreakdown && Object.keys(analytics.categoryBreakdown).length > 0 && (
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Category Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-850/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Category</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Products</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Value</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(analytics.categoryBreakdown).map(([cat, data], idx) => (
                  <motion.tr
                    key={cat}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-white font-semibold">{cat}</span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-300">{data.count}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-green-400 font-bold">${data.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Inventory Value Breakdown */}
      {inventoryValue && (
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
        >
          <h2 className="text-2xl font-bold text-white mb-2">Inventory Value Breakdown</h2>
          <p className="text-slate-400 text-sm mb-6">Total: ${inventoryValue.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-850/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Product</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">SKU</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Qty</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Unit Cost</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Total Value</th>
                </tr>
              </thead>
              <tbody>
                {inventoryValue.data.slice(0, 10).map((item, idx) => (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="border-b border-slate-700 hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-white font-semibold">{item.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <code className="text-slate-300 font-mono text-sm">{item.sku}</code>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-300">{item.quantity}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-slate-300 font-mono">${item.unitCost.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-green-400 font-bold">${item.totalValue.toFixed(2)}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
