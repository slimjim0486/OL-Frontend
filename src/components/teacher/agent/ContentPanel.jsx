import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, BookOpen, ClipboardCheck, Layers, ClipboardList, Target,
  Mail, MessageSquare, ThumbsUp, Pencil, RefreshCw, Copy, Check,
  ChevronDown, ChevronRight, Eye, EyeOff, Sparkles, Save,
  FileText, GraduationCap, Users, Clock, AlertCircle, ArrowLeft,
} from 'lucide-react';
import AgentMarkdown from './AgentMarkdown';

// ============================================
// TYPE CONFIG
// ============================================

const TYPE_CONFIG = {
  lesson: { icon: BookOpen, label: 'Lesson Plan', accent: 'teacher-chalk', bg: 'bg-teacher-chalk/8', border: 'border-teacher-chalk/20' },
  quiz: { icon: ClipboardCheck, label: 'Quiz', accent: 'teacher-gold', bg: 'bg-teacher-gold/8', border: 'border-teacher-gold/20' },
  flashcards: { icon: Layers, label: 'Flashcards', accent: 'teacher-plum', bg: 'bg-teacher-plum/8', border: 'border-teacher-plum/20' },
  sub_plan: { icon: ClipboardList, label: 'Sub Plan', accent: 'teacher-sage', bg: 'bg-teacher-sage/8', border: 'border-teacher-sage/20' },
  iep: { icon: Target, label: 'IEP Goals', accent: 'teacher-coral', bg: 'bg-teacher-coral/8', border: 'border-teacher-coral/20' },
  parent_email: { icon: Mail, label: 'Parent Email', accent: 'teacher-chalk', bg: 'bg-teacher-chalk/8', border: 'border-teacher-chalk/20' },
  report_comments: { icon: MessageSquare, label: 'Report Comments', accent: 'teacher-plum', bg: 'bg-teacher-plum/8', border: 'border-teacher-plum/20' },
};

// ============================================
// PANEL ANIMATIONS
// ============================================

const panelVariants = {
  hidden: { x: '100%', opacity: 0.5 },
  visible: { x: 0, opacity: 1, transition: { type: 'spring', damping: 30, stiffness: 300 } },
  exit: { x: '100%', opacity: 0, transition: { duration: 0.2 } },
};

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

// ============================================
// MAIN COMPONENT
// ============================================

