import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Check, User, School, BookOpen, Rocket } from 'lucide-react';

// Legacy 4-step progress bar — used only for teachers who started the old onboarding flow
const STEPS = [
  { key: 'identity', icon: User, labelKey: 'agent.setup.steps.identity' },
  { key: 'classroom', icon: School, labelKey: 'agent.setup.steps.classroom' },
  { key: 'curriculum', icon: BookOpen, labelKey: 'agent.setup.steps.curriculum' },
  { key: 'confirmation', icon: Rocket, labelKey: 'agent.setup.steps.ready' },
];

const SetupProgressBar = ({ currentStep = 'identity', progress = 0 }) => {
  const { t } = useTranslation('teacher');

  const currentIndex = useMemo(
    () => Math.max(0, STEPS.findIndex((s) => s.key === currentStep)),
    [currentStep]
  );

  return (
    <div className="w-full px-4 py-5">
      {/* Animated progress bar */}
      <div className="relative h-1.5 bg-gray-200 rounded-full mb-8 mx-8">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      {/* Step circles */}
      <div className="flex items-center justify-between relative">
        {/* Connecting lines */}
        <div className="absolute top-5 left-[12%] right-[12%] h-0.5 bg-gray-200 -z-0" />
        <div
          className="absolute top-5 left-[12%] h-0.5 bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight -z-0 transition-all duration-500"
          style={{ width: `${Math.min(100, (currentIndex / (STEPS.length - 1)) * 100)}%` }}
        />

        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center z-10">
              <motion.div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                  isCompleted
                    ? 'bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight border-teacher-chalk text-white'
                    : isCurrent
                    ? 'bg-white border-teacher-chalk text-teacher-chalk shadow-md shadow-teacher-chalk/20'
                    : 'bg-gray-100 border-gray-300 text-gray-400'
                }`}
                animate={isCurrent ? { scale: [1, 1.08, 1] } : {}}
                transition={isCurrent ? { duration: 2, repeat: Infinity, ease: 'easeInOut' } : {}}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </motion.div>

              <span
                className={`mt-2 text-xs font-medium text-center ${
                  isCompleted
                    ? 'text-teacher-chalk'
                    : isCurrent
                    ? 'text-teacher-chalk font-semibold'
                    : 'text-gray-400'
                }`}
              >
                {t(step.labelKey, step.key.charAt(0).toUpperCase() + step.key.slice(1))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SetupProgressBar;
