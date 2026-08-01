import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, Clock, Loader2 } from 'lucide-react';

export default function StatusBadge({ 
  status, 
  size = 'md',
  showIcon = true,
  animated = true 
}) {
  const configs = {
    COMPLETED: {
      bg: 'bg-emerald-500/20',
      text: 'text-emerald-300',
      border: 'border-emerald-500/30',
      icon: CheckCircle,
      label: 'Completed',
    },
    PROCESSING: {
      bg: 'bg-blue-500/20',
      text: 'text-blue-300',
      border: 'border-blue-500/30',
      icon: Loader2,
      label: 'Processing',
    },
    PENDING: {
      bg: 'bg-amber-500/20',
      text: 'text-amber-300',
      border: 'border-amber-500/30',
      icon: Clock,
      label: 'Pending',
    },
    FAILED: {
      bg: 'bg-red-500/20',
      text: 'text-red-300',
      border: 'border-red-500/30',
      icon: XCircle,
      label: 'Failed',
    },
    ACTIVE: {
      bg: 'bg-green-500/20',
      text: 'text-green-300',
      border: 'border-green-500/30',
      icon: CheckCircle,
      label: 'Active',
    },
    INACTIVE: {
      bg: 'bg-slate-500/20',
      text: 'text-slate-300',
      border: 'border-slate-500/30',
      icon: XCircle,
      label: 'Inactive',
    },
    LOW_STOCK: {
      bg: 'bg-orange-500/20',
      text: 'text-orange-300',
      border: 'border-orange-500/30',
      icon: AlertCircle,
      label: 'Low Stock',
    },
    OUT_OF_STOCK: {
      bg: 'bg-red-500/20',
      text: 'text-red-300',
      border: 'border-red-500/30',
      icon: XCircle,
      label: 'Out of Stock',
    },
    IN_STOCK: {
      bg: 'bg-green-500/20',
      text: 'text-green-300',
      border: 'border-green-500/30',
      icon: CheckCircle,
      label: 'In Stock',
    },
  };

  const config = configs[status] || configs.PENDING;
  const Icon = config.icon;

  const sizes = {
    sm: 'px-2 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  };

  return (
    <motion.span
      className={`
        inline-flex items-center gap-1.5 rounded-lg font-semibold
        border ${config.bg} ${config.text} ${config.border}
        ${sizes[size]}
      `}
      animate={animated ? {
        scale: status === 'PENDING' || status === 'LOW_STOCK' 
          ? [1, 1.05, 1] 
          : status === 'PROCESSING'
          ? { rotate: [0, 360] }
          : 1,
      } : {}}
      transition={{
        duration: 2,
        repeat: status === 'PENDING' || status === 'LOW_STOCK' || status === 'PROCESSING' ? Infinity : 0,
        ease: 'easeInOut',
      }}
    >
      {showIcon && (
        <Icon 
          size={iconSizes[size]} 
          className={status === 'PROCESSING' ? 'animate-spin' : ''} 
        />
      )}
      {config.label}
    </motion.span>
  );
}
