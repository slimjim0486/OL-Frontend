import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Sunrise,
  BookOpen,
  FileText,
  ClipboardCheck,
  HelpCircle,
  Layers,
  Gamepad2,
  Home,
  ThumbsUp,
  Pencil,
  RefreshCw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Check,
  Loader2,
  Users,
} from 'lucide-react';
import WeeklyPrepMaterialContent from './WeeklyPrepMaterialContent';

const TYPE_CONFIG = {
  WARM_UP: { icon: Sunrise, label: 'Warm-Up', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  LESSON: { icon: BookOpen, label: 'Lesson', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  WORKSHEET: { icon: FileText, label: 'Worksheet', color: 'bg-green-50 text-green-700 border-green-200' },
  EXIT_TICKET: { icon: ClipboardCheck, label: 'Exit Ticket', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  QUIZ: { icon: HelpCircle, label: 'Quiz', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  FLASHCARDS: { icon: Layers, label: 'Flashcards', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ACTIVITY: { icon: Gamepad2, label: 'Activity', color: 'bg-pink-50 text-pink-700 border-pink-200' },
  HOMEWORK: { icon: Home, label: 'Homework', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
};

const STATUS_BADGE = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-500' },
  GENERATING: { label: 'Generating...', color: 'bg-blue-100 text-blue-600' },
  GENERATED: { label: 'Ready', color: 'bg-green-100 text-green-700' },
  APPROVED: { label: 'Approved', color: 'bg-emerald-100 text-emerald-700' },
  EDITED: { label: 'Edited', color: 'bg-blue-100 text-blue-700' },
  REGENERATING: { label: 'Regenerating...', color: 'bg-amber-100 text-amber-600' },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-600' },
};

const DIFF_TABS = [
  { key: 'base', label: 'Base' },
  { key: 'above', label: 'Above' },
  { key: 'onLevel', label: 'On Level' },
  { key: 'below', label: 'Below' },
  { key: 'ellScaffolding', label: 'ELL' },
];

const MaterialCard = ({
  material,
  onApprove,
  onEdit,
  onRegenerate,
  onQuickRevise,
  isApproving,
  isRegenerating,
}) => {
  const { t } = useTranslation('teacher');
  const [expanded, setExpanded] = useState(false);
  const [diffTab, setDiffTab] = useState('base');

  const config = TYPE_CONFIG[material.materialType] || TYPE_CONFIG.ACTIVITY;
  const statusBadge = STATUS_BADGE[material.status] || STATUS_BADGE.PENDING;
  const TypeIcon = config.icon;
  const isActionable = ['GENERATED', 'EDITED'].includes(material.status);
  const hasDiff = material.differentiatedContent && Object.keys(material.differentiatedContent).length > 0;

  const displayContent = diffTab === 'base'
    ? (material.editedContent || material.content)
    : material.differentiatedContent?.[diffTab];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${config.color}`}>
          <TypeIcon className="w-3.5 h-3.5" />
          {t(`weeklyPrep.materialTypes.${material.materialType}`, config.label)}
        </div>

        <span className="text-sm font-medium text-gray-800 truncate flex-1">
          {material.title}
        </span>

        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge.color}`}>
          {material.status === 'APPROVED' && <Check className="w-3 h-3 inline mr-0.5" />}
          {t(`weeklyPrep.status.${material.status}`, statusBadge.label)}
        </span>

        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </div>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Differentiation tabs */}
            {hasDiff && (
              <div className="flex items-center gap-1 px-4 py-2 border-t border-gray-100 bg-gray-50/50 overflow-x-auto">
                <Users className="w-3.5 h-3.5 text-gray-400 mr-1 flex-shrink-0" />
                {DIFF_TABS.map((tab) => {
                  const hasContent = tab.key === 'base' || material.differentiatedContent?.[tab.key];
                  if (!hasContent) return null;
                  return (
                    <button
                      key={tab.key}
                      onClick={(e) => { e.stopPropagation(); setDiffTab(tab.key); }}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        diffTab === tab.key
                          ? 'bg-indigo-100 text-indigo-700'
                          : 'text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {t(`weeklyPrep.diff.${tab.key}`, tab.label)}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Content preview */}
            <div className="px-4 py-3 border-t border-gray-100">
              {material.status === 'PENDING' || material.status === 'GENERATING' ? (
                <div className="flex items-center gap-2 text-sm text-gray-400 py-4 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t('weeklyPrep.generatingMaterial', 'Generating...')}
                </div>
              ) : material.status === 'FAILED' ? (
                <p className="text-sm text-red-500 py-2">
                  {t('weeklyPrep.failedMessage', 'This material failed to generate. Try regenerating it.')}
                </p>
              ) : displayContent ? (
                <div className="text-sm text-gray-800 leading-relaxed max-h-64 overflow-y-auto">
                  <WeeklyPrepMaterialContent
                    materialType={material.materialType}
                    content={displayContent}
                    compact={true}
                    showRawFallback={true}
                  />
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">
                  {t('weeklyPrep.noContent', 'No content available for this version.')}
                </p>
              )}
            </div>

            {/* Action buttons */}
            {(isActionable || material.status === 'FAILED') && (
              <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50/30">
                {isActionable && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); onApprove?.(material.id); }}
                      disabled={isApproving}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium hover:bg-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {isApproving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsUp className="w-3.5 h-3.5" />}
                      {t('agent.actions.approve', 'Approve')}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onEdit?.(material); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium hover:bg-blue-100 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      {t('agent.actions.edit', 'Edit')}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onQuickRevise?.(material); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 text-xs font-medium hover:bg-violet-100 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {t('weeklyPrep.reviseWithAI', 'Revise w/ AI')}
                    </button>
                  </>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); onRegenerate?.(material.id); }}
                  disabled={isRegenerating}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium hover:bg-amber-100 transition-colors disabled:opacity-50"
                >
                  {isRegenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  {t('agent.actions.regenerate', 'Regenerate')}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MaterialCard;
