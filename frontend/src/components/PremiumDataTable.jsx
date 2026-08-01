import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Download, ChevronDown, Eye, Edit2, Trash2, MoreHorizontal } from 'lucide-react';

export default function PremiumDataTable({ data = [], columns = [], onEdit, onDelete }) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [hoveredRow, setHoveredRow] = useState(null);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item =>
    columns.some(col => 
      String(item[col.key]).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const tableVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
  };

  const toggleRowSelection = (id) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 overflow-hidden shadow-2xl"
    >
      {/* Header with Search and Controls */}
      <motion.div
        className="px-8 py-6 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-850"
        layoutId="table-header"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white">Data Overview</h3>
            <p className="text-slate-400 text-sm mt-1">{filteredData.length} items</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold text-sm hover:shadow-lg transition-shadow"
          >
            <Download size={18} className="inline mr-2" /> Export
          </motion.button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-700/50 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors"
          >
            <Filter size={18} />
          </motion.button>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div
        className="overflow-x-auto"
        variants={tableVariants}
        initial="hidden"
        animate="visible"
      >
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700 bg-slate-850/50">
              <th className="px-6 py-4">
                <input
                  type="checkbox"
                  checked={selectedRows.size === filteredData.length && filteredData.length > 0}
                  onChange={() => {
                    if (selectedRows.size === filteredData.length) {
                      setSelectedRows(new Set());
                    } else {
                      setSelectedRows(new Set(filteredData.map((_, i) => i)));
                    }
                  }}
                  className="rounded cursor-pointer"
                />
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => setSortConfig({
                    key: col.key,
                    direction: sortConfig.key === col.key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
                  })}
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-300 cursor-pointer hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {col.label}
                    {sortConfig.key === col.key && (
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${sortConfig.direction === 'desc' ? 'rotate-180' : ''}`}
                      />
                    )}
                  </div>
                </th>
              ))}
              <th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {filteredData.map((row, idx) => (
                <motion.tr
                  key={idx}
                  variants={rowVariants}
                  onMouseEnter={() => setHoveredRow(idx)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className={`border-b border-slate-700 transition-colors ${
                    hoveredRow === idx ? 'bg-slate-700/50' : 'hover:bg-slate-750/30'
                  }`}
                >
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(idx)}
                      onChange={() => toggleRowSelection(idx)}
                      className="rounded cursor-pointer"
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4 text-sm text-slate-300">
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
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
                        className="p-2 hover:bg-blue-600/20 rounded-lg text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        <Eye size={16} />
                      </motion.button>
                      {onEdit && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onEdit(row)}
                          className="p-2 hover:bg-amber-600/20 rounded-lg text-amber-400 hover:text-amber-300 transition-colors"
                        >
                          <Edit2 size={16} />
                        </motion.button>
                      )}
                      {onDelete && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onDelete(row)}
                          className="p-2 hover:bg-red-600/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        className="p-2 hover:bg-slate-600/30 rounded-lg text-slate-400 hover:text-slate-200 transition-colors"
                      >
                        <MoreHorizontal size={16} />
                      </motion.button>
                    </motion.div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </motion.div>

      {/* Footer with pagination */}
      <motion.div
        className="px-8 py-4 border-t border-slate-700 bg-slate-850/50 flex items-center justify-between"
        layoutId="table-footer"
      >
        <p className="text-sm text-slate-400">
          {selectedRows.size > 0 ? `${selectedRows.size} selected` : `Showing ${filteredData.length} items`}
        </p>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 transition-colors"
          >
            Previous
          </motion.button>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map((page) => (
              <motion.button
                key={page}
                whileHover={{ scale: 1.1 }}
                className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                  page === 1
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-600 text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                {page}
              </motion.button>
            ))}
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-3 py-1 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700/50 transition-colors"
          >
            Next
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
