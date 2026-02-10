import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Plus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import agentAPI from '../../services/api/agentAPI';

const STATUS_CONFIG = {
  GENERATING: { icon: Loader2, label: 'Generating...', color: 'text-blue-600 bg-blue-50', spin: true },
  READY: { icon: Sparkles, label: 'Ready for Review', color: 'text-indigo-600 bg-indigo-50' },
  REVIEWING: { icon: Clock, label: 'In Review', color: 'text-amber-600 bg-amber-50' },
  APPROVED: { icon: CheckCircle2, label: 'Approved', color: 'text-emerald-600 bg-emerald-50' },
  FAILED: { icon: AlertCircle, label: 'Failed', color: 'text-red-600 bg-red-50' },
};

const WeeklyPrepPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [preps, setPreps] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadPreps();
  }, []);

  const loadPreps = async () => {
    try {
      // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
      const res = await agentAPI.getWeeklyPreps({ page: 1, limit: 20 });
      const data = res?.data ?? res;
      setPreps(data.preps || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to load weekly preps', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      // teacherAPI returns JSON directly; some older endpoints may wrap in { data }
      const res = await agentAPI.createWeeklyPrep();
      const data = res?.data ?? res;
      navigate(buildPath(`/teacher/agent/weekly-prep/${data.prepId}`));
    } catch (err) {
      console.error('Failed to create weekly prep', err);
      setIsCreating(false);
    }
  };

  const handlePrepClick = (prepId) => {
    navigate(buildPath(`/teacher/agent/weekly-prep/${prepId}`));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t('weeklyPrep.title', 'Weekly Prep')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('weeklyPrep.subtitle', 'AI-generated weekly material packages for your classes')}
          </p>
        </div>

        <button
          onClick={handleCreate}
          disabled={isCreating}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-60"
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {t('weeklyPrep.planMyWeek', 'Plan My Week')}
        </button>
      </div>

      {/* Empty state */}
      {preps.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-indigo-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            {t('weeklyPrep.empty.title', 'No weekly preps yet')}
          </h3>
          <p className="text-sm text-gray-500 mb-6 max-w-md mx-auto">
            {t('weeklyPrep.empty.description', 'Click "Plan My Week" to generate a full week of differentiated materials tailored to your classroom.')}
          </p>
          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-medium text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-60"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {t('weeklyPrep.planMyWeek', 'Plan My Week')}
          </button>
        </motion.div>
      )}

      {/* Prep list */}
      <AnimatePresence>
        <div className="space-y-3">
          {preps.map((prep, i) => {
            const statusConfig = STATUS_CONFIG[prep.status] || STATUS_CONFIG.GENERATING;
            const StatusIcon = statusConfig.icon;

            return (
              <motion.button
                key={prep.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handlePrepClick(prep.id)}
                className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all text-left group"
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${statusConfig.color}`}>
                  <StatusIcon className={`w-5 h-5 ${statusConfig.spin ? 'animate-spin' : ''}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-800 truncate">
                    {prep.weekLabel}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {t(`weeklyPrep.statusLabels.${prep.status}`, statusConfig.label)}
                    {prep.totalMaterials > 0 && (
                      <span className="ml-2">
                        {prep.generatedCount}/{prep.totalMaterials} {t('weeklyPrep.materials', 'materials')}
                      </span>
                    )}
                    {prep.approvedCount > 0 && (
                      <span className="ml-2 text-emerald-500">
                        {prep.approvedCount} {t('weeklyPrep.approved', 'approved')}
                      </span>
                    )}
                  </p>
                </div>

                <span className="text-xs text-gray-400">
                  {new Date(prep.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>

                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-indigo-400 transition-colors" />
              </motion.button>
            );
          })}
        </div>
      </AnimatePresence>
    </div>
  );
};

export default WeeklyPrepPage;
