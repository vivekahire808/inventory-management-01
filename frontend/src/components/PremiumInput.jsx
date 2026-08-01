import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Phone, MapPin, User, Package, DollarSign, Hash } from 'lucide-react';

export default function PremiumInput({
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  hint,
  required = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    setHasValue(value !== undefined && value !== '' && value !== null);
  }, [value]);

  const handleFocus = (e) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const handleChange = (e) => {
    onChange?.(e.target.value);
  };

  const inputVariants = {
    focused: {
      borderColor: 'rgba(99, 102, 241, 0.5)',
      boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
    },
    error: {
      borderColor: 'rgba(239, 68, 68, 0.5)',
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)',
    },
  };

  return (
    <motion.div className={`relative ${className}`}>
      {label && (
        <motion.label
          className={`block text-sm font-medium mb-2 transition-colors ${
            isFocused ? 'text-blue-400' : 'text-slate-300'
          }`}
          animate={{ color: isFocused ? '#60a5fa' : error ? '#f87171' : '#cbd5e1' }}
        >
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </motion.label>
      )}

      <motion.div
        className="relative"
        variants={inputVariants}
        animate={error ? 'error' : isFocused ? 'focused' : 'initial'}
        transition={{ duration: 0.2 }}
      >
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={18} />
          </div>
        )}

        <input
          ref={inputRef}
          type={type}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full bg-slate-700/50 border border-slate-600 rounded-xl
            px-4 py-3 text-white placeholder-slate-400
            focus:outline-none focus:border-blue-500
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            ${Icon ? 'pl-12' : ''}
            ${error ? 'border-red-500' : ''}
          `}
          {...props}
        />

        {/* Animated border glow */}
        {isFocused && !error && (
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
            }}
          />
        )}
      </motion.div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-400 text-sm mt-1.5 flex items-center gap-1"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
          {error}
        </motion.p>
      )}

      {hint && !error && (
        <p className="text-slate-400 text-sm mt-1.5">{hint}</p>
      )}
    </motion.div>
  );
}
