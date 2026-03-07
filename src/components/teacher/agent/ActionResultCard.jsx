import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  ClipboardCheck,
  Layers,
  ClipboardList,
  Target,
  Calendar,
  FileBarChart,
  Mail,
  MessageSquare,
  ThumbsUp,
  Pencil,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';

const TYPE_CONFIG = {
  lesson: { icon: BookOpen, label: 'Lesson', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  quiz: { icon: ClipboardCheck, label: 'Quiz', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  flashcards: { icon: Layers, label: 'Flashcards', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  sub_plan: { icon: ClipboardList, label: 'Sub Plan', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  iep: { icon: Target, label: 'IEP Goals', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  parent_email: { icon: Mail, label: 'Parent Email', color: 'bg-sky-50 text-sky-700 border-sky-200' },
  report_comments: { icon: MessageSquare, label: 'Report Comments', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  weekly_prep: { icon: Calendar, label: 'Weekly Prep', color: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  coach_weekly_prep_prompt: { icon: Calendar, label: 'Weekly Planning', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  planner_weekly_prep_prompt: { icon: Calendar, label: 'Weekly Planning', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  lesson_followup_prompt: { icon: BookOpen, label: 'Lesson Setup', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  lesson_review: { icon: FileBarChart, label: 'Lesson Review', color: 'bg-slate-50 text-slate-700 border-slate-200' },
  quiz_followup_prompt: { icon: ClipboardCheck, label: 'Quiz Setup', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  flashcards_followup_prompt: { icon: Layers, label: 'Flashcards Setup', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  sub_plan_followup_prompt: { icon: ClipboardList, label: 'Sub Plan Setup', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  iep_followup_prompt: { icon: Target, label: 'IEP Setup', color: 'bg-rose-50 text-rose-700 border-rose-200' },
  audio: { icon: BookOpen, label: 'Audio Updates', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  communications: { icon: BookOpen, label: 'Communications', color: 'bg-sky-50 text-sky-700 border-sky-200' },
};

// Detect if this actionResult contains fully generated content (vs a follow-up prompt or redirect)
function isGeneratedContent(actionResult) {
  if (!actionResult?.content) return false;
  const c = actionResult.content;
  // Follow-up prompts and redirects have these markers
  if (c.missingFields || c.prefillingSource || c.options) return false;
  // Generated content has a title, questions, cards, goals, etc.
  return !!(c.title || c.questions || c.cards || c.goals || c.comments || c.sections);
}

const ActionResultCard = ({ actionResult, onSendMessage, onApprove, onEdit, onRegenerate, onTakeToCalendar, onOpenContentPanel }) => {
  const { t } = useTranslation('teacher');

  if (!actionResult) return null;

  const isWeeklyPrep = actionResult.type === 'weekly_prep';
  const isLessonReview = actionResult.type === 'lesson_review';
  const isFollowUpPrompt =
    actionResult.type === 'lesson_followup_prompt' ||
    actionResult.type === 'quiz_followup_prompt' ||
    actionResult.type === 'flashcards_followup_prompt' ||
    actionResult.type === 'sub_plan_followup_prompt' ||
    actionResult.type === 'iep_followup_prompt';
  const isRedirect =
    actionResult.type === 'audio';
  const hasPromptOptions = Array.isArray(actionResult?.content?.options);
  const generated = isGeneratedContent(actionResult);
  const config = TYPE_CONFIG[actionResult.type] || TYPE_CONFIG.lesson;
  const TypeIcon = config.icon;

  // For generated content, show a compact clickable card that opens the panel
  if (generated && onOpenContentPanel) {
    const bgClass = config.color.split(' ')[0]; // e.g. 'bg-blue-50'
    const textClass = config.color.split(' ')[1]; // e.g. 'text-blue-700'

    const contentSummary = (() => {
      const c = actionResult.content;
      if (actionResult.type === 'quiz' && c?.questions?.length) return `${c.questions.length} questions`;
      if (actionResult.type === 'flashcards' && c?.cards?.length) return `${c.cards.length} cards`;
      if (actionResult.type === 'lesson' && c?.sections?.length) return `${c.sections.length} sections`;
      if (actionResult.type === 'iep' && c?.goals?.length) return `${c.goals.length} goals`;
      if (actionResult.type === 'report_comments' && c?.comments?.length) return `${c.comments.length} comments`;
      if (actionResult.type === 'parent_email') return 'Ready to review';
      if (actionResult.type === 'sub_plan') return 'Ready to review';
      return 'Click to view';
    })();

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        onClick={() => onOpenContentPanel(actionResult)}
        className="mt-3 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm cursor-pointer hover:shadow-md hover:border-teacher-chalk/30 transition-all group"
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${bgClass}`}>
            <TypeIcon className={`w-5 h-5 ${textClass}`} />
          </div>
          <div className="flex-1 min-w-0">
            <span className={`text-xs font-semibold uppercase tracking-wider ${textClass}`}>
              {t(`agent.contentTypes.${actionResult.type}`, config.label)}
            </span>
            <h4 className="text-sm font-semibold text-gray-900 truncate mt-0.5">
              {actionResult.content?.title || actionResult.preview || 'Generated content'}
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">{contentSummary}</p>
          </div>
          <div className="flex-shrink-0 text-teacher-chalk opacity-0 group-hover:opacity-100 transition-opacity">
            <ChevronDown className="w-5 h-5 rotate-[-90deg]" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="mt-3 rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm"
    >
      {/* Type badge header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 bg-gray-50/50">
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-sm font-medium ${config.color}`}>
          <TypeIcon className="w-3.5 h-3.5" />
          {t(`agent.contentTypes.${actionResult.type}`, config.label)}
        </div>
        {actionResult.contentId && (
          <span className="text-sm text-gray-400 ml-auto">
            #{actionResult.contentId.slice(-6)}
          </span>
        )}
      </div>

      {/* Preview content */}
      <div className="px-4 py-3">
        {hasPromptOptions ? (
          <div className="text-base text-gray-700 leading-relaxed">
            {actionResult.preview || t('agent.coachPlanning.pickOne', 'Pick one to continue:')}
          </div>
        ) : (
          <p className="text-base text-gray-700 leading-relaxed line-clamp-4">
            {actionResult.preview || (typeof actionResult.content === 'string' ? actionResult.content : '')}
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-100 bg-gray-50/30">
        {hasPromptOptions ? (
          <div className="flex flex-wrap gap-2">
            {Array.isArray(actionResult?.content?.options) &&
              actionResult.content.options.map((opt) => (
                <button
                  key={opt.id || opt.label}
                  onClick={() => {
                    if (opt.send) {
                      onSendMessage?.(opt.send);
                      return;
                    }
                    if (opt.takeToCalendar) {
                      onTakeToCalendar?.({ type: 'weekly_prep' });
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-gray-800 border border-gray-200 text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  {opt.label}
                </button>
              ))}
          </div>
        ) : isWeeklyPrep ? (
          <button
            onClick={() => {
              if (onTakeToCalendar) {
                onTakeToCalendar(actionResult);
                return;
              }
              onApprove?.(actionResult);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm font-medium hover:bg-indigo-100 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" />
            {t('agent.chat.takeMeToCalendar', 'Take me to calendar')}
          </button>
        ) : (isLessonReview || isFollowUpPrompt || isRedirect) ? null : (
          <>
            <button
              onClick={() => onApprove?.(actionResult)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium hover:bg-emerald-100 transition-colors"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              {t('agent.actions.approve', 'Approve')}
            </button>
            <button
              onClick={() => onEdit?.(actionResult)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-sm font-medium hover:bg-blue-100 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
              {t('agent.actions.edit', 'Edit')}
            </button>
            <button
              onClick={() => onRegenerate?.(actionResult)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-sm font-medium hover:bg-amber-100 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t('agent.actions.regenerate', 'Regenerate')}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default ActionResultCard;
