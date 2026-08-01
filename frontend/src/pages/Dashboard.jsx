import React from "react";
import { motion } from "framer-motion";
import PremiumDashboard from "../components/PremiumDashboard";
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Dashboard({ products = [], reorders = [], analytics = null }) {
  const lowStockProducts = products.filter(
    p => (p.available_quantity || 0) < (p.low_stock_threshold || p.threshold_limit || 10)
  );

  const recentReorders = [...reorders]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5);

  // Prepare chart data
  const inventoryTrendData = products.slice(0, 10).map(p => ({
    name: p.name.substring(0, 8),
    inventory: p.available_quantity,
    threshold: p.low_stock_threshold,
  }));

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
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-8"
    >
      {/* Premium Dashboard with Charts */}
      <PremiumDashboard products={products} reorders={reorders} analytics={analytics} />

      {/* Inventory Trend Chart */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
        whileHover={{ boxShadow: "0 25px 50px rgba(99, 102, 241, 0.2)" }}
      >
        <h2 className="text-2xl font-bold text-white mb-6">Inventory Levels Overview</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={inventoryTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
              }}
              cursor={{ fill: "rgba(99, 102, 241, 0.1)" }}
            />
            <Legend />
            <Bar dataKey="inventory" fill="#6366f1" radius={[8, 8, 0, 0]} animationDuration={800} />
            <Bar dataKey="threshold" fill="#ef4444" radius={[8, 8, 0, 0]} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Low Stock & Recent Reorders */}
      <motion.div
        variants={containerVariants}
        className="grid lg:grid-cols-2 gap-6"
      >
        {/* Low Stock Products */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
          whileHover={{ boxShadow: "0 25px 50px rgba(99, 102, 241, 0.2)" }}
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">⚠️</span>
            <div>
              <h2 className="text-2xl font-bold text-white">Low Stock Products</h2>
              <p className="text-slate-400 text-sm">{lowStockProducts.length} items below threshold</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {lowStockProducts.length === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-400 text-sm text-center py-8"
              >
                ✓ No low stock products. All items are above threshold.
              </motion.p>
            )}
            {lowStockProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ backgroundColor: "rgba(71, 85, 105, 0.3)" }}
                className="flex justify-between items-center p-3 rounded-lg bg-slate-700/20 border border-slate-700/50 transition-all"
              >
                <div className="flex-1">
                  <h3 className="text-white font-semibold">{product.name}</h3>
                  <p className="text-xs text-slate-400">SKU: {product.sku}</p>
                </div>
                <motion.span
                  className="bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {product.available_quantity} Left
                </motion.span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Reorders */}
        <motion.div
          variants={itemVariants}
          className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-8 border border-slate-700 shadow-xl"
          whileHover={{ boxShadow: "0 25px 50px rgba(99, 102, 241, 0.2)" }}
        >
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🔄</span>
            <div>
              <h2 className="text-2xl font-bold text-white">Recent Reorders</h2>
              <p className="text-slate-400 text-sm">{recentReorders.length} recent orders</p>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentReorders.length === 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-400 text-sm text-center py-8"
              >
                No reorders yet.
              </motion.p>
            )}
            {recentReorders.map((reorder, idx) => (
              <motion.div
                key={reorder.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ backgroundColor: "rgba(71, 85, 105, 0.3)" }}
                className="flex justify-between items-center p-3 rounded-lg bg-slate-700/20 border border-slate-700/50 transition-all"
              >
                <div className="flex-1">
                  <p className="text-white font-semibold">Reorder #{reorder.id}</p>
                  <p className="text-xs text-slate-400">{reorder.product_name || "Product"}</p>
                </div>
                <motion.span
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ml-2 ${
                    reorder.reorder_status === "COMPLETED"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : reorder.reorder_status === "PROCESSING"
                      ? "bg-blue-500/20 text-blue-300"
                      : reorder.reorder_status === "FAILED"
                      ? "bg-red-500/20 text-red-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                  animate={{ opacity: [1, 0.7, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {reorder.reorder_status}
                </motion.span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
