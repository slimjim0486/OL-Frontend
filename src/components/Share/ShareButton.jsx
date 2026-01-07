/**
 * ShareButton Component
 *
 * A reusable button for triggering the share modal.
 * Can be styled as primary or secondary, with optional size variants.
 *
 * Props:
 * - onClick: function - Handler when button is clicked
 * - variant: 'primary' | 'secondary' | 'ghost' - Visual style
 * - size: 'sm' | 'md' | 'lg' - Button size
 * - label: string - Button text (default: "Share")
 * - disabled: boolean - Disable the button
 * - className: string - Additional CSS classes
 * - showIcon: boolean - Show share icon (default: true)
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs gap-1',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2',
};

const ICON_SIZES = {
  sm: 'w-3.5 h-3.5',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
};

const VARIANT_CLASSES = {
  primary: `
    bg-nanobanana-green text-white
    border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
    hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
    active:translate-y-[2px] active:shadow-none
  `,
  secondary: `
    bg-white text-gray-800
    border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
    hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
    hover:bg-gray-50
    active:translate-y-[2px] active:shadow-none
  `,
  ghost: `
    bg-transparent text-gray-600
    hover:bg-gray-100
    border-2 border-transparent
  `,
};

const ShareButton = ({
  onClick,
  variant = 'secondary',
  size = 'md',
  label = 'Share',
  disabled = false,
  className = '',
  showIcon = true,
}) => {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center
        rounded-xl font-bold
        transition-all duration-150
        ${SIZE_CLASSES[size]}
        ${VARIANT_CLASSES[variant]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {showIcon && <Share2 className={ICON_SIZES[size]} />}
      <span>{label}</span>
    </motion.button>
  );
};

export default ShareButton;
