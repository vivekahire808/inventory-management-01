import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumSpinner({ 
  size = 'md', 
  variant = 'default',
  label = 'Loading...'
}) {
  const sizes = {
    sm: { container: 24, stroke: 2 },
    md: { container: 40, stroke: 3 },
    lg: { container: 56, stroke: 4 },
  };

  const variants = {
    default: {
      primary: '#6366f1',
      secondary: '#8b5cf6',
    },
    success: {
      primary: '#10b981',
      secondary: '#34d399',
    },
    danger: {
      primary: '#ef4444',
      secondary: '#f87171',
    },
  };

  const config = sizes[size] || sizes.md;
  const colors = variants[variant] || variants.default;

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="relative" style={{ width: config.container, height: config.container }}>
        {/* Background circle */}
        <svg className="transform -rotate-90" width={config.container} height={config.container}>
          <circle
            cx={config.container / 2}
            cy={config.container / 2}
            r={(config.container - config.stroke) / 2}
            stroke={colors.secondary}
            strokeWidth={config.stroke}
            fill="none"
            opacity="0.2"
          />
        </svg>

        {/* Animated circle */}
        <motion.svg
          className="absolute inset-0"
          width={config.container}
          height={config.container}
        >
          <motion.circle
            cx={config.container / 2}
            cy={config.container / 2}
            r={(config.container - config.stroke) / 2}
            stroke={colors.primary}
            strokeWidth={config.stroke}
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ 
              pathLength: [0, 0.5, 1],
              opacity: [0, 1, 1],
              rotate: 360
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              transformOrigin: 'center',
            }}
          />
        </motion.svg>

        {/* Glow effect */}
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: [
              `0 0 20px ${colors.primary}40`,
              `0 0 40px ${colors.primary}20`,
              `0 0 20px ${colors.primary}40`,
            ],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {label && (
        <motion.p
          className="text-sm text-slate-400 font-medium"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {label}
        </motion.p>
      )}
    </div>
  );
}
