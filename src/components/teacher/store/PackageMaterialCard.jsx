import { useState } from 'react';
import {
  CheckCircle2, RefreshCw, Edit3, Download,
  Loader2, AlertCircle, ChevronDown, ChevronUp,
} from 'lucide-react';

const STATUS_STYLES = {
  PKG_PENDING: 'bg-gray-50 border-gray-200',
  PKG_GENERATING: 'bg-blue-50 border-blue-200',
  PKG_GENERATED: 'bg-white border-teacher-chalk/20',
  PKG_APPROVED: 'bg-emerald-50/50 border-emerald-200',
  PKG_EDITED: 'bg-amber-50/50 border-amber-200',
  PKG_REGENERATING: 'bg-blue-50 border-blue-200',
  PKG_FAILED: 'bg-red-50 border-red-200',
};

const TYPE_LABELS = {
  WARM_UP: 'Warm-Up',
  LESSON: 'Lesson',
  WORKSHEET: 'Worksheet',
  EXIT_TICKET: 'Exit Ticket',
  QUIZ: 'Quiz',
  FLASHCARDS: 'Flashcards',
  ACTIVITY: 'Activity',
  HOMEWORK: 'Homework',
};

export default function PackageMaterialCard({
  material, packageId, onApprove, onRegenerate, onDownload, isActioning,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const styleClass = STATUS_STYLES[material.status] || STATUS_STYLES.PKG_PENDING;
  const isGenerating = material.status === 'PKG_GENERATING' || material.status === 'PKG_REGENERATING';
  const isActionable = material.status === 'PKG_GENERATED' || material.status === 'PKG_EDITED';
  const isApproved = material.status === 'PKG_APPROVED';
  const isFailed = material.status === 'PKG_FAILED';

  const content = material.editedContent || material.content;

  return (
    <div className={`rounded-xl border-2 ${styleClass} transition-all`}>
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teacher-ink/5 text-teacher-ink-light">
              {TYPE_LABELS[material.materialType] || material.materialType}
            </span>
            {material.subject && (
              <span className="text-xs text-teacher-ink-light">
                {material.subject}
              </span>
            )}
            {isApproved && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
            {isGenerating && <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />}
            {isFailed && <AlertCircle className="w-4 h-4 text-red-500" />}
          </div>
          <h4 className="font-semibold text-sm text-teacher-ink truncate">{material.title}</h4>
          {material.description && (
            <p className="text-xs text-teacher-ink-light mt-0.5 line-clamp-1">{material.description}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isActionable && (
            <>
              <button
                onClick={() => onApprove?.(material.id)}
                disabled={isActioning}
                className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                title="Approve"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onRegenerate?.(material.id)}
                disabled={isActioning}
                className="p-2 rounded-lg text-teacher-ink-light hover:bg-teacher-ink/5 transition-colors"
                title="Regenerate"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </>
          )}
          {(isApproved || isActionable) && (
            <button
              onClick={() => onDownload?.(material.id)}
              className="p-2 rounded-lg text-teacher-ink-light hover:bg-teacher-ink/5 transition-colors"
              title="Download"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          {content && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 rounded-lg text-teacher-ink-light hover:bg-teacher-ink/5 transition-colors"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Expanded Content Preview */}
      {isExpanded && content && (
        <div className="px-4 pb-4 border-t border-teacher-ink/5">
          <pre className="mt-3 text-xs text-teacher-ink-light bg-teacher-ink/3 rounded-lg p-3 overflow-x-auto max-h-60 whitespace-pre-wrap">
            {typeof content === 'string' ? content : JSON.stringify(content, null, 2)}
          </pre>

          {/* Differentiated tabs */}
          {material.differentiatedContent && (
            <div className="mt-2 text-xs text-teacher-ink-light">
              <span className="font-semibold">Differentiated versions available:</span>{' '}
              {Object.keys(material.differentiatedContent).join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
