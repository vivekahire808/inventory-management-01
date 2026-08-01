import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export default function PremiumNotification({ type = 'info', message, onClose, duration = 4000 }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const variants = {
    hidden: { opacity: 0, x: 400, y: -100 },
    visible: { opacity: 1, x: 0, y: 0, transition: { type: 'spring', stiffness: 300 } },
    exit: { opacity: 0, x: 400, transition: { duration: 0.2 } },
  };

  const getConfig = () => {
    const configs = {
      success: { icon: CheckCircle, bg: 'from-green-600 to-emerald-600', light: 'bg-green-500/20' },
      error: { icon: AlertCircle, bg: 'from-red-600 to-rose-600', light: 'bg-red-500/20' },
      warning: { icon: AlertCircle, bg: 'from-amber-600 to-orange-600', light: 'bg-amber-500/20' },
      info: { icon: Info, bg: 'from-blue-600 to-indigo-600', light: 'bg-blue-500/20' },
    };
    return configs[type] || configs.info;
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={`rounded-xl bg-gradient-to-r ${config.bg} p-4 shadow-2xl border border-white/10 flex items-center gap-4 max-w-md`}
    >
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Icon size={24} className="text-white flex-shrink-0" />
      </motion.div>
      <p className="text-white font-medium flex-1">{message}</p>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClose}
        className="p-1 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
      >
        <X size={18} className="text-white" />
      </motion.button>
      <motion.div
        className="absolute bottom-0 left-0 h-1 bg-white/50"
        initial={{ width: '100%' }}
        animate={{ width: 0 }}
        transition={{ duration, ease: 'linear' }}
      />
    </motion.div>
  );
}
