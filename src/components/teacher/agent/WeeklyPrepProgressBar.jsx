import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const WeeklyPrepProgressBar = ({ totalMaterials, generatedCount, failedCount, status }) => {
  const { t } = useTranslation('teacher');
  const isGenerating = status === 'GENERATING';
  const percentage = totalMaterials > 0 ? Math.round((generatedCount / totalMaterials) * 100) : 0;

  if (!isGenerating && status !== 'READY') return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isGenerating && (
            <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
          )}
          <span className="text-sm font-medium text-gray-700">
            {isGenerating
              ? t('weeklyPrep.progress.generating', 'Generating materials...')
              : t('weeklyPrep.progress.ready', 'Materials ready for review')}
          </span>
        </div>
        <span className="text-sm text-gray-500">
          {generatedCount} / {totalMaterials}
        </span>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {failedCount > 0 && (
        <p className="text-xs text-amber-600 mt-1.5">
          {t('weeklyPrep.progress.failed', '{{count}} material(s) failed to generate', { count: failedCount })}
        </p>
      )}
    </div>
  );
};

export default WeeklyPrepProgressBar;
