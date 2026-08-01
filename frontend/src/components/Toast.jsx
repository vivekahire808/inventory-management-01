import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastContext = React.createContext();

export const useToast = () => React.useContext(ToastContext);

export function useUndoToast(onUndo, message = 'Action undone') {
  const { success, error } = useToast();
  
  const showUndoToast = (undoMessage, timeout = 5000) => {
    const toastId = Date.now();
    
    const timer = setTimeout(() => {
      onUndo();
    }, timeout);
    
    success(`${undoMessage}. Undo available for ${timeout/1000}s`, timeout);
    
    return () => clearTimeout(timer);
  };
  
  return { showUndoToast };
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const success = useCallback((message, duration) => addToast(message, 'success', duration), [addToast]);
  const error = useCallback((message, duration) => addToast(message, 'error', duration), [addToast]);
  const warning = useCallback((message, duration) => addToast(message, 'warning', duration), [addToast]);
  const info = useCallback((message, duration) => addToast(message, 'info', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ success, error, warning, info }}>
      {children}
      
      {/* Screen reader live region */}
      <div id="toast-announcer" role="status" aria-live="polite" aria-atomic="true" />
      
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-50 space-y-3" style={{ maxWidth: '400px' }} aria-label="Notifications">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <Toast key={toast.id} {...toast} onClose={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function Toast({ id, message, type, duration, onClose }) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (duration <= 0) return;
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev <= 0) {
          clearInterval(interval);
          onClose(id);
          return 0;
        }
        return prev - (100 / (duration / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [id, duration, onClose]);

  useEffect(() => {
    const announcer = document.getElementById('toast-announcer');
    if (announcer) {
      announcer.textContent = `${type}: ${message}`;
    }
  }, [message, type]);

  const config = {
    success: {
      icon: CheckCircle,
      bg: 'from-green-600 to-emerald-600',
      border: 'border-green-400/30',
      iconColor: 'text-green-300',
    },
    error: {
      icon: AlertCircle,
      bg: 'from-red-600 to-rose-600',
      border: 'border-red-400/30',
      iconColor: 'text-red-300',
    },
    warning: {
      icon: AlertTriangle,
      bg: 'from-amber-600 to-orange-600',
      border: 'border-amber-400/30',
      iconColor: 'text-amber-300',
    },
    info: {
      icon: Info,
      bg: 'from-blue-600 to-indigo-600',
      border: 'border-blue-400/30',
      iconColor: 'text-blue-300',
    },
  };

  const c = config[type] || config.info;
  const Icon = c.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: 400, y: -100 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 400, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`relative overflow-hidden rounded-xl bg-gradient-to-r ${c.bg} p-4 shadow-2xl border ${c.border} backdrop-blur-sm`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <Icon size={24} className={`${c.iconColor} flex-shrink-0 mt-0.5`} aria-hidden="true" />
        <p className="text-white font-medium flex-1 leading-relaxed">{message}</p>
        <button
          onClick={() => onClose(id)}
          className="flex-shrink-0 p-1 hover:bg-white/20 rounded-lg transition-colors"
          aria-label="Dismiss notification"
        >
          <X size={18} className="text-white" />
        </button>
      </div>
      
      {/* Progress bar */}
      {duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
          <motion.div
            className="h-full bg-white/50"
            initial={{ width: '100%' }}
            animate={{ width: 0 }}
            transition={{ duration: duration / 1000, ease: 'linear' }}
          />
        </div>
      )}
    </motion.div>
  );
}
