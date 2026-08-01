import React from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

export default function PageTransition({ children, direction = 'forward' }) {
  const location = useLocation();

  const transitionVariants = {
    initial: {
      opacity: 0,
      x: direction === 'forward' ? 50 : -50,
      scale: 0.98,
    },
    animate: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: 'easeOut',
      }
    },
    exit: {
      opacity: 0,
      x: direction === 'forward' ? -50 : 50,
      scale: 0.98,
      transition: {
        duration: 0.3,
        ease: 'easeIn',
      }
    }
  };

  return (
    <motion.div
      key={location.pathname}
      variants={transitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="page-content-wrapper"
    >
      {children}
    </motion.div>
  );
}

export function ScrollReveal({ children, delay = 0, threshold = 0.1 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.6,
          delay,
          ease: 'easeOut',
        }
      }}
      viewport={{ once: true, margin: `-${threshold * 100}%` }}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({ children, delay = 0, duration = 0.5 }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export function SlideIn({ children, direction = 'left', delay = 0 }) {
  const directionOffset = {
    left: -50,
    right: 50,
    up: -30,
    down: 30,
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: directionOffset.left || 0, y: directionOffset.up || 0 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export function ScaleIn({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ 
        duration: 0.4, 
        delay,
        type: 'spring',
        stiffness: 300,
        damping: 20
      }}
    >
      {children}
    </motion.div>
  );
}
