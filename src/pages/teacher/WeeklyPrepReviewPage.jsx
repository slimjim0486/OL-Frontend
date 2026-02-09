import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Sparkles,
  Mic,
  Play,
  RefreshCw,
  Volume2,
} from 'lucide-react';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import agentAPI from '../../services/api/agentAPI';
import WeeklyPrepProgressBar from '../../components/teacher/agent/WeeklyPrepProgressBar';
import DayAccordion from '../../components/teacher/agent/DayAccordion';

const DAY_TABS = [
  { key: 0, label: 'Mon' },
  { key: 1, label: 'Tue' },
  { key: 2, label: 'Wed' },
  { key: 3, label: 'Thu' },
  { key: 4, label: 'Fri' },
];

const WeeklyPrepReviewPage = () => {
  const { t } = useTranslation('teacher');
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const pollRef = useRef(null);

  const [prep, setPrep] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(null); // null = show all days
  const [approvingIds, setApprovingIds] = useState(new Set());
  const [regeneratingIds, setRegeneratingIds] = useState(new Set());
  const [isApprovingAll, setIsApprovingAll] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [showAudioScript, setShowAudioScript] = useState(false);
  const [audioProRequired, setAudioProRequired] = useState(false);

  // Load full prep
  const loadPrep = useCallback(async () => {
    try {
      const { data } = await agentAPI.getWeeklyPrep(id);
      setPrep(data.prep);
    } catch (err) {
      console.error('Failed to load weekly prep', err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPrep();
  }, [loadPrep]);

  // Poll progress while generating
  useEffect(() => {
    if (prep?.status === 'GENERATING') {
      pollRef.current = setInterval(async () => {
        try {
          const { data } = await agentAPI.getWeeklyPrepProgress(id);
          setPrep((prev) => (prev ? { ...prev, ...data } : prev));
          if (data.status !== 'GENERATING') {
            clearInterval(pollRef.current);
            loadPrep(); // Reload full data when done
          }
        } catch {
          // ignore poll errors
        }
      }, 3000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [prep?.status, id, loadPrep]);

  // Group materials by day
  const materialsByDay = {};
  if (prep?.materials) {
    for (const m of prep.materials) {
      if (!materialsByDay[m.dayOfWeek]) materialsByDay[m.dayOfWeek] = [];
      materialsByDay[m.dayOfWeek].push(m);
    }
  }

  // Handlers
  const handleApprove = async (materialId) => {
    setApprovingIds((prev) => new Set([...prev, materialId]));
    try {
      await agentAPI.approveMaterial(id, materialId);
      setPrep((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          approvedCount: prev.approvedCount + 1,
          materials: prev.materials.map((m) =>
            m.id === materialId ? { ...m, status: 'APPROVED', approvedAt: new Date().toISOString() } : m
          ),
        };
      });
    } catch (err) {
      console.error('Failed to approve material', err);
    } finally {
      setApprovingIds((prev) => { const s = new Set(prev); s.delete(materialId); return s; });
    }
  };

  const handleEdit = (material) => {
    // For now, open a simple prompt. A full editor modal could be added later.
    const note = window.prompt(t('weeklyPrep.editPrompt', 'Add a note for this material (optional):'));
    if (note !== null) {
      agentAPI.updateMaterial(id, material.id, { editedContent: material.content, teacherNotes: note })
        .then(() => {
          setPrep((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              materials: prev.materials.map((m) =>
                m.id === material.id ? { ...m, status: 'EDITED', teacherNotes: note } : m
              ),
            };
          });
        })
        .catch((err) => console.error('Failed to update material', err));
    }
  };

  const handleRegenerate = async (materialId) => {
    setRegeneratingIds((prev) => new Set([...prev, materialId]));
    try {
      await agentAPI.regenerateMaterial(id, materialId);
      // Reload to get new content
      await loadPrep();
    } catch (err) {
      console.error('Failed to regenerate material', err);
    } finally {
      setRegeneratingIds((prev) => { const s = new Set(prev); s.delete(materialId); return s; });
    }
  };

  const handleApproveAll = async () => {
    setIsApprovingAll(true);
    try {
      const { data } = await agentAPI.approveAllMaterials(id);
      await loadPrep();
    } catch (err) {
      console.error('Failed to approve all', err);
    } finally {
      setIsApprovingAll(false);
    }
  };

  const handleGenerateAudio = async () => {
    setIsGeneratingAudio(true);
    try {
      await agentAPI.generateWeeklyPrepAudio(id);
      await loadPrep();
    } catch (err) {
      if (err?.code === 'PRO_REQUIRED') {
        setAudioProRequired(true);
        return;
      }
      console.error('Failed to generate audio', err);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!prep) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">{t('weeklyPrep.notFound', 'Weekly prep not found.')}</p>
      </div>
    );
  }

  const hasGeneratedMaterials = prep.materials?.some((m) => m.status === 'GENERATED');
  const allApproved = prep.materials?.length > 0 && prep.materials.every((m) => m.status === 'APPROVED');
  const visibleDays = activeDay !== null
    ? { [activeDay]: materialsByDay[activeDay] || [] }
    : materialsByDay;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Top bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(buildPath('/teacher/agent/weekly-prep'))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{prep.weekLabel}</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {prep.totalMaterials} {t('weeklyPrep.materials', 'materials')}
            {prep.schoolYear && ` · ${prep.schoolYear}`}
          </p>
        </div>

        {/* Approve all button */}
        {hasGeneratedMaterials && !allApproved && (
          <button
            onClick={handleApproveAll}
            disabled={isApprovingAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium hover:bg-emerald-100 transition-colors disabled:opacity-50"
          >
            {isApprovingAll ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {t('weeklyPrep.approveAll', 'Approve All')}
          </button>
        )}

        {allApproved && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            {t('weeklyPrep.allApproved', 'All Approved')}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {(prep.status === 'GENERATING' || prep.status === 'READY') && (
        <div className="mb-6">
          <WeeklyPrepProgressBar
            totalMaterials={prep.totalMaterials}
            generatedCount={prep.generatedCount}
            failedCount={prep.failedCount}
            status={prep.status}
          />
        </div>
      )}

      {/* Audio Section */}
      {(prep.status === 'APPROVED' || prep.status === 'REVIEWING' || prep.status === 'READY') && (
        <div className="mb-6 bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <Mic className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  {t('weeklyPrep.audioUpdate', 'Parent Audio Update')}
                </h3>
                <p className="text-xs text-gray-500">
                  {t('weeklyPrep.audioDescription', 'Auto-generated audio summary for parents')}
                </p>
              </div>
            </div>
            {prep.audioUpdate ? (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                prep.audioUpdate.status === 'READY' || prep.audioUpdate.status === 'PUBLISHED'
                  ? 'bg-emerald-100 text-emerald-700'
                  : prep.audioUpdate.status === 'GENERATING'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-600'
              }`}>
                {prep.audioUpdate.status}
              </span>
            ) : (
              <button
                onClick={handleGenerateAudio}
                disabled={isGeneratingAudio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors disabled:opacity-50"
              >
                {isGeneratingAudio ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Volume2 className="w-3.5 h-3.5" />}
                {isGeneratingAudio
                  ? t('weeklyPrep.generatingAudio', 'Generating...')
                  : t('weeklyPrep.generateAudio', 'Generate Audio')}
              </button>
            )}
          </div>

          {audioProRequired && (
            <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center justify-between gap-3">
              <span>
                Teacher Pro is required to generate parent audio updates.
              </span>
              <button
                onClick={() => navigate(buildPath('/teacher/billing'))}
                className="text-xs font-semibold text-amber-900 underline underline-offset-2"
              >
                View plans
              </button>
            </div>
          )}

          {prep.audioUpdate && (
            <div className="mt-3">
              {/* Script preview */}
              {prep.audioUpdate.script && (
                <div className="mb-3">
                  <button
                    onClick={() => setShowAudioScript(!showAudioScript)}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    {showAudioScript
                      ? t('weeklyPrep.hideScript', 'Hide script')
                      : t('weeklyPrep.showScript', 'Show script')}
                  </button>
                  {showAudioScript && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-700 max-h-48 overflow-y-auto whitespace-pre-wrap">
                      {prep.audioUpdate.script}
                    </div>
                  )}
                </div>
              )}

              {/* Audio player */}
              {prep.audioUpdate.audioUrl && (
                <audio
                  controls
                  className="w-full h-10"
                  src={prep.audioUpdate.audioUrl}
                />
              )}

              {/* Regenerate */}
              <div className="mt-2 flex justify-end">
                <button
                  onClick={handleGenerateAudio}
                  disabled={isGeneratingAudio}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700"
                >
                  <RefreshCw className={`w-3 h-3 ${isGeneratingAudio ? 'animate-spin' : ''}`} />
                  {t('weeklyPrep.regenerateAudio', 'Regenerate')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Day tabs */}
      <div className="flex items-center gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        <button
          onClick={() => setActiveDay(null)}
          className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
            activeDay === null
              ? 'bg-white text-gray-800 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {t('weeklyPrep.allDays', 'All Days')}
        </button>
        {DAY_TABS.map((tab) => {
          const dayMats = materialsByDay[tab.key] || [];
          const dayApproved = dayMats.filter((m) => m.status === 'APPROVED').length;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveDay(tab.key)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors relative ${
                activeDay === tab.key
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t(`weeklyPrep.dayShort.${tab.key}`, tab.label)}
              {dayMats.length > 0 && dayApproved === dayMats.length && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Day accordions */}
      <motion.div className="space-y-4" layout>
        {Object.entries(visibleDays)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([dayOfWeek, materials]) => (
            <DayAccordion
              key={dayOfWeek}
              dayOfWeek={Number(dayOfWeek)}
              dayDate={materials[0]?.dayDate}
              materials={materials}
              onApprove={handleApprove}
              onEdit={handleEdit}
              onRegenerate={handleRegenerate}
              approvingIds={approvingIds}
              regeneratingIds={regeneratingIds}
            />
          ))}
      </motion.div>

      {/* Empty state for generating */}
      {prep.status === 'GENERATING' && (!prep.materials || prep.materials.length === 0) && (
        <div className="text-center py-16">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {t('weeklyPrep.generatingTitle', 'Planning your week...')}
          </h3>
          <p className="text-sm text-gray-500">
            {t('weeklyPrep.generatingDescription', 'This usually takes 2-3 minutes. Materials will appear as they are generated.')}
          </p>
        </div>
      )}
    </div>
  );
};

export default WeeklyPrepReviewPage;