export default function ContentPanel({
  isOpen,
  onClose,
  actionResult,
  onApprove,
  onViewApproved,
  onOpenFullOutput,
  onEdit,
  onRegenerate,
  onSendFollowUp,
  isOpeningFullOutput = false,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const scrollRef = useRef(null);

  // Reset state when content changes
  useEffect(() => {
    setIsEditing(false);
    setEditedContent(null);
    setShowAnswers(false);
    setCopiedId(null);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [actionResult?.interactionId]);

  const type = actionResult?.type;
  const content = actionResult?.content;
  const config = TYPE_CONFIG[type] || TYPE_CONFIG.lesson;
  const Icon = config.icon;

  const handleStartEdit = useCallback(() => {
    setEditedContent(JSON.parse(JSON.stringify(content)));
    setIsEditing(true);
  }, [content]);

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
    setEditedContent(null);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (onEdit && editedContent) {
      onEdit(actionResult, editedContent);
    }
    setIsEditing(false);
    setEditedContent(null);
  }, [onEdit, actionResult, editedContent]);

  const handleCopy = useCallback((text, id) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }, []);

  const handleApprove = useCallback(() => {
    if (onApprove) onApprove(actionResult);
  }, [onApprove, actionResult]);

  const handleViewApproved = useCallback(() => {
    if (onViewApproved) onViewApproved(actionResult);
  }, [onViewApproved, actionResult]);

  const handleOpenFullOutput = useCallback(() => {
    if (onOpenFullOutput) onOpenFullOutput(actionResult);
  }, [onOpenFullOutput, actionResult]);

  const handleRegenerate = useCallback(() => {
    if (onRegenerate) onRegenerate(actionResult);
  }, [onRegenerate, actionResult]);

  const title = content?.title || content?.subject || actionResult?.preview || 'Generated Content';
  const isApproved = Boolean(actionResult?.isApproved);
  const canOpenFullOutput = type === 'lesson' || type === 'quiz' || type === 'flashcards';
  const hasFullOutputDestination = Boolean(
    actionResult?.approvedContentId || actionResult?.draftContentId || actionResult?.contentId
  );
  const openFullLabel = hasFullOutputDestination
    ? `Open ${config.label.toLowerCase()}`
    : `Open full ${config.label.toLowerCase()}`;

  return (
    <AnimatePresence>
      {isOpen && actionResult && (
        <>
          {/* Backdrop — visible on mobile & tablet (below lg) where panel overlays content */}
          <motion.div
            key="panel-backdrop"
            className="fixed inset-0 bg-teacher-ink/20 backdrop-blur-sm z-[59] block lg:hidden"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
          />

          {/* Panel — full-screen on mobile, 480px slide-over on tablet, inline flex on desktop */}
          <motion.div
            key="content-panel"
            className="fixed inset-0 z-[60] flex flex-col bg-white sm:inset-auto sm:top-0 sm:right-0 sm:h-full sm:w-[480px] sm:border-l sm:border-teacher-ink/10 sm:shadow-2xl sm:shadow-teacher-ink/10 lg:static lg:z-auto lg:w-[45%] lg:min-w-[400px] lg:max-w-[540px] lg:h-auto lg:shadow-none lg:border-l lg:border-teacher-ink/10"
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Header — mobile: prominent back button. Desktop: compact with X */}
            <div className="flex items-center gap-3 px-4 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4 py-3 sm:py-4 border-b border-teacher-ink/8 bg-[#FDF8F3]">
              {/* Mobile back button — large touch target */}
              <button
                onClick={onClose}
                className="sm:hidden flex items-center gap-1.5 -ml-1 px-3 py-2 rounded-xl text-sm font-semibold text-teacher-chalk bg-teacher-chalk/8 hover:bg-teacher-chalk/15 active:scale-95 transition-all"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
                Back to Chat
              </button>

              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${config.bg} text-${config.accent} ${config.border} border`}>
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{config.label}</span>
              </div>
              <h3 className="flex-1 font-display text-sm sm:text-base font-semibold text-teacher-ink truncate">
                {title}
              </h3>
              {/* Desktop/tablet close button */}
              <button
                onClick={onClose}
                className="hidden sm:block p-1.5 rounded-lg text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-ink/5 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 sm:py-5" style={{ WebkitOverflowScrolling: 'touch' }}>
              {type === 'lesson' && (
                <LessonContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                />
              )}
              {type === 'quiz' && (
                <QuizContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                  showAnswers={showAnswers}
                  onToggleAnswers={() => setShowAnswers(v => !v)}
                />
              )}
              {type === 'flashcards' && (
                <FlashcardsContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                />
              )}
              {type === 'sub_plan' && (
                <SubPlanContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                />
              )}
              {type === 'iep' && (
                <IEPContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                />
              )}
              {type === 'parent_email' && (
                <ParentEmailContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                  onCopy={handleCopy}
                  copiedId={copiedId}
                />
              )}
              {type === 'report_comments' && (
                <ReportCommentsContent
                  content={isEditing ? editedContent : content}
                  isEditing={isEditing}
                  onChange={setEditedContent}
                  onCopy={handleCopy}
                  copiedId={copiedId}
                />
              )}
            </div>

            {/* Footer Actions — safe area padding on mobile for bottom notch */}
            <div className="px-4 sm:px-5 py-3 sm:py-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-4 border-t border-teacher-ink/8 bg-[#FDF8F3]">
              {isEditing ? (
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={handleCancelEdit}
                    className="flex-1 py-3 sm:py-2.5 px-4 rounded-xl text-sm font-medium text-teacher-ink bg-white border-2 border-teacher-ink/15 hover:bg-teacher-paper active:scale-[0.98] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 py-3 sm:py-2.5 px-4 rounded-xl text-sm font-medium text-white bg-teacher-chalk hover:bg-teacher-chalkLight active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 sm:gap-3">
                  {/* Primary actions — full width on mobile, flex on tablet+ */}
                  <div className="flex items-center gap-2 sm:contents">
                    {canOpenFullOutput && (
                      <button
                        onClick={handleOpenFullOutput}
                        disabled={isOpeningFullOutput}
                        className="flex-1 sm:min-w-[160px] py-3 sm:py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-teacher-chalk hover:bg-teacher-chalkLight disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm"
                      >
                        {isOpeningFullOutput ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
                        {isOpeningFullOutput ? 'Opening...' : openFullLabel}
                      </button>
                    )}
                    <button
                      onClick={isApproved ? handleViewApproved : handleApprove}
                      className={`flex-1 sm:min-w-[140px] py-3 sm:py-2.5 px-4 rounded-xl text-sm font-semibold active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm ${
                        isApproved
                          ? 'text-teacher-chalk bg-white border-2 border-teacher-chalk/20 hover:bg-teacher-chalk/5'
                          : 'text-white bg-teacher-sage hover:bg-teacher-sage/90'
                      }`}
                    >
                      {isApproved ? <Eye className="w-4 h-4" /> : <ThumbsUp className="w-4 h-4" />}
                      {isApproved ? 'View' : 'Approve'}
                    </button>
                  </div>
                  {/* Secondary actions — row below on mobile */}
                  <div className="flex items-center gap-2 sm:contents">
                    <button
                      onClick={handleStartEdit}
                      className="flex-1 sm:flex-initial py-3 sm:py-2.5 px-4 rounded-xl text-sm font-medium text-teacher-ink bg-white border-2 border-teacher-ink/15 hover:bg-teacher-paper active:scale-[0.98] transition-all flex items-center justify-center sm:justify-start gap-2"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={handleRegenerate}
                      className="flex-1 sm:flex-initial py-3 sm:py-2.5 px-4 rounded-xl text-sm font-medium text-teacher-gold bg-teacher-gold/8 border border-teacher-gold/25 hover:bg-teacher-gold/15 active:scale-[0.98] transition-all flex items-center justify-center sm:justify-start gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Regenerate
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================
// EDITABLE FIELD
// ============================================

function EditableField({ value, onChange, isEditing, className = '', multiline = false, placeholder = '' }) {
  if (!isEditing) {
    return <span className={className}>{value || placeholder}</span>;
  }
  if (multiline) {
    return (
      <textarea
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className={`w-full px-3 py-2 rounded-lg border-2 border-teacher-chalk/30 focus:border-teacher-chalk focus:ring-1 focus:ring-teacher-chalk/20 outline-none bg-white text-sm resize-y min-h-[80px] ${className}`}
        placeholder={placeholder}
      />
    );
  }
  return (
    <input
      type="text"
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      className={`w-full px-3 py-1.5 rounded-lg border-2 border-teacher-chalk/30 focus:border-teacher-chalk focus:ring-1 focus:ring-teacher-chalk/20 outline-none bg-white text-sm ${className}`}
      placeholder={placeholder}
    />
  );
}

// ============================================
// SECTION HEADER
// ============================================

function SectionHeader({ icon: SIcon, label, count, className = '' }) {
  return (
    <div className={`flex items-center gap-2 mb-3 ${className}`}>
      {SIcon && <SIcon className="w-4 h-4 text-teacher-chalk" />}
      <h4 className="font-display text-sm font-semibold text-teacher-ink">{label}</h4>
      {count != null && (
        <span className="text-xs text-teacher-inkLight bg-teacher-ink/5 px-2 py-0.5 rounded-full">{count}</span>
      )}
    </div>
  );
}

// ============================================
// LESSON CONTENT
// ============================================

function LessonContent({ content, isEditing, onChange }) {
  if (!content) return <EmptyState />;

  const updateField = (field, value) => {
    onChange({ ...content, [field]: value });
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Title</label>
        <EditableField
          value={content.title}
          onChange={v => updateField('title', v)}
          isEditing={isEditing}
          className="block mt-1 font-display text-lg font-semibold text-teacher-ink"
        />
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        {content.gradeLevel && <MetaPill icon={GraduationCap} label={content.gradeLevel} />}
        {content.subject && <MetaPill icon={BookOpen} label={content.subject} />}
        {content.duration && <MetaPill icon={Clock} label={content.duration} />}
      </div>

      {/* Objectives */}
      {content.objectives?.length > 0 && (
        <div>
          <SectionHeader icon={Target} label="Learning Objectives" count={content.objectives.length} />
          <ul className="space-y-2">
            {content.objectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-teacher-ink">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-teacher-chalk/10 text-teacher-chalk flex items-center justify-center text-xs font-semibold mt-0.5">
                  {i + 1}
                </span>
                {isEditing ? (
                  <input
                    value={obj}
                    onChange={e => {
                      const updated = [...content.objectives];
                      updated[i] = e.target.value;
                      updateField('objectives', updated);
                    }}
                    className="flex-1 px-2 py-1 rounded border border-teacher-chalk/20 focus:border-teacher-chalk outline-none text-sm"
                  />
                ) : (
                  <span>{obj}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sections */}
      {content.sections?.length > 0 && (
        <div className="space-y-4">
          <SectionHeader icon={FileText} label="Sections" count={content.sections.length} />
          {content.sections.map((section, i) => (
            <CollapsibleSection key={i} title={section.title || section.heading || `Section ${i + 1}`} defaultOpen={i < 2}>
              {isEditing ? (
                <textarea
                  value={section.content || section.body || ''}
                  onChange={e => {
                    const updated = [...content.sections];
                    updated[i] = { ...updated[i], content: e.target.value, body: e.target.value };
                    updateField('sections', updated);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-teacher-ink/15 focus:border-teacher-chalk outline-none text-sm min-h-[100px] resize-y"
                />
              ) : (
                <div className="text-sm text-teacher-ink/80 leading-relaxed">
                  <AgentMarkdown content={section.content || section.body || ''} />
                </div>
              )}
            </CollapsibleSection>
          ))}
        </div>
      )}

      {/* HTML content fallback */}
      {!content.sections?.length && content.htmlContent && (
        <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: content.htmlContent }} />
      )}
    </div>
  );
}

// ============================================
// QUIZ CONTENT
// ============================================

function QuizContent({ content, isEditing, onChange, showAnswers, onToggleAnswers }) {
  if (!content) return <EmptyState />;

  const updateField = (field, value) => {
    onChange({ ...content, [field]: value });
  };

  const questions = content.questions || [];

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Title</label>
        <EditableField
          value={content.title}
          onChange={v => updateField('title', v)}
          isEditing={isEditing}
          className="block mt-1 font-display text-lg font-semibold text-teacher-ink"
        />
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        <MetaPill icon={ClipboardCheck} label={`${questions.length} questions`} />
        {content.totalPoints && <MetaPill icon={Target} label={`${content.totalPoints} pts`} />}
        {content.difficulty && <MetaPill icon={Sparkles} label={content.difficulty} />}
      </div>

      {/* Answer toggle */}
      <button
        onClick={onToggleAnswers}
        className="flex items-center gap-2 text-sm text-teacher-chalk font-medium hover:text-teacher-chalkLight transition-colors"
      >
        {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        {showAnswers ? 'Hide answers' : 'Show answers'}
      </button>

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={i} className="p-4 rounded-xl bg-teacher-ink/[0.02] border border-teacher-ink/8">
            <div className="flex items-start gap-3 mb-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-teacher-gold/15 text-teacher-gold flex items-center justify-center text-sm font-bold">
                {i + 1}
              </span>
              {isEditing ? (
                <textarea
                  value={q.question || q.text || ''}
                  onChange={e => {
                    const updated = [...questions];
                    updated[i] = { ...updated[i], question: e.target.value, text: e.target.value };
                    updateField('questions', updated);
                  }}
                  className="flex-1 px-2 py-1 rounded border border-teacher-ink/15 focus:border-teacher-chalk outline-none text-sm resize-y min-h-[40px]"
                />
              ) : (
                <p className="flex-1 text-sm font-medium text-teacher-ink">{q.question || q.text}</p>
              )}
              {q.points && (
                <span className="text-xs text-teacher-inkLight bg-teacher-ink/5 px-2 py-0.5 rounded-full flex-shrink-0">
                  {q.points} pt{q.points !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {/* Options */}
            {q.options?.length > 0 && (
              <div className="ml-10 space-y-1.5">
                {q.options.map((opt, j) => {
                  const optText = typeof opt === 'string' ? opt : opt.text || opt.label || '';
                  const letter = String.fromCharCode(65 + j);
                  const isCorrect = showAnswers && (
                    q.correctAnswer === j ||
                    q.correctAnswer === letter ||
                    q.correctAnswer === optText ||
                    q.correct === j ||
                    q.answer === letter
                  );
                  return (
                    <div
                      key={j}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                        isCorrect
                          ? 'bg-teacher-sage/15 text-teacher-sage border border-teacher-sage/30 font-medium'
                          : 'bg-white border border-teacher-ink/8 text-teacher-ink/80'
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                        isCorrect ? 'bg-teacher-sage text-white' : 'bg-teacher-ink/5 text-teacher-inkLight'
                      }`}>
                        {letter}
                      </span>
                      <span>{optText}</span>
                      {isCorrect && <Check className="w-3.5 h-3.5 ml-auto text-teacher-sage" />}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Short answer / open-ended */}
            {showAnswers && !q.options?.length && (q.correctAnswer || q.answer) && (
              <div className="ml-10 mt-2 px-3 py-2 rounded-lg bg-teacher-sage/10 border border-teacher-sage/20 text-sm text-teacher-sage">
                <span className="font-medium">Answer:</span> {q.correctAnswer || q.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================
// FLASHCARDS CONTENT
// ============================================

function FlashcardsContent({ content, isEditing, onChange }) {
  if (!content) return <EmptyState />;
  const [flippedCards, setFlippedCards] = useState(new Set());

  const updateField = (field, value) => {
    onChange({ ...content, [field]: value });
  };

  const cards = content.cards || [];

  const toggleFlip = (i) => {
    setFlippedCards(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Title</label>
        <EditableField
          value={content.title}
          onChange={v => updateField('title', v)}
          isEditing={isEditing}
          className="block mt-1 font-display text-lg font-semibold text-teacher-ink"
        />
      </div>

      <MetaPill icon={Layers} label={`${cards.length} cards`} />

      {/* Cards grid */}
      <div className="grid grid-cols-1 gap-3">
        {cards.map((card, i) => {
          const front = card.front || card.term || card.question || '';
          const back = card.back || card.definition || card.answer || '';
          const isFlipped = flippedCards.has(i);

          if (isEditing) {
            return (
              <div key={i} className="p-3 rounded-xl border border-teacher-plum/15 bg-teacher-plum/[0.03] space-y-2">
                <div>
                  <label className="text-xs text-teacher-inkLight">Front</label>
                  <input
                    value={front}
                    onChange={e => {
                      const updated = [...cards];
                      updated[i] = { ...updated[i], front: e.target.value, term: e.target.value };
                      updateField('cards', updated);
                    }}
                    className="w-full px-2 py-1 rounded border border-teacher-ink/15 focus:border-teacher-plum outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-teacher-inkLight">Back</label>
                  <input
                    value={back}
                    onChange={e => {
                      const updated = [...cards];
                      updated[i] = { ...updated[i], back: e.target.value, definition: e.target.value };
                      updateField('cards', updated);
                    }}
                    className="w-full px-2 py-1 rounded border border-teacher-ink/15 focus:border-teacher-plum outline-none text-sm"
                  />
                </div>
              </div>
            );
          }

          return (
            <div
              key={i}
              onClick={() => toggleFlip(i)}
              className="p-4 rounded-xl border border-teacher-plum/15 bg-white hover:bg-teacher-plum/[0.03] cursor-pointer transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-teacher-plum/60 font-medium flex-shrink-0">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium text-teacher-ink ${isFlipped ? 'mb-2' : ''}`}>{front}</p>
                  <AnimatePresence>
                    {isFlipped && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-sm text-teacher-inkLight border-t border-teacher-plum/10 pt-2"
                      >
                        {back}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <ChevronDown className={`w-4 h-4 text-teacher-inkLight/40 transition-transform flex-shrink-0 ${isFlipped ? 'rotate-180' : ''}`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// SUB PLAN CONTENT
// ============================================

function SubPlanContent({ content, isEditing, onChange }) {
  if (!content) return <EmptyState />;

  const updateField = (field, value) => {
    onChange({ ...content, [field]: value });
  };

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Title</label>
        <EditableField
          value={content.title}
          onChange={v => updateField('title', v)}
          isEditing={isEditing}
          className="block mt-1 font-display text-lg font-semibold text-teacher-ink"
        />
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        {content.date && <MetaPill icon={Clock} label={content.date} />}
        {content.subject && <MetaPill icon={BookOpen} label={content.subject} />}
        {content.gradeLevel && <MetaPill icon={GraduationCap} label={content.gradeLevel} />}
        {content.timePeriod && <MetaPill icon={Clock} label={content.timePeriod} />}
      </div>

      {/* Schedule */}
      {content.schedule?.length > 0 && (
        <div>
          <SectionHeader icon={Clock} label="Schedule" />
          <div className="space-y-2">
            {content.schedule.map((period, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-teacher-sage/5 border border-teacher-sage/10">
                <span className="text-xs font-semibold text-teacher-sage whitespace-nowrap">{period.time || period.period}</span>
                <span className="text-sm text-teacher-ink">{period.activity || period.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main content */}
      {(content.content || content.instructions || content.htmlContent) && (
        <div>
          <SectionHeader icon={FileText} label="Instructions" />
          {isEditing ? (
            <EditableField
              value={content.content || content.instructions || ''}
              onChange={v => updateField('content', v)}
              isEditing={true}
              multiline
            />
          ) : (
            <div className="text-sm text-teacher-ink/80 leading-relaxed">
              <AgentMarkdown content={content.content || content.instructions || ''} />
              {content.htmlContent && !content.content && !content.instructions && (
                <div dangerouslySetInnerHTML={{ __html: content.htmlContent }} />
              )}
            </div>
          )}
        </div>
      )}

      {/* Emergency procedures */}
      {content.emergencyProcedures && (
        <div>
          <SectionHeader icon={AlertCircle} label="Emergency Procedures" />
          <div className="p-3 rounded-lg bg-teacher-coral/5 border border-teacher-coral/15 text-sm text-teacher-ink/80">
            {content.emergencyProcedures}
          </div>
        </div>
      )}

      {/* Helpful students */}
      {content.helpfulStudents && (
        <div>
          <SectionHeader icon={Users} label="Helpful Students" />
          <div className="p-3 rounded-lg bg-teacher-chalk/5 border border-teacher-chalk/15 text-sm text-teacher-ink/80">
            {content.helpfulStudents}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// IEP CONTENT
// ============================================

function IEPContent({ content, isEditing, onChange }) {
  if (!content) return <EmptyState />;

  const goals = Array.isArray(content.goals)
    ? content.goals
    : Array.isArray(content.generatedGoals)
      ? content.generatedGoals
      : [];
  const accommodationGroups = Array.isArray(content.accommodations) ? content.accommodations : [];
  const accommodations = accommodationGroups.flatMap((group) =>
    Array.isArray(group?.accommodations)
      ? group.accommodations.map((item) => ({
          category: group.title || group.category || '',
          text: item,
        }))
      : [group]
  );
  const progressMonitoring = content.progressMonitoring;

  return (
    <div className="space-y-5">
      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        {content.disabilityCategory && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-teacher-coral/10 text-teacher-coral border border-teacher-coral/20">
            {content.disabilityCategory.replace(/_/g, ' ')}
          </span>
        )}
        {content.subjectArea && <MetaPill icon={BookOpen} label={content.subjectArea.replace(/_/g, ' ')} />}
        {content.gradeLevel && <MetaPill icon={GraduationCap} label={content.gradeLevel} />}
      </div>

      {/* Goals */}
      {goals.length > 0 && (
        <div>
          <SectionHeader icon={Target} label="Goals" count={goals.length} />
          <div className="space-y-3">
            {goals.map((goal, i) => (
              <div key={i} className="p-4 rounded-xl border border-teacher-coral/12 bg-teacher-coral/[0.02]">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-teacher-coral/15 text-teacher-coral flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="text-xs font-medium text-teacher-coral uppercase">
                    {goal.area || goal.domain || `Goal ${i + 1}`}
                  </span>
                </div>
                <p className="text-sm text-teacher-ink leading-relaxed mb-2">
                  {goal.goal || goal.text || goal.description}
                </p>
                {goal.measurement && (
                  <p className="text-xs text-teacher-inkLight bg-teacher-ink/[0.03] p-2 rounded-lg">
                    <span className="font-medium">Measurement:</span> {goal.measurement}
                  </p>
                )}
                {goal.baseline && (
                  <p className="text-xs text-teacher-inkLight mt-1">
                    <span className="font-medium">Baseline:</span> {goal.baseline}
                  </p>
                )}
                {goal.target && (
                  <p className="text-xs text-teacher-inkLight mt-1">
                    <span className="font-medium">Target:</span> {goal.target}
                  </p>
                )}
                {goal.timeline && (
                  <p className="text-xs text-teacher-inkLight mt-1">
                    <span className="font-medium">Timeline:</span> {goal.timeline}
                  </p>
                )}
                {Array.isArray(goal.shortTermObjectives) && goal.shortTermObjectives.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs font-medium text-teacher-inkLight mb-1">Objectives</p>
                    <ul className="space-y-1">
                      {goal.shortTermObjectives.map((objective, idx) => (
                        <li key={idx} className="text-xs text-teacher-inkLight flex items-start gap-2">
                          <span className="w-1 h-1 rounded-full bg-teacher-coral/50 mt-1.5 flex-shrink-0" />
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Accommodations */}
      {accommodations.length > 0 && (
        <div>
          <SectionHeader icon={Users} label="Accommodations" count={accommodations.length} />
          <ul className="space-y-1.5">
            {accommodations.map((acc, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-teacher-ink/80">
                <span className="w-1.5 h-1.5 rounded-full bg-teacher-coral/40 mt-2 flex-shrink-0" />
                <span>
                  {typeof acc === 'string'
                    ? acc
                    : [acc.category, acc.description || acc.text]
                        .filter(Boolean)
                        .join(': ')}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {progressMonitoring && (
        <div>
          <SectionHeader icon={Clock} label="Progress Monitoring" />
          <div className="p-3 rounded-lg bg-teacher-ink/[0.03] border border-teacher-ink/10 text-sm text-teacher-ink/80 space-y-1">
            {progressMonitoring.frequency && <p><span className="font-medium">Frequency:</span> {progressMonitoring.frequency}</p>}
            {progressMonitoring.method && <p><span className="font-medium">Method:</span> {progressMonitoring.method}</p>}
            {progressMonitoring.decisionRules && <p><span className="font-medium">Decision Rules:</span> {progressMonitoring.decisionRules}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// PARENT EMAIL CONTENT
// ============================================

function ParentEmailContent({ content, isEditing, onChange, onCopy, copiedId }) {
  if (!content) return <EmptyState />;

  const updateField = (field, value) => {
    onChange({ ...content, [field]: value });
  };

  const emailBody = content.body || content.content || content.htmlContent || '';
  const subject = content.title || content.subject || '';

  return (
    <div className="space-y-5">
      {/* Subject */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Subject Line</label>
        <EditableField
          value={subject}
          onChange={v => { updateField('title', v); updateField('subject', v); }}
          isEditing={isEditing}
          className="block mt-1 font-display text-lg font-semibold text-teacher-ink"
        />
      </div>

      {/* Email body */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Email Body</label>
          <button
            onClick={() => onCopy(emailBody, 'email-body')}
            className="flex items-center gap-1.5 text-xs text-teacher-chalk hover:text-teacher-chalkLight transition-colors"
          >
            {copiedId === 'email-body' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedId === 'email-body' ? 'Copied' : 'Copy'}
          </button>
        </div>
        {isEditing ? (
          <EditableField
            value={emailBody}
            onChange={v => { updateField('body', v); updateField('content', v); }}
            isEditing={true}
            multiline
            className="min-h-[200px]"
          />
        ) : (
          <div className="p-4 rounded-xl bg-white border border-teacher-ink/10 text-sm text-teacher-ink/80 leading-relaxed">
            <AgentMarkdown content={emailBody} />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// REPORT COMMENTS CONTENT
// ============================================

function ReportCommentsContent({ content, isEditing, onChange, onCopy, copiedId }) {
  if (!content) return <EmptyState />;

  const comments = content.comments || [];

  return (
    <div className="space-y-5">
      {/* Title */}
      <div>
        <label className="text-xs font-medium text-teacher-inkLight uppercase tracking-wider">Title</label>
        <p className="mt-1 font-display text-lg font-semibold text-teacher-ink">{content.title || 'Report Comments'}</p>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-2">
        {content.performanceLevel && (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            content.performanceLevel === 'exceeding' ? 'bg-teacher-sage/10 text-teacher-sage' :
            content.performanceLevel === 'meeting' ? 'bg-teacher-chalk/10 text-teacher-chalk' :
            content.performanceLevel === 'approaching' ? 'bg-teacher-gold/10 text-teacher-gold' :
            'bg-teacher-coral/10 text-teacher-coral'
          }`}>
            {content.performanceLevel}
          </span>
        )}
        <MetaPill icon={MessageSquare} label={`${comments.length} comments`} />
      </div>

      {/* Comments */}
      <div className="space-y-3">
        {comments.map((comment, i) => {
          const text = typeof comment === 'string' ? comment : comment.text || comment.comment || '';
          return (
            <div key={i} className="p-4 rounded-xl bg-teacher-plum/[0.03] border border-teacher-plum/10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <span className="text-xs text-teacher-plum font-medium">Comment {i + 1}</span>
                  {isEditing ? (
                    <textarea
                      value={text}
                      onChange={e => {
                        const updated = [...comments];
                        updated[i] = typeof comment === 'string' ? e.target.value : { ...comment, text: e.target.value, comment: e.target.value };
                        onChange({ ...content, comments: updated });
                      }}
                      className="w-full mt-1 px-2 py-1 rounded border border-teacher-ink/15 focus:border-teacher-plum outline-none text-sm resize-y min-h-[60px]"
                    />
                  ) : (
                    <p className="mt-1 text-sm text-teacher-ink/80 leading-relaxed">{text}</p>
                  )}
                </div>
                {!isEditing && (
                  <button
                    onClick={() => onCopy(text, `comment-${i}`)}
                    className="flex-shrink-0 p-1.5 rounded-lg text-teacher-inkLight/40 hover:text-teacher-plum hover:bg-teacher-plum/10 transition-colors"
                  >
                    {copiedId === `comment-${i}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// SHARED PRIMITIVES
// ============================================

function MetaPill({ icon: PIcon, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teacher-ink/5 text-teacher-inkLight">
      {PIcon && <PIcon className="w-3 h-3" />}
      {label}
    </span>
  );
}

function CollapsibleSection({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-teacher-ink/8 overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-teacher-ink/[0.02] transition-colors"
      >
        <ChevronRight className={`w-4 h-4 text-teacher-inkLight transition-transform ${open ? 'rotate-90' : ''}`} />
        <span className="text-sm font-medium text-teacher-ink">{title}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <Sparkles className="w-8 h-8 text-teacher-inkLight/30 mb-3" />
      <p className="text-sm text-teacher-inkLight">No content to display</p>
    </div>
  );
}
