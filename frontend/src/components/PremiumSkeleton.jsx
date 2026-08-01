import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumSkeleton({ type = 'card', count = 1, className = '' }) {
  const shimmer = {
    hidden: { backgroundPosition: '1000px 0' },
    visible: { 
      backgroundPosition: '-1000px 0', 
      transition: { 
        repeat: Infinity, 
        duration: 2, 
        ease: 'linear' 
      } 
    },
  };

  const CardSkeleton = () => (
    <motion.div
      variants={shimmer}
      initial="hidden"
      animate="visible"
      className="rounded-2xl bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:1000px_100%] p-6 space-y-4"
    >
      <div className="h-8 bg-slate-700 rounded-lg w-3/4" />
      <div className="space-y-2">
        <div className="h-4 bg-slate-700 rounded-lg w-full" />
        <div className="h-4 bg-slate-700 rounded-lg w-5/6" />
      </div>
    </motion.div>
  );

  const TableRowSkeleton = () => (
    <motion.div
      variants={shimmer}
      initial="hidden"
      animate="visible"
      className="flex gap-4 p-4 bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:1000px_100%] rounded-lg"
    >
      <div className="w-6 h-6 bg-slate-700 rounded flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-slate-700 rounded-lg w-1/4" />
        <div className="h-3 bg-slate-700 rounded-lg w-1/3" />
      </div>
      <div className="w-20 h-4 bg-slate-700 rounded flex-shrink-0" />
    </motion.div>
  );

  const MetricSkeleton = () => (
    <motion.div
      variants={shimmer}
      initial="hidden"
      animate="visible"
      className="rounded-2xl bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 bg-[length:1000px_100%] p-6"
    >
      <div className="h-6 bg-slate-700 rounded-lg w-1/2 mb-2" />
      <div className="h-10 bg-slate-700 rounded-lg w-1/3" />
    </motion.div>
  );

  const ListSkeleton = () => (
    <motion.div
      variants={shimmer}
      initial="hidden"
      animate="visible"
      className="space-y-3"
    >
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-4 p-4 rounded-lg bg-slate-800/50">
          <div className="w-12 h-12 bg-slate-700 rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-slate-700 rounded w-3/4" />
            <div className="h-3 bg-slate-700 rounded w-1/2" />
          </div>
        </div>
      ))}
    </motion.div>
  );

  const skeletonMap = {
    card: CardSkeleton,
    table: TableRowSkeleton,
    metric: MetricSkeleton,
    list: ListSkeleton,
  };

  const Skeleton = skeletonMap[type] || CardSkeleton;

  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton key={idx} />
      ))}
    </div>
  );
}
