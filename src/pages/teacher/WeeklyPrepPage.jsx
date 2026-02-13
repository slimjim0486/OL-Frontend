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
  ArrowLeft,
  Sparkles,
  LayoutGrid,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import agentAPI from '../../services/api/agentAPI';
import ViewModeToggle from '../../components/teacher/agent/ViewModeToggle';
import MonthlyWeeklyPrepCalendarView from '../../components/teacher/agent/MonthlyWeeklyPrepCalendarView';

const STATUS_CONFIG = {
  GENERATING: { icon: Loader2, label: 'Generating...', color: 'text-blue-600 bg-blue-50 border-blue-200', spin: true },
  READY: { icon: BookOpen, label: 'Ready for Review', color: 'text-teacher-chalk bg-teacher-chalk/8 border-teacher-chalk/15' },
  REVIEWING: { icon: Clock, label: 'In Review', color: 'text-teacher-gold bg-teacher-gold/10 border-teacher-gold/20' },
  APPROVED: { icon: CheckCircle2, label: 'Approved', color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  FAILED: { icon: AlertCircle, label: 'Failed', color: 'text-red-600 bg-red-50 border-red-200' },
};

const isTierGateError = (err) =>
  err?.code === 'PRO_REQUIRED' || err?.code === 'SUBSCRIPTION_REQUIRED';

const HUB_VIEW_MODE_KEY = 'weeklyPrepHubViewMode';

const WeeklyPrepPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [preps, setPreps] = useState([]);
  const [total, setTotal] = useState(0);
  const [lockedWeeks, setLockedWeeks] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [busyWeekKey, setBusyWeekKey] = useState(null);
  const [calendarUpgradeMessage, setCalendarUpgradeMessage] = useState('');
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem(HUB_VIEW_MODE_KEY) || 'list';
    } catch {
      return 'list';
    }
  });

  useEffect(() => {
    loadPreps();
  }, []);

  const loadPreps = async () => {
    try {
      const res = await agentAPI.getWeeklyPreps({ page: 1, limit: 20 });
      const data = res?.data ?? res;
      setPreps(data.preps || []);
      setTotal(data.total || 0);
      setLockedWeeks(data.lockedWeeks || 0);
    } catch (err) {
      console.error('Failed to load weekly preps', err);
      if (isTierGateError(err)) {
        setCalendarUpgradeMessage(
          err?.message || 'Teacher Unlimited is required to access Week 2 and beyond.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (isCreating) return;
    setCalendarUpgradeMessage('');
    setIsCreating(true);
    try {
      const res = await agentAPI.createWeeklyPrep();
      const data = res?.data ?? res;
      navigate(buildPath(`/teacher/agent/weekly-prep/${data.prepId}`));
    } catch (err) {
      console.error('Failed to create weekly prep', err);
      if (isTierGateError(err)) {
        setCalendarUpgradeMessage(
          err?.message || 'Teacher Unlimited is required to generate Week 2 and beyond.'
        );
      }
      setIsCreating(false);
    }
  };

  const handlePrepClick = (prepId) => {
    navigate(buildPath(`/teacher/agent/weekly-prep/${prepId}`));
  };

  const handleWeekClick = async ({ weekStartDate, weekKey, prep }) => {
    if (isCreating) return;
    setCalendarUpgradeMessage('');

    if (prep?.id) {
      navigate(buildPath(`/teacher/agent/weekly-prep/${prep.id}`));
      return;
    }

    setIsCreating(true);
    setBusyWeekKey(weekKey || null);
    try {
      const res = await agentAPI.createWeeklyPrep({
        weekStartDate: weekStartDate?.toISOString(),
      });
      const data = res?.data ?? res;
      await loadPreps();
      navigate(buildPath(`/teacher/agent/weekly-prep/${data.prepId}`));
    } catch (err) {
      console.error('Failed to create weekly prep for week', err);
      if (isTierGateError(err)) {
        setCalendarUpgradeMessage(
          err?.message || 'Teacher Unlimited is required to generate Week 2 and beyond.'
        );
      }
    } finally {
      setBusyWeekKey(null);
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-teacher-cream min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teacher-sage to-teacher-chalk flex items-center justify-center shadow-lg shadow-teacher-chalk/20">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-sm text-teacher-inkLight font-medium">Loading weekly preps...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-teacher-cream min-h-screen relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-teacher-sage/[0.04] rounded-full blur-3xl" />
        <div className="absolute top-1/3 -left-48 w-80 h-80 bg-teacher-gold/[0.04] rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-teacher-chalk/[0.03] rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {/* Back navigation */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-5"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/dashboard'))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-white/70 transition-all group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>{t('common.backToDashboard', 'Back to Dashboard')}</span>
          </button>
        </motion.div>

        {/* Hero header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="mb-6 rounded-2xl overflow-hidden bg-gradient-to-r from-teacher-sage via-teacher-chalk to-teacher-sage shadow-lg shadow-teacher-chalk/10"
        >
          <div className="p-5 sm:p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {t('weeklyPrep.title', 'Weekly Prep')}
                </h1>
                <p className="text-sm text-white/70 mt-0.5">
                  {t('weeklyPrep.subtitle', 'AI-generated weekly material packages for your classes')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block">
                <ViewModeToggle
                  value={viewMode}
                  onChange={setViewMode}
                  storageKey={HUB_VIEW_MODE_KEY}
                />
              </div>
              <button
                onClick={handleCreate}
                disabled={isCreating}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-teacher-chalk font-semibold text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isCreating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {t('weeklyPrep.planMyWeek', 'Plan My Week')}
              </button>
            </div>
          </div>
          {/* Accent line */}
          <div className="h-0.5 bg-gradient-to-r from-teacher-terracotta via-teacher-gold via-50% via-teacher-sage to-teacher-plum opacity-40" />
        </motion.div>

        {/* Info banner */}
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 p-4 bg-gradient-to-r from-teacher-sage/10 to-teacher-chalk/10 rounded-xl border border-teacher-chalk/15 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/15 flex items-center justify-center">
              <LayoutGrid className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <p className="font-medium text-teacher-ink text-sm">Differentiated Materials</p>
              <p className="text-xs text-teacher-inkLight">
                Full week of warm-ups, lessons, worksheets & exit tickets
              </p>
              <p className="text-xs text-teacher-inkLight mt-1">
                Week 1 calendar is free. Week 2+ calendars require Teacher Unlimited.
              </p>
              {lockedWeeks > 0 && (
                <p className="text-xs text-teacher-gold mt-1">
                  {lockedWeeks} additional week{lockedWeeks > 1 ? 's are' : ' is'} locked in Teacher Unlimited.
                </p>
              )}
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-chalk/15 text-teacher-chalk text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            Free to generate
          </div>
        </motion.div>

        {calendarUpgradeMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <p className="text-sm font-medium">{calendarUpgradeMessage}</p>
            <button
              onClick={() => navigate(buildPath('/teacher/billing'))}
              className="px-3 py-1.5 rounded-lg bg-amber-900 text-white text-xs font-semibold hover:bg-amber-800 transition-colors w-fit"
            >
              View Teacher Unlimited
            </button>
          </motion.div>
        )}

        {/* Mobile view mode toggle */}
        <div className="sm:hidden mb-4">
          <ViewModeToggle
            value={viewMode}
            onChange={setViewMode}
            storageKey={HUB_VIEW_MODE_KEY}
          />
        </div>

        {viewMode === 'calendar' ? (
          <MonthlyWeeklyPrepCalendarView
            preps={preps}
            isBusy={isCreating}
            busyWeekKey={busyWeekKey}
            onWeekClick={handleWeekClick}
          />
        ) : (
          <>
            {/* Empty state */}
            {preps.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-center py-16 bg-white rounded-2xl border border-teacher-ink/6 shadow-sm shadow-teacher-ink/5"
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-20 h-20 rounded-2xl mx-auto shadow-lg shadow-teacher-chalk/10 object-cover border-2 border-teacher-gold/20"
              />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-teacher-sage to-teacher-chalk flex items-center justify-center shadow-lg">
                <Calendar className="w-4 h-4 text-white" />
              </div>
            </div>
            <h3 className="text-lg font-bold text-teacher-ink mb-2">
              {t('weeklyPrep.empty.title', 'No weekly preps yet')}
            </h3>
            <p className="text-sm text-teacher-inkLight mb-6 max-w-md mx-auto leading-relaxed">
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
            {preps.length > 0 && (
          <AnimatePresence>
            <div className="space-y-3">
              {preps.map((prep, i) => {
                const statusConfig = STATUS_CONFIG[prep.status] || STATUS_CONFIG.GENERATING;
                const StatusIcon = statusConfig.icon;
                const materialsProgress = prep.totalMaterials > 0
                  ? Math.round((prep.generatedCount / prep.totalMaterials) * 100)
                  : 0;

                return (
                  <motion.button
                    key={prep.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.05 }}
                    onClick={() => handlePrepClick(prep.id)}
                    className="w-full flex items-center gap-4 p-4 sm:p-5 bg-white rounded-xl border border-teacher-ink/6 shadow-sm shadow-teacher-ink/5 hover:shadow-md hover:border-teacher-chalk/25 hover:-translate-y-0.5 transition-all text-left group"
                  >
                    <div className={`flex items-center justify-center w-11 h-11 rounded-xl border ${statusConfig.color}`}>
                      <StatusIcon className={`w-5 h-5 ${statusConfig.spin ? 'animate-spin' : ''}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-teacher-ink truncate">
                        {prep.weekLabel}
                      </h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${statusConfig.color}`}>
                          {t(`weeklyPrep.statusLabels.${prep.status}`, statusConfig.label)}
                        </span>
                        {prep.totalMaterials > 0 && (
                          <span className="text-xs text-teacher-ink/40">
                            {prep.generatedCount}/{prep.totalMaterials} {t('weeklyPrep.materials', 'materials')}
                          </span>
                        )}
                        {prep.approvedCount > 0 && (
                          <span className="text-xs text-emerald-600 font-medium flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            {prep.approvedCount} {t('weeklyPrep.approved', 'approved')}
                          </span>
                        )}
                      </div>

                      {/* Progress bar for generating status */}
                      {prep.status === 'GENERATING' && prep.totalMaterials > 0 && (
                        <div className="mt-2 h-1.5 bg-teacher-ink/5 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${materialsProgress}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full"
                          />
                        </div>
                      )}
                      {prep.status === 'GENERATING' && (
                        <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-teacher-chalk/15 bg-teacher-chalk/8 px-2 py-1 text-[11px] text-teacher-chalk/90">
                          <Clock className="w-3.5 h-3.5" />
                          {t(
                            'weeklyPrep.generatingCanLeaveShort',
                            'You can leave now. We will email you when this week is ready.'
                          )}
                        </div>
                      )}
                    </div>

                    <span className="text-xs text-teacher-ink/30 font-medium hidden sm:block">
                      {new Date(prep.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>

                    <ChevronRight className="w-4 h-4 text-teacher-ink/20 group-hover:text-teacher-chalk group-hover:translate-x-0.5 transition-all" />
                  </motion.button>
                );
              })}
            </div>
          </AnimatePresence>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default WeeklyPrepPage;
