import React from 'react';
import { motion } from 'framer-motion';

export default function AnimatedCard({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}
      className={`rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-6 transition-all ${className}`}
    >
      {children}
    </motion.div>
  );
}
