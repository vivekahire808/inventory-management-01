import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { Plus, Edit2, Trash2, Search, RefreshCw, Store, Package, Mail, Phone } from 'lucide-react';
import VendorModal from '../components/VendorModal';
import ProductVendorModal from '../components/ProductVendorModal';
import ConfirmDialog from '../components/ConfirmDialog';
import PremiumButton from '../components/PremiumButton';
import PremiumSkeleton from '../components/PremiumSkeleton';
import { useToast } from '../components/Toast';
import { getVendors, createVendor, updateVendor, deleteVendor, addProductToVendor, removeProductFromVendor, getVendorProducts } from '../services/api';

export default function VendorsPage({ products = [] }) {
  const { success, error: showError } = useToast();
  const [vendors, setVendors] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [isProductVendorModalOpen, setIsProductVendorModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [vendorProducts, setVendorProducts] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hoveredRow, setHoveredRow] = useState(null);
  const limit = 8;

  const fetchVendors = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getVendors({ page, limit });
      if (res.data.success) {
        setVendors(res.data.data);
        setTotalPages(res.data.totalPages || 1);
      } else {
        const msg = res.data?.error || 'Failed to load vendors';
        setError(msg);
        setVendors([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error('Failed to fetch vendors:', err);
      setError(err?.message || 'Failed to load vendors');
      setVendors([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [page]);

  useEffect(() => {
    if (!loading && vendors.length > 0) {
      gsap.from('[data-vendor-card]', {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.08,
        ease: 'back.out',
      });
    }
  }, [loading, vendors]);

  const filteredVendors = vendors.filter(v =>
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateOrUpdateVendor = async (formData) => {
    if (editingVendor) {
      await updateVendor(editingVendor.id, formData);
    } else {
      await createVendor(formData);
    }
    await fetchVendors();
    success(editingVendor ? 'Vendor updated successfully' : 'Vendor created successfully');
  };

  const handleDeleteVendor = async () => {
    if (!deleteConfirm) return;
    const deletedName = deleteConfirm.name;
    try {
      await deleteVendor(deleteConfirm.id);
      await fetchVendors();
      setDeleteConfirm(null);
      success(`Deleted vendor "${deletedName}"`);
    } catch (err) {
      showError(err.response?.data?.error || 'Failed to delete vendor');
    }
  };

  const handleViewProducts = async (vendor) => {
    setSelectedVendor(vendor);
    try {
      const res = await getVendorProducts(vendor.id);
      if (res.data.success) {
        setVendorProducts(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch vendor products:', err);
    }
    setIsProductVendorModalOpen(true);
  };

  const handleAddProductToVendor = async (productId) => {
    if (!selectedVendor) return;
    try {
      await addProductToVendor(selectedVendor.id, productId);
      const res = await getVendorProducts(selectedVendor.id);
      if (res.data.success) setVendorProducts(res.data.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add product');
    }
  };

  const handleRemoveProductFromVendor = async (productId) => {
    if (!selectedVendor) return;
    try {
      await removeProductFromVendor(selectedVendor.id, productId);
      const res = await getVendorProducts(selectedVendor.id);
      if (res.data.success) setVendorProducts(res.data.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove product');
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
          <h1 className="text-4xl font-bold text-white">Vendor Management</h1>
          <p className="text-slate-400 mt-2">Manage suppliers and vendor relationships</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchVendors}
          disabled={loading}
          className="px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
        </motion.button>
      </motion.div>

      {/* Search Bar */}
      <motion.div variants={itemVariants} className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
        <motion.input
          type="text"
          className="w-full bg-slate-700/50 border border-slate-600 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
          placeholder="Search by vendor name or email..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          whileFocus={{ scale: 1.01 }}
        />
      </motion.div>

      {/* Error Alert */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-4 rounded-xl bg-red-500/20 border border-red-500/50 text-red-300"
        >
          {error}
        </motion.div>
      )}

      {/* Vendors Grid/Table */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 overflow-hidden shadow-xl"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-850">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">Vendors</h2>
              <p className="text-slate-400 text-sm mt-1">{filteredVendors.length} total</p>
            </div>
            <PremiumButton
              variant="primary"
              size="md"
              onClick={() => { setEditingVendor(null); setIsVendorModalOpen(true); }}
            >
              <Plus size={18} /> Add Vendor
            </PremiumButton>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-850/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Contact</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Phone</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-300">Status</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8">
                    <PremiumSkeleton type="table" count={4} />
                  </td>
                </tr>
              ) : filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center"
                    >
                      <Store size={48} className="mx-auto text-slate-500 mb-4" />
                      <h3 className="text-xl font-bold text-white mb-2">No vendors found</h3>
                      <p className="text-slate-400">Add your first vendor to start managing supplier relationships</p>
                    </motion.div>
                  </td>
                </tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filteredVendors.map((v, idx) => (
                    <motion.tr
                      key={v.id}
                      data-vendor-card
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
                          <p className="text-white font-semibold">{v.name}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Mail size={16} className="text-blue-400" />
                          <span className="text-sm">{v.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-300">
                          <Phone size={16} className="text-amber-400" />
                          <span className="text-sm">{v.phone || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <motion.span
                          className={`inline-block px-3 py-1 rounded-lg font-semibold text-sm ${
                            v.is_active
                              ? 'bg-green-500/20 text-green-300'
                              : 'bg-slate-500/20 text-slate-300'
                          }`}
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          {v.is_active ? 'Active' : 'Inactive'}
                        </motion.span>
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
                            onClick={() => handleViewProducts(v)}
                            className="p-2 hover:bg-blue-600/20 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                            title="View products"
                          >
                            <Package size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { setEditingVendor(v); setIsVendorModalOpen(true); }}
                            className="p-2 hover:bg-amber-600/20 rounded-lg text-amber-400 hover:text-amber-300 transition-colors"
                            title="Edit vendor"
                          >
                            <Edit2 size={16} />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setDeleteConfirm(v)}
                            className="p-2 hover:bg-red-600/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                            title="Delete vendor"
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
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: page > 1 ? 1.05 : 1 }}
                whileTap={{ scale: page > 1 ? 0.95 : 1 }}
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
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
                className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Modals */}
      <VendorModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        onSave={handleCreateOrUpdateVendor}
        vendor={editingVendor}
      />

      <ProductVendorModal
        isOpen={isProductVendorModalOpen}
        onClose={() => { setIsProductVendorModalOpen(false); setSelectedVendor(null); setVendorProducts([]); }}
        vendor={selectedVendor}
        vendorProducts={vendorProducts}
        products={products}
        onAddProduct={handleAddProductToVendor}
        onRemoveProduct={handleRemoveProductFromVendor}
      />

      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteVendor}
        title="Delete Vendor"
        message={`Are you sure you want to delete vendor "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
      />
    </motion.div>
  );
}