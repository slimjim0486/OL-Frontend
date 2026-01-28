/**
 * BentoCard Component
 *
 * Base card component with size variants for the bento grid layout.
 * Supports hero (2x2), wide (2x1), tall (1x2), and default (1x1) sizes.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const sizeClasses = {
  // Hero: spans 2 columns and 2 rows on desktop, full width on mobile
  hero: 'sm:col-span-2 lg:col-span-2 lg:row-span-2',
  // Wide: spans 2 columns on tablet/desktop
  wide: 'sm:col-span-2',
  // Medium: spans 1 column but taller
  medium: '',
  // Default: single cell
  default: '',
  // Full: spans all columns
  full: 'col-span-full',
};

const variantClasses = {
  default: 'bg-white border border-teacher-ink/5',
  gradient: 'bg-gradient-to-br from-teacher-chalk/5 to-teacher-gold/5 border border-teacher-ink/5',
  elevated: 'bg-white shadow-teacher border border-teacher-ink/5',
  outlined: 'bg-transparent border-2 border-dashed border-teacher-ink/10',
  gold: 'bg-gradient-to-br from-teacher-gold/10 to-teacher-gold/5 border border-teacher-gold/20',
  chalk: 'bg-gradient-to-br from-teacher-chalk/10 to-teacher-chalk/5 border border-teacher-chalk/20',
  terracotta: 'bg-gradient-to-br from-teacher-terracotta/10 to-teacher-terracotta/5 border border-teacher-terracotta/20',
  sage: 'bg-gradient-to-br from-teacher-sage/10 to-teacher-sage/5 border border-teacher-sage/20',
  plum: 'bg-gradient-to-br from-teacher-plum/10 to-teacher-plum/5 border border-teacher-plum/20',
};

const BentoCard = ({
  children,
  size = 'default',
  variant = 'default',
  to,
  onClick,
  className = '',
  animate = true,
  delay = 0,
  hoverEffect = true,
  ...props
}) => {
  const baseClasses = `
    bento-card
    relative overflow-hidden
    rounded-2xl p-5
    transition-all duration-300
    ${sizeClasses[size] || sizeClasses.default}
    ${variantClasses[variant] || variantClasses.default}
    ${hoverEffect ? 'hover:shadow-teacher-lg hover:-translate-y-0.5' : ''}
    ${onClick || to ? 'cursor-pointer' : ''}
    ${className}
  `;

  const content = animate ? (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay,
        ease: [0.4, 0, 0.2, 1]
      }}
      className="h-full"
    >
      {children}
    </motion.div>
  ) : (
    children
  );

  if (to) {
    return (
      <Link to={to} className={baseClasses} {...props}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button onClick={onClick} className={baseClasses} {...props}>
        {content}
      </button>
    );
  }

  return (
    <div className={baseClasses} {...props}>
      {content}
    </div>
  );
};

export default BentoCard;
