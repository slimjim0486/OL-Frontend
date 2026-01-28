/**
 * BentoGrid Component
 *
 * A responsive CSS Grid container for the bento-style dashboard layout.
 * Uses a 4-column grid on desktop, 2-column on tablet, and single column on mobile.
 */

import React from 'react';
import { motion } from 'framer-motion';

const BentoGrid = ({ children, className = '' }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`
        bento-grid
        grid gap-4 lg:gap-5
        grid-cols-1
        sm:grid-cols-2
        lg:grid-cols-4
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
};

export default BentoGrid;
