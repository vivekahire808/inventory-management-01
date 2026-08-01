import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { RefreshCw, Eye, Loader2, Plus, Truck, X, TrendingUp, AlertTriangle } from 'lucide-react';
import ReorderDetailModal from '../components/ReorderDetailModal';
import PremiumButton from '../components/PremiumButton';
import PremiumSkeleton from '../components/PremiumSkeleton';
import { useToast } from '../components/Toast';
import { reorderProduct } from '../services/api';

export default function ReordersPage({ products = [], reorders = [], fetchProducts, fetchReorders }) {
  const { success, error: showError } = useToast();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedReorderDetail, setSelectedReorderDetail] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [hoveredRow, setHoveredRow] = useState(null);
  const limit = 8;

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      await fetchReorders();
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReorders();
    setTimeout(() => setRefreshing(false), 500);
  };

  const filteredReorders = reorders.filter(r => statusFilter === 'ALL' || r.reorder_status === statusFilter);
  const totalPages = Math.ceil(filteredReorders.length / limit);
  const paginatedReorders = filteredReorders.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    setPage(1);
  }, [statusFilter]);

  // GSAP animations for reorder rows
  useEffect(() => {
    if (!loading && filteredReorders.length > 0) {
      gsap.from('[data-reorder-row]', {
        opacity: 0,
        x: -30,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power2.out',
      });
    }
  }, [loading, filteredReorders]);

  const selectedProduct = products.find(product => String(product.id) === String(productId));
  const defaultQuantity = selectedProduct
    ? Math.max(20, selectedProduct.low_stock_threshold * 2 - selectedProduct.available_quantity)
    : 0;

  const openCreateReorder = () => {
    const firstProduct = products[0];
    setProductId(firstProduct ? String(firstProduct.id) : '');
    setQuantity(firstProduct ? String(Math.max(20, firstProduct.low_stock_threshold * 2 - firstProduct.available_quantity)) : '');
    setError('');
    setIsCreateOpen(true);
  };

  const handleProductChange = (event) => {
    const nextProduct = products.find(product => String(product.id) === event.target.value);
    setProductId(event.target.value);
    setQuantity(nextProduct ? String(Math.max(20, nextProduct.low_stock_threshold * 2 - nextProduct.available_quantity)) : '');
  };

  const handleCreateReorder = async (event) => {
    event.preventDefault();
    if (!productId) return setError('Select a product to reorder.');
    setSubmitting(true);
    setError('');
    try {
      await reorderProduct(productId, Number(quantity));
      await Promise.all([fetchProducts(), fetchReorders()]);
      setIsCreateOpen(false);
      success('Reorder created successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create reorder.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusClass = (s) => {
    switch (s) {
      case 'COMPLETED': return 'bg-emerald-500/20 text-emerald-300';
      case 'PROCESSING': return 'bg-blue-500/20 text-blue-300';
      case 'PENDING': return 'bg-amber-500/20 text-amber-300';
      case 'FAILED': return 'bg-red-500/20 text-red-300';
      default: return 'bg-amber-500/20 text-amber-300';
    }
  };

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
          <h1 className="text-4xl font-bold text-white">Supplier Reorders</h1>
          <p className="text-slate-400 mt-2">Track and manage supplier reorder requests</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </motion.button>
      </motion.div>

      {/* Status Filter Pills */}
      <motion.div variants={itemVariants} className="flex gap-3 flex-wrap">
        {['ALL', 'PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'].map(st => (
          <motion.button
            key={st}
            onClick={() => setStatusFilter(st)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              statusFilter === st
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-slate-700/50 border border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
          </motion.button>
        ))}
      </motion.div>

      {/* Reorders Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 overflow-hidden shadow-xl"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-850">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Reorder Requests</h2>
              <p className="text-slate-400 text-sm mt-1">{filteredReorders.length} requests</p>
            </div>
            <PremiumButton
              variant="primary"
              size="md"
              onClick={openCreateReorder}
              disabled={!products.length}
            >
              <Plus size={18} /> Create Reorder
            </PremiumButton>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-850/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Product</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Qty</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Supplier</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Total Cost</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Date</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8">
                    <PremiumSkeleton type="table" count={5} />
                  </td>
                </tr>
              ) : paginatedReorders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <Truck size={48} className="mx-auto text-slate-500 mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">No reorders found</h3>
                      <p className="text-slate-400">Create a reorder to start tracking supplier orders</p>
                    </motion.div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {paginatedReorders.map((r, idx) => (
                    <motion.tr
                      key={r.id}
                      data-reorder-row
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: idx * 0.05 }}
                      onMouseEnter={() => setHoveredRow(idx)}
                      onMouseLeave={() => setHoveredRow(null)}
                      className={`border-b border-slate-700 transition-colors ${
                        hoveredRow === idx ? 'bg-slate-700/50' : 'hover:bg-slate-750/30'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <code className="text-white font-mono font-bold">#{r.id}</code>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white font-semibold">{r.product_name}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-white font-semibold">{r.quantity_ordered}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-300">{r.supplier_name}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-green-400 font-bold">₹{parseFloat(r.total_cost).toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <motion.span
                          className={`inline-block px-3 py-1 rounded-lg font-semibold text-sm ${getStatusClass(r.reorder_status)}`}
                          animate={
                            r.reorder_status === 'PENDING'
                              ? { scale: [1, 1.05, 1] }
                              : r.reorder_status === 'PROCESSING'
                              ? { rotate: [0, 360] }
                              : {}
                          }
                          transition={{
                            duration: 2,
                            repeat: r.reorder_status === 'PENDING' || r.reorder_status === 'PROCESSING' ? Infinity : 0,
                            ease: 'easeInOut',
                          }}
                        >
                          {r.reorder_status === 'PROCESSING' && <Loader2 size={12} className="animate-spin inline mr-1" />}
                          {r.reorder_status}
                        </motion.span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">
                        {new Date(r.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <motion.div
                          className="flex items-center justify-end gap-2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: hoveredRow === idx ? 1 : 0.3 }}
                          transition={{ duration: 0.2 }}
                        >
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedReorderDetail(r)}
                            className="p-2 hover:bg-blue-600/20 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                            title="View details"
                          >
                            <Eye size={16} />
                          </motion.button>
                        </motion.div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <motion.div
            className="px-8 py-6 border-t border-slate-700 bg-slate-850/50 flex items-center justify-between"
            layoutId="pagination"
          >
            <p className="text-sm text-slate-400">
              Page {page} of {totalPages} • {filteredReorders.length} total
            </p>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: page > 1 ? 1.05 : 1 }}
                whileTap={{ scale: page > 1 ? 0.95 : 1 }}
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50"
              >
                Previous
              </motion.button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <motion.button
                  key={p}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                    page === p
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'border border-slate-600 text-slate-300 hover:bg-slate-700/50'
                  }`}
                >
                  {p}
                </motion.button>
              ))}
              <motion.button
                whileHover={{ scale: page < totalPages ? 1.05 : 1 }}
                whileTap={{ scale: page < totalPages ? 0.95 : 1 }}
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50"
              >
                Next
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Modals */}
      <ReorderDetailModal
        isOpen={!!selectedReorderDetail}
        onClose={() => setSelectedReorderDetail(null)}
        reorder={selectedReorderDetail}
      />

      {isCreateOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center"
          onClick={() => setIsCreateOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-md z-50"
            onClick={event => event.stopPropagation()}
          >
            <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 shadow-2xl overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-850 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-white">Create Reorder</h3>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsCreateOpen(false)}
                  className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </motion.button>
              </div>
              <form onSubmit={handleCreateReorder}>
                <div className="px-8 py-6 space-y-4">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm"
                    >
                      {error}
                    </motion.div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Product</label>
                    <select value={productId} onChange={handleProductChange} className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" required>
                      {products.map(product => <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">Quantity to add</label>
                    <input type="number" min="1" value={quantity} onChange={event => setQuantity(event.target.value)} className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" required />
                    {selectedProduct && <p className="text-xs text-slate-400 mt-1">Default: {defaultQuantity} units. Current stock: {selectedProduct.available_quantity}; new stock: {selectedProduct.available_quantity + (Number(quantity) || 0)}.</p>}
                  </div>
                </div>
                <div className="px-8 py-6 border-t border-slate-700 bg-slate-850/50 flex gap-3 justify-end">
                  <motion.button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <PremiumButton variant="primary" size="md" onClick={handleCreateReorder} isLoading={submitting}>
                    <Truck size={18} /> {submitting ? 'Creating...' : 'Create Reorder'}
                  </PremiumButton>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
