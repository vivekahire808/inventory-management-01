import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Search, RefreshCw, Package, Edit2, Eye } from 'lucide-react';
import ProductModal from '../components/ProductModal';
import StockUpdateModal from '../components/StockUpdateModal';
import ConfirmDialog from '../components/ConfirmDialog';
import PremiumButton from '../components/PremiumButton';
import PremiumSkeleton from '../components/PremiumSkeleton';
import { useToast } from '../components/Toast';
import { createProduct, updateProduct, deleteProduct, updateStock } from '../services/api';

export default function InventoryPage({ products = [], vendors = [], fetchProducts, fetchReorders, forceAddModal = false, onProductSaved, onModalClose }) {
  const { success, error: showError } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [stockUpdatingProduct, setStockUpdatingProduct] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hoveredRow, setHoveredRow] = useState(null);
  const limit = 8;

  useEffect(() => {
    if (forceAddModal) {
      setEditingProduct(null);
      setIsProductModalOpen(true);
    }
  }, [forceAddModal]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      await fetchProducts();
      await fetchReorders();
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredProducts.length / limit);
  const paginatedProducts = filteredProducts.slice((page - 1) * limit, page * limit);

  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  const handleCreateOrUpdateProduct = async (formData) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, formData);
    } else {
      await createProduct(formData);
    }
    await Promise.all([fetchProducts(), fetchReorders()]);
    if (onProductSaved) onProductSaved();
    success('Product saved successfully');
  };

  const handleDeleteProduct = async () => {
    if (!deleteConfirm) return;
    const deletedName = deleteConfirm.name;
    try {
      await deleteProduct(deleteConfirm.id);
      await Promise.all([fetchProducts(), fetchReorders()]);
      setDeleteConfirm(null);
      success(`Deleted "${deletedName}"`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete product');
    }
  };

  const handleStockUpdateSave = async (id, payload) => {
    await updateStock(id, payload);
    await Promise.all([fetchProducts(), fetchReorders()]);
    success('Stock updated successfully');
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

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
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
          <h1 className="text-4xl font-bold text-white">Inventory</h1>
          <p className="text-slate-400 mt-2">Manage your product inventory and stock levels</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => { fetchProducts(); fetchReorders(); }}
          className="px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-all flex items-center gap-2"
        >
          <RefreshCw size={16} /> Refresh
        </motion.button>
      </motion.div>

      {/* Search Bar */}
      <motion.div variants={itemVariants} className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
        <motion.input
          type="text"
          className="w-full bg-slate-700/50 border border-slate-600 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          placeholder="Search by product name or SKU..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          whileFocus={{ scale: 1.01 }}
        />
      </motion.div>

      {/* Products Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 overflow-hidden shadow-xl"
      >
        {/* Table Header */}
        <div className="px-8 py-6 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-850">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Products</h2>
              <p className="text-slate-400 text-sm mt-1">{filteredProducts.length} items</p>
            </div>
            <PremiumButton
              variant="primary"
              size="md"
              onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }}
            >
              <Plus size={18} /> Add Product
            </PremiumButton>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-850/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">SKU</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Quantity</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Threshold</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Price</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Supplier</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8">
                    <PremiumSkeleton type="table" count={5} />
                  </td>
                </tr>
              ) : paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <Package size={48} className="mx-auto text-slate-500 mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">No products found</h3>
                      <p className="text-slate-400">Add your first product or adjust your search criteria</p>
                    </motion.div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {paginatedProducts.map((p, idx) => (
                    <motion.tr
                      key={p.id}
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      onMouseEnter={() => setHoveredRow(idx)}
                      onMouseLeave={() => setHoveredRow(null)}
                      className={`border-b border-slate-700 transition-colors ${
                        hoveredRow === idx ? 'bg-slate-700/50' : 'hover:bg-slate-750/30'
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-white font-semibold">{p.name}</p>
                          <p className="text-xs text-slate-400 mt-1">{p.category || 'General'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-slate-300 font-mono text-sm">{p.sku}</code>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <motion.span
                          className={`inline-block px-3 py-1 rounded-lg font-semibold text-sm ${
                            p.available_quantity === 0
                              ? 'bg-red-500/20 text-red-300'
                              : p.available_quantity < p.low_stock_threshold
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-green-500/20 text-green-300'
                          }`}
                          animate={
                            p.available_quantity < p.low_stock_threshold
                              ? { scale: [1, 1.05, 1] }
                              : {}
                          }
                          transition={{
                            duration: 2,
                            repeat: p.available_quantity < p.low_stock_threshold ? Infinity : 0,
                          }}
                        >
                          {p.available_quantity}
                        </motion.span>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-400">{p.low_stock_threshold}</td>
                      <td className="px-6 py-4 text-right text-white font-semibold">
                        ₹{parseFloat(p.cost_price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-slate-300">{p.supplier_name || 'N/A'}</td>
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
                            onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }}
                            className="p-2 hover:bg-blue-600/20 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                            title="Edit product"
                          >
                            <Edit2 size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setStockUpdatingProduct(p); setIsStockModalOpen(true); }}
                            className="p-2 hover:bg-amber-600/20 rounded-lg text-amber-400 hover:text-amber-300 transition-colors"
                            title="Update stock"
                          >
                            <Package size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setDeleteConfirm(p)}
                            className="p-2 hover:bg-red-600/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                            title="Delete product"
                          >
                            <Trash2 size={16} />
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
              Page {page} of {totalPages} • {filteredProducts.length} total items
            </p>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: page > 1 ? 1.05 : 1 }}
                whileTap={{ scale: page > 1 ? 0.95 : 1 }}
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </motion.button>
              <div className="flex items-center gap-1">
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
              </div>
              <motion.button
                whileHover={{ scale: page < totalPages ? 1.05 : 1 }}
                whileTap={{ scale: page < totalPages ? 0.95 : 1 }}
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Modals */}
      <ProductModal
        isOpen={isProductModalOpen}
        onClose={() => { setIsProductModalOpen(false); if (onModalClose) onModalClose(); }}
        onSave={handleCreateOrUpdateProduct}
        product={editingProduct}
        vendors={vendors}
      />
      <StockUpdateModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        onUpdateStock={handleStockUpdateSave}
        product={stockUpdatingProduct}
      />
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteProduct}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
      />
    </motion.div>
  );
}
