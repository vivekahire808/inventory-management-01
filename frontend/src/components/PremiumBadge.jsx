import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PremiumBadge({
  count,
  max = 99,
  size = 'md',
  variant = 'danger',
  pulse = true,
  showZero = false,
}) {
  if (count === 0 && !showZero) return null;

  const displayCount = count > max ? `${max}+` : count;

  const variants = {
    danger: 'bg-red-600 text-white border-red-400',
    warning: 'bg-amber-600 text-white border-amber-400',
    success: 'bg-green-600 text-white border-green-400',
    info: 'bg-blue-600 text-white border-blue-400',
  };

  const sizes = {
    sm: 'min-w-[18px] h-[18px] text-[10px] px-1',
    md: 'min-w-[20px] h-[20px] text-xs px-1.5',
    lg: 'min-w-[24px] h-[24px] text-sm px-2',
  };

  const config = variants[variant] || variants.danger;
  const sizeClass = sizes[size] || sizes.md;

  return (
    <motion.span
      className={`
        inline-flex items-center justify-center
        ${sizeClass}
        ${config}
        rounded-full font-bold border-2
        shadow-lg
      `}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
      }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ 
        type: 'spring', 
        stiffness: 500, 
        damping: 15 
      }}
      whileHover={{ scale: 1.2 }}
    >
      {pulse && count > 0 && (
        <motion.span
          className="absolute -inset-1 rounded-full border-2 border-current opacity-75"
          animate={{
            scale: [1, 1.5],
            opacity: [0.75, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      )}
      <span className="relative z-10">{displayCount}</span>
    </motion.span>
  );
}

export function NotificationBadge({ count, ...props }) {
  return <PremiumBadge count={count} variant="danger" {...props} />;
}

export function StatusIndicator({ status, size = 'md' }) {
  const configs = {
    online: { color: 'bg-green-500', label: 'Online' },
    offline: { color: 'bg-red-500', label: 'Offline' },
    away: { color: 'bg-amber-500', label: 'Away' },
    busy: { color: 'bg-red-500', label: 'Busy' },
  };

  const config = configs[status] || configs.offline;

  return (
    <div className="relative inline-flex items-center gap-2">
      <div className={`relative ${size === 'lg' ? 'w-3 h-3' : 'w-2 h-2'}`}>
        <motion.div
          className={`absolute inset-0 ${config.color} rounded-full`}
          animate={{
            scale: [1, 1.5],
            opacity: [1, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
        <div className={`absolute inset-0 ${config.color} rounded-full`} />
      </div>
      <span className="text-sm text-slate-400">{config.label}</span>
    </div>
  );
}
