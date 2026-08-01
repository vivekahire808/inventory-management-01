import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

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
    transition: { duration: 0.8, ease: 'easeOut' },
  },
};

export default function PremiumDashboard({ products = [], reorders = [], analytics = null }) {
  // Calculate key metrics
  const totalProducts = products.length;
  const lowStockItems = products.filter(p => p.available_quantity < p.low_stock_threshold).length;
  const totalValue = products.reduce((sum, p) => sum + (p.available_quantity * p.cost_price), 0);
  const pendingReorders = reorders.filter(r => r.reorder_status === 'PENDING').length;

  // Prepare chart data
  const inventoryData = products.slice(0, 8).map(p => ({
    name: p.name.substring(0, 10),
    quantity: p.available_quantity,
    threshold: p.low_stock_threshold,
  }));

  const categoryData = products.reduce((acc, p) => {
    const existing = acc.find(c => c.name === p.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: p.category, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

  const MetricCard = ({ title, value, icon: Icon, trend, color }) => (
    <motion.div
      variants={itemVariants}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} p-6 text-white shadow-xl`}
      whileHover={{ scale: 1.05, y: -5 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <div className="absolute top-0 right-0 opacity-10">
        <Icon size={80} strokeWidth={1} />
      </div>
      <div className="relative z-10">
        <p className="text-sm font-medium opacity-90 mb-2">{title}</p>
        <h3 className="text-4xl font-bold mb-2">{value}</h3>
        {trend && (
          <p className={`text-xs font-semibold ${trend > 0 ? 'text-green-300' : 'text-red-300'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% from last week
          </p>
        )}
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-black opacity-10" />
    </motion.div>
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 p-8 bg-slate-950 min-h-screen"
    >
      {/* Premium Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <h1 className="text-4xl font-bold text-white">Inventory Dashboard</h1>
        <p className="text-slate-400">Real-time inventory and reorder analytics</p>
      </motion.div>

      {/* Key Metrics Grid */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <MetricCard
          title="Total Products"
          value={totalProducts}
          icon={() => <span className="text-6xl">📦</span>}
          trend={5}
          color="from-blue-600 to-blue-700"
        />
        <MetricCard
          title="Low Stock Items"
          value={lowStockItems}
          icon={() => <span className="text-6xl">⚠️</span>}
          trend={-2}
          color="from-orange-600 to-orange-700"
        />
        <MetricCard
          title="Inventory Value"
          value={`₹${(totalValue / 100000).toFixed(1)}L`}
          icon={() => <span className="text-6xl">💰</span>}
          trend={8}
          color="from-green-600 to-green-700"
        />
        <MetricCard
          title="Pending Reorders"
          value={pendingReorders}
          icon={() => <span className="text-6xl">🔄</span>}
          trend={3}
          color="from-purple-600 to-purple-700"
        />
      </motion.div>

      {/* Charts Section */}
      <motion.div
        variants={containerVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Inventory Levels */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 border border-slate-700 shadow-xl"
          whileHover={{ boxShadow: '0 25px 50px rgba(99, 102, 241, 0.2)' }}
        >
          <h2 className="text-lg font-bold text-white mb-4">Inventory Levels</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={inventoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              <Legend />
              <Bar dataKey="quantity" fill="#6366f1" radius={[8, 8, 0, 0]} />
              <Bar dataKey="threshold" fill="#ef4444" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 border border-slate-700 shadow-xl"
          whileHover={{ boxShadow: '0 25px 50px rgba(99, 102, 241, 0.2)' }}
        >
          <h2 className="text-lg font-bold text-white mb-4">Category Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value">
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 border border-slate-700 shadow-xl"
      >
        <h2 className="text-lg font-bold text-white mb-4">Recent Reorders</h2>
        <div className="space-y-3">
          {reorders.slice(0, 5).map((reorder, idx) => (
            <motion.div
              key={reorder.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors"
            >
              <div>
                <p className="text-white font-medium">Reorder #{reorder.id}</p>
                <p className="text-slate-400 text-sm">{reorder.product_name}</p>
              </div>
              <div className="text-right">
                <p className="text-white font-semibold">₹{reorder.total_cost.toFixed(2)}</p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  reorder.reorder_status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'
                }`}>
                  {reorder.reorder_status}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
