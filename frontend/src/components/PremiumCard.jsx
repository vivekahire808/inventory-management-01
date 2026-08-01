import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumCard({
  children,
  title,
  subtitle,
  icon: Icon,
  gradient = 'from-slate-800 to-slate-900',
  borderColor = 'border-slate-700',
  hoverEffect = true,
  className = '',
  onClick,
}) {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' }
    },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={hoverEffect && onClick ? { y: -4, scale: 1.01 } : hoverEffect ? { y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl
        bg-gradient-to-br ${gradient}
        border ${borderColor}
        shadow-xl
        transition-all duration-300
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {/* Animated background gradient on hover */}
      {hoverEffect && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0"
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
      )}

      <div className="relative z-10">
        {(title || Icon) && (
          <div className="px-6 py-5 border-b border-slate-700/50">
            <div className="flex items-center gap-3">
              {Icon && (
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className="p-2 rounded-lg bg-white/5"
                >
                  <Icon size={24} className="text-slate-300" />
                </motion.div>
              )}
              <div>
                {title && (
                  <h3 className="text-lg font-bold text-white">{title}</h3>
                )}
                {subtitle && (
                  <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="p-6">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
