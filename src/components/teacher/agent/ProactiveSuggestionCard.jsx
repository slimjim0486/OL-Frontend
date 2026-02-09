import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Clock,
  Rocket,
  Lightbulb,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';

const TYPE_CONFIG = {
  standards_gap: {
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    badgeColor: 'bg-amber-100 text-amber-700',
  },
  pacing_alert: {
    icon: Clock,
    iconColor: 'text-red-500',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    badgeColor: 'bg-red-100 text-red-700',
  },
  onboarding_nudge: {
    icon: Rocket,
    iconColor: 'text-indigo-500',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    badgeColor: 'bg-indigo-100 text-indigo-700',
  },
  content_idea: {
    icon: Lightbulb,
    iconColor: 'text-blue-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    badgeColor: 'bg-blue-100 text-blue-700',
  },
  review_reminder: {
    icon: CalendarCheck,
    iconColor: 'text-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    badgeColor: 'bg-green-100 text-green-700',
  },
};

const ProactiveSuggestionCard = ({ suggestion, onAction }) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const config = TYPE_CONFIG[suggestion.type] || TYPE_CONFIG.content_idea;
  const Icon = config.icon;

  const handleClick = () => {
    if (suggestion.actionType === 'navigate' && suggestion.actionPayload?.path) {
      navigate(buildPath(suggestion.actionPayload.path));
    } else if (suggestion.actionType === 'chat') {
      onAction?.(suggestion);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
      transition={{ duration: 0.25 }}
      className={`rounded-xl border ${config.borderColor} bg-white p-4 cursor-pointer`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-9 h-9 rounded-lg ${config.bgColor} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${config.iconColor}`} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-800 truncate">
            {suggestion.title}
          </h4>
          <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
            {suggestion.description}
          </p>

          {/* CTA */}
          <motion.button
            whileHover={{ x: 3 }}
            className="flex items-center gap-1 mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            {suggestion.actionLabel || t('agent.suggestions.viewMore', 'View more')}
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProactiveSuggestionCard;
