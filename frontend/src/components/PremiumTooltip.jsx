import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PremiumTooltip({
  children,
  content,
  position = 'top',
  delay = 0.3,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);

  const positions = {
    top: { y: -10, x: 0, align: 'center' },
    bottom: { y: 10, x: 0, align: 'center' },
    left: { x: -10, y: 0, align: 'center' },
    right: { x: 10, y: 0, align: 'center' },
  };

  const pos = positions[position] || positions.top;

  useEffect(() => {
    let timeout;
    if (isVisible && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({
        x: rect.left + rect.width / 2,
        y: position === 'top' ? rect.top : rect.bottom,
      });
    }
  }, [isVisible, position]);

  const tooltipVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.9,
      y: pos.y > 0 ? 5 : -5,
      x: pos.x > 0 ? 5 : pos.x < 0 ? -5 : 0,
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      x: 0,
      transition: { 
        type: 'spring', 
        stiffness: 300, 
        damping: 20 
      }
    },
    exit: { 
      opacity: 0, 
      scale: 0.9,
      transition: { duration: 0.1 }
    },
  };

  return (
    <div
      ref={triggerRef}
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            variants={tooltipVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed z-50 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-white text-sm whitespace-nowrap pointer-events-none"
            style={{
              left: coords.x,
              top: coords.y,
              transform: `translate(-50%, ${pos.y < 0 ? '-100%' : '0'})`,
            }}
          >
            {content}
            <div 
              className={`absolute w-2 h-2 bg-slate-900 border-l border-t border-slate-700 rotate-45 ${
                pos.y < 0 ? 'bottom-0 translate-y-1/2' : 'top-0 -translate-y-1/2'
              }`}
              style={{
                left: '50%',
                marginLeft: '-4px',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
