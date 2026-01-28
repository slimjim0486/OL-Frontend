/**
 * UtilityCard Component
 *
 * Small rectangular cards for utility features like
 * My Content, Templates, Downloads, and Games.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const UtilityCard = ({
  title,
  subtitle,
  icon: Icon,
  to,
  badge,
  badgeVariant = 'default',
  iconBg = 'bg-teacher-ink/5',
  iconColor = 'text-teacher-ink',
  delay = 0,
  count,
}) => {
  const { buildPath } = useLocalizedPath();

  const badgeClasses = {
    default: 'bg-teacher-ink/10 text-teacher-ink',
    new: 'bg-teacher-gold/20 text-teacher-gold',
    pro: 'bg-teacher-plum/20 text-teacher-plum',
    beta: 'bg-teacher-sage/20 text-teacher-sage',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      <Link
        to={buildPath(to)}
        className="
          block h-full
          rounded-xl p-4
          bg-white
          border border-teacher-ink/5
          hover:shadow-teacher hover:-translate-y-0.5
          transition-all duration-200
          group
        "
      >
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div className={`p-2 rounded-lg ${iconBg} group-hover:scale-110 transition-transform flex-shrink-0`}>
            <Icon className={`w-4 h-4 ${iconColor}`} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-teacher-ink text-sm group-hover:text-teacher-chalk transition-colors truncate">
                {title}
              </h4>
              {badge && (
                <span className={`
                  px-1.5 py-0.5 rounded text-[10px] font-bold uppercase
                  ${badgeClasses[badgeVariant] || badgeClasses.default}
                `}>
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs text-teacher-inkLight mt-0.5 truncate">
                {subtitle}
              </p>
            )}
            {typeof count === 'number' && (
              <p className="text-xs text-teacher-inkLight mt-0.5">
                {count} {count === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>

          {/* Arrow */}
          <ChevronRight className="w-4 h-4 text-teacher-inkLight opacity-0 group-hover:opacity-100 flex-shrink-0 transition-opacity" />
        </div>
      </Link>
    </motion.div>
  );
};

export default UtilityCard;
