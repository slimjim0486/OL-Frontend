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
  ThumbsUp,
  Pencil,
  RefreshCw,
} from 'lucide-react';

const TYPE_CONFIG = {
  lesson: { icon: BookOpen, label: 'Lesson', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  quiz: { icon: ClipboardCheck, label: 'Quiz', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  flashcards: { icon: Layers, label: 'Flashcards', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  sub_plan: { icon: ClipboardList, label: 'Sub Plan', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  iep: { icon: Target, label: 'IEP Goals', color: 'bg-rose-50 text-rose-700 border-rose-200' },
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

const ActionResultCard = ({ actionResult, onSendMessage, onApprove, onEdit, onRegenerate, onTakeToCalendar }) => {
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
    actionResult.type === 'audio' ||
    actionResult.type === 'communications';
  const hasPromptOptions = Array.isArray(actionResult?.content?.options);
  const config = TYPE_CONFIG[actionResult.type] || TYPE_CONFIG.lesson;
  const TypeIcon = config.icon;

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
            {actionResult.preview || actionResult.content}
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
