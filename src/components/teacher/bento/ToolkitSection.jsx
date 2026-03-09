/**
 * ToolkitSection Component
 *
 * A full-width section for the next best classroom workflows:
 * Audio Updates, Sub Plans, and IEP Goals grouped together.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mic, ClipboardList, Target, ChevronRight, Sparkles } from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const toolkitItems = [
  {
    id: 'audio-updates',
    icon: Mic,
    path: '/teacher/audio-updates',
    colorClass: 'gold',
    bgClass: 'bg-teacher-gold/10',
    iconClass: 'text-teacher-gold',
    borderClass: 'border-teacher-gold/20',
  },
  {
    id: 'sub-plans',
    icon: ClipboardList,
    path: '/teacher/sub-plans',
    colorClass: 'sage',
    bgClass: 'bg-teacher-sage/10',
    iconClass: 'text-teacher-sage',
    borderClass: 'border-teacher-sage/20',
  },
  {
    id: 'iep-goals',
    icon: Target,
    path: '/teacher/iep-goals',
    colorClass: 'plum',
    bgClass: 'bg-teacher-plum/10',
    iconClass: 'text-teacher-plum',
    borderClass: 'border-teacher-plum/20',
  },
];

const ToolkitSection = ({ delay = 0 }) => {
  const { t } = useTranslation('teacher');
  const { buildPath } = useLocalizedPath();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Section label */}
      <div className="flex items-center gap-2 mb-4 px-1">
        <Sparkles className="w-5 h-5 text-teacher-inkLight" />
        <h3 className="text-base font-semibold text-teacher-inkLight uppercase tracking-wider">
          {t('dashboard.teacherToolkit', 'More Ways Ollie Can Help')}
        </h3>
      </div>

      {/* Toolkit cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {toolkitItems.map((item, index) => (
          <Link
            key={item.id}
            to={buildPath(item.path)}
            className={`
              relative overflow-hidden
              rounded-xl p-5
              bg-white
              border ${item.borderClass}
              border-l-4 border-l-${item.colorClass === 'gold' ? 'teacher-gold' : item.colorClass === 'sage' ? 'teacher-sage' : 'teacher-plum'}
              hover:shadow-teacher hover:-translate-y-0.5
              transition-all duration-200
              group
            `}
            style={{
              borderLeftColor: item.colorClass === 'gold' ? '#D4A853' : item.colorClass === 'sage' ? '#7BAE7F' : '#7B5EA7',
            }}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${item.bgClass} group-hover:scale-110 transition-transform`}>
                <item.icon className={`w-6 h-6 ${item.iconClass}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-teacher-ink text-base group-hover:text-teacher-chalk transition-colors">
                  {t(`nav.${item.id.replace('-', '')}`, item.id.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()))}
                </h4>
                <p className="text-sm text-teacher-inkLight truncate mt-0.5">
                  {t(`bento.toolkit.${item.id.replace('-', '')}.desc`,
                    item.id === 'audio-updates' ? 'Send polished parent updates in minutes' :
                    item.id === 'sub-plans' ? 'Leave a ready-to-teach day plan' :
                    'Draft SMART goals and accommodations'
                  )}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-teacher-inkLight opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </Link>
        ))}
      </div>
    </motion.div>
  );
};

export default ToolkitSection;
