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
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import agentAPI from '../../services/api/agentAPI';

const STATUS_CONFIG = {
  GENERATING: { icon: Loader2, label: 'Generating...', color: 'text-blue-600 bg-blue-50 border-blue-100', spin: true },
  READY: { icon: BookOpen, label: 'Ready for Review', color: 'text-teacher-chalk bg-teacher-chalk/8 border-teacher-chalk/15' },
  REVIEWING: { icon: Clock, label: 'In Review', color: 'text-teacher-gold bg-teacher-gold/10 border-teacher-gold/20' },
  APPROVED: { icon: CheckCircle2, label: 'Approved', color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
  FAILED: { icon: AlertCircle, label: 'Failed', color: 'text-red-600 bg-red-50 border-red-100' },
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
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-end justify-between mb-8"
      >
        <div>
          <h1 className="text-2xl font-bold text-teacher-ink tracking-tight">
            {t('weeklyPrep.title', 'Weekly Prep')}
          </h1>
          <p className="text-sm text-teacher-ink/50 mt-1">
            {t('weeklyPrep.subtitle', 'AI-generated weekly material packages for your classes')}
          </p>
        </div>

        <button
          onClick={handleCreate}
          disabled={isCreating}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white font-semibold text-sm shadow-md shadow-teacher-chalk/15 hover:shadow-lg hover:shadow-teacher-chalk/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {t('weeklyPrep.planMyWeek', 'Plan My Week')}
        </button>
      </motion.div>

      {/* Empty state */}
      {preps.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center py-16 bg-white rounded-2xl border border-teacher-ink/8 shadow-sm"
        >
          <img
            src="/assets/images/ollie-avatar.png"
            alt="Ollie"
            className="w-20 h-20 rounded-2xl mx-auto mb-5 shadow-lg shadow-teacher-chalk/10 object-cover"
          />
          <h3 className="text-lg font-bold text-teacher-ink mb-2">
            {t('weeklyPrep.empty.title', 'No weekly preps yet')}
          </h3>
          <p className="text-sm text-teacher-ink/50 mb-6 max-w-md mx-auto leading-relaxed">
            {t('weeklyPrep.empty.description', 'Click "Plan My Week" to generate a full week of differentiated materials tailored to your classroom.')}
          </p>
          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white font-semibold text-sm shadow-md shadow-teacher-chalk/15 hover:shadow-lg hover:shadow-teacher-chalk/25 hover:-translate-y-0.5 transition-all disabled:opacity-60"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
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
            const isApproved = prep.status === 'APPROVED';

            return (
              <motion.button
                key={prep.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => handlePrepClick(prep.id)}
                className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-teacher-ink/8 shadow-sm hover:shadow-md hover:border-teacher-chalk/25 hover:-translate-y-0.5 transition-all text-left group"
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl border ${statusConfig.color}`}>
                  <StatusIcon className={`w-5 h-5 ${statusConfig.spin ? 'animate-spin' : ''}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-teacher-ink truncate">
                    {prep.weekLabel}
                  </h3>
                  <p className="text-xs text-teacher-ink/40 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium ${statusConfig.color}`}>
                      {t(`weeklyPrep.statusLabels.${prep.status}`, statusConfig.label)}
                    </span>
                    {prep.totalMaterials > 0 && (
                      <span>
                        {prep.generatedCount}/{prep.totalMaterials} {t('weeklyPrep.materials', 'materials')}
                      </span>
                    )}
                    {prep.approvedCount > 0 && (
                      <span className="text-emerald-600 font-medium">
                        {prep.approvedCount} {t('weeklyPrep.approved', 'approved')}
                      </span>
                    )}
                  </p>
                </div>

                <span className="text-xs text-teacher-ink/30 font-medium">
                  {new Date(prep.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>

                <ChevronRight className="w-4 h-4 text-teacher-ink/20 group-hover:text-teacher-chalk group-hover:translate-x-0.5 transition-all" />
              </motion.button>
            );
          })}
        </div>
      </AnimatePresence>
    </div>
  );
};

export default WeeklyPrepPage;
