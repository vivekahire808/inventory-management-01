import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumProgress({
  value = 0,
  max = 100,
  size = 'md',
  variant = 'default',
  showLabel = true,
  animated = true,
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const variants = {
    default: {
      bg: 'bg-blue-600',
      track: 'bg-slate-700',
      glow: 'shadow-blue-500/50',
    },
    success: {
      bg: 'bg-green-600',
      track: 'bg-slate-700',
      glow: 'shadow-green-500/50',
    },
    warning: {
      bg: 'bg-amber-600',
      track: 'bg-slate-700',
      glow: 'shadow-amber-500/50',
    },
    danger: {
      bg: 'bg-red-600',
      track: 'bg-slate-700',
      glow: 'shadow-red-500/50',
    },
  };

  const sizes = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const config = variants[variant] || variants.default;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-300">Progress</span>
          <motion.span 
            className="text-sm font-bold text-white"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.3 }}
          >
            {Math.round(percentage)}%
          </motion.span>
        </div>
      )}

      <div className={`relative w-full ${sizeClass} ${config.track} rounded-full overflow-hidden`}>
        <motion.div
          className={`absolute left-0 top-0 h-full ${config.bg} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ 
            duration: animated ? 1 : 0, 
            ease: 'easeOut' 
          }}
          whileHover={{
            boxShadow: `0 0 10px ${config.glow}`,
          }}
        />
        
        {/* Shimmer effect */}
        {animated && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        )}
      </div>
    </div>
  );
}
