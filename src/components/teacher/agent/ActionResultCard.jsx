import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  ChevronUp,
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

// Render a richer preview for generated content
function GeneratedContentPreview({ type, content }) {
  if (!content) return null;

  switch (type) {
    case 'lesson':
      return (
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900">{content.title}</h4>
          {content.sections && (
            <p className="text-sm text-gray-500">{content.sections.length} section{content.sections.length !== 1 ? 's' : ''}</p>
          )}
          {Array.isArray(content.objectives) && content.objectives.length > 0 && (
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Objectives</p>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-0.5">
                {content.objectives.slice(0, 3).map((obj, i) => (
                  <li key={i} className="line-clamp-1">{obj}</li>
                ))}
                {content.objectives.length > 3 && (
                  <li className="text-gray-400">+{content.objectives.length - 3} more</li>
                )}
              </ul>
            </div>
          )}
        </div>
      );

    case 'quiz':
      return (
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900">{content.title}</h4>
          <p className="text-sm text-gray-500">
            {content.questions?.length || 0} question{(content.questions?.length || 0) !== 1 ? 's' : ''}
            {content.totalPoints ? ` \u00B7 ${content.totalPoints} points` : ''}
          </p>
          {Array.isArray(content.questions) && content.questions.length > 0 && (
            <div className="space-y-1.5">
              {content.questions.slice(0, 3).map((q, i) => (
                <div key={i} className="text-sm text-gray-600 flex gap-2">
                  <span className="text-gray-400 flex-shrink-0">{i + 1}.</span>
                  <span className="line-clamp-1">{q.question || q.text || q.stem}</span>
                </div>
              ))}
              {content.questions.length > 3 && (
                <p className="text-sm text-gray-400 ml-5">+{content.questions.length - 3} more questions</p>
              )}
            </div>
          )}
        </div>
      );

    case 'flashcards':
      return (
        <div className="space-y-2">
          <h4 className="font-semibold text-gray-900">{content.title}</h4>
          <p className="text-sm text-gray-500">{content.cards?.length || 0} card{(content.cards?.length || 0) !== 1 ? 's' : ''}</p>
          {Array.isArray(content.cards) && content.cards.length > 0 && (
            <div className="space-y-1.5">
              {content.cards.slice(0, 3).map((card, i) => (
                <div key={i} className="text-sm bg-gray-50 rounded-lg px-3 py-1.5 flex gap-2">
                  <span className="font-medium text-gray-700 line-clamp-1">{card.front || card.term}</span>
                  <span className="text-gray-400 flex-shrink-0">&rarr;</span>
                  <span className="text-gray-600 line-clamp-1">{card.back || card.definition}</span>
                </div>
              ))}
              {content.cards.length > 3 && (
                <p className="text-sm text-gray-400">+{content.cards.length - 3} more cards</p>
              )}
            </div>
          )}
        </div>
      );

    case 'sub_plan':
      return (
        <div className="space-y-1.5">
          <h4 className="font-semibold text-gray-900">{content.title}</h4>
          <div className="flex flex-wrap gap-2 text-sm text-gray-500">
            {content.date && <span>{content.date}</span>}
            {content.subject && <span>&middot; {content.subject}</span>}
            {content.timePeriod && <span>&middot; {content.timePeriod}</span>}
          </div>
        </div>
      );

    case 'iep':
      return (
        <div className="space-y-1.5">
          <h4 className="font-semibold text-gray-900">IEP Goals</h4>
          <div className="flex flex-wrap gap-2 text-sm text-gray-500">
            {content.disabilityCategory && <span>{content.disabilityCategory.replace(/_/g, ' ')}</span>}
            {content.subjectArea && <span>&middot; {content.subjectArea.replace(/_/g, ' ')}</span>}
          </div>
          {Array.isArray(content.goals) && content.goals.length > 0 && (
            <p className="text-sm text-gray-600">{content.goals.length} goal{content.goals.length !== 1 ? 's' : ''} generated</p>
          )}
        </div>
      );

    case 'parent_email':
      return (
        <div className="space-y-1.5">
          <h4 className="font-semibold text-gray-900">{content.title || content.subject || 'Parent Email'}</h4>
          {content.body && (
            <p className="text-sm text-gray-600 line-clamp-3">{content.body.slice(0, 200)}</p>
          )}
        </div>
      );

    case 'report_comments':
      return (
        <div className="space-y-1.5">
          <h4 className="font-semibold text-gray-900">{content.title || 'Report Card Comments'}</h4>
          {Array.isArray(content.comments) && (
            <p className="text-sm text-gray-500">{content.comments.length} comment{content.comments.length !== 1 ? 's' : ''} generated</p>
          )}
        </div>
      );

    default:
      return null;
  }
}

const ActionResultCard = ({ actionResult, onSendMessage, onApprove, onEdit, onRegenerate, onTakeToCalendar }) => {
  const { t } = useTranslation('teacher');
  const [expanded, setExpanded] = useState(false);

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
        ) : generated ? (
          <GeneratedContentPreview type={actionResult.type} content={actionResult.content} />
        ) : (
          <p className="text-base text-gray-700 leading-relaxed line-clamp-4">
            {actionResult.preview || actionResult.content}
          </p>
        )}
      </div>

      {/* Expand/collapse for generated content */}
      {generated && actionResult.content?.htmlContent && (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-2 text-sm text-gray-500 hover:text-gray-700 border-t border-gray-100 hover:bg-gray-50 transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? 'Collapse' : 'View full content'}
          </button>
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div
                  className="px-4 py-3 border-t border-gray-100 prose prose-sm max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: actionResult.content.htmlContent }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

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
