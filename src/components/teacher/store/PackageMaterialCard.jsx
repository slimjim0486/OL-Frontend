import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2, RefreshCw, Download,
  Loader2, AlertCircle, ChevronDown, Sparkles,
  Sun, BookOpen, FileText, CheckSquare, ClipboardCheck, Layers, Puzzle, Home,
} from 'lucide-react';
import WeeklyPrepMaterialContent from '../agent/WeeklyPrepMaterialContent';

// ─── Type configuration ──────────────────────────────────────────────────────
const TYPE_CONFIG = {
  WARM_UP: { label: 'Warm-Up', icon: Sun, color: '#D4A853' },
  LESSON: { label: 'Lesson', icon: BookOpen, color: '#2D5A4A' },
  WORKSHEET: { label: 'Worksheet', icon: FileText, color: '#3B82F6' },
  EXIT_TICKET: { label: 'Exit Ticket', icon: CheckSquare, color: '#7B5EA7' },
  QUIZ: { label: 'Quiz', icon: ClipboardCheck, color: '#C75B39' },
  FLASHCARDS: { label: 'Flashcards', icon: Layers, color: '#7BAE7F' },
  ACTIVITY: { label: 'Activity', icon: Puzzle, color: '#E07B6B' },
  HOMEWORK: { label: 'Homework', icon: Home, color: '#1E2A3A' },
};

// ─── Status styling ──────────────────────────────────────────────────────────
const STATUS_STYLES = {
  PKG_PENDING: { bg: 'bg-teacher-ink/3', border: 'border-teacher-ink/8' },
  PKG_GENERATING: { bg: 'bg-blue-50/50', border: 'border-blue-200' },
  PKG_GENERATED: { bg: 'bg-white', border: 'border-teacher-chalk/15' },
  PKG_APPROVED: { bg: 'bg-teacher-sage/5', border: 'border-teacher-sage/20' },
  PKG_EDITED: { bg: 'bg-teacher-gold/5', border: 'border-teacher-gold/20' },
  PKG_REGENERATING: { bg: 'bg-blue-50/50', border: 'border-blue-200' },
  PKG_FAILED: { bg: 'bg-red-50/50', border: 'border-red-200' },
};

export default function PackageMaterialCard({
  material, packageId, onApprove, onRegenerate, onDownload, onGenerate, isActioning, activeAction,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const style = STATUS_STYLES[material.status] || STATUS_STYLES.PKG_PENDING;
  const typeConfig = TYPE_CONFIG[material.materialType] || { label: material.materialType, icon: FileText, color: '#2D5A4A' };
  const TypeIcon = typeConfig.icon;

  const isGenerating = material.status === 'PKG_GENERATING' || material.status === 'PKG_REGENERATING';
  const isPending = material.status === 'PKG_PENDING';
  const isFailed = material.status === 'PKG_FAILED';
  const isActionable = material.status === 'PKG_GENERATED' || material.status === 'PKG_EDITED';
  const isApproved = material.status === 'PKG_APPROVED';
  const isDownloading = activeAction === `download_material:${material.id}`;
  const isGeneratingSingle = activeAction === `generate_material:${material.id}`;

  const content = material.editedContent || material.content;
  const hasContent = !!content;
  const previewContent = (
    content
    && typeof content === 'object'
    && !Array.isArray(content)
    && content.content
    && typeof content.content === 'object'
    && !Array.isArray(content.content)
  )
    ? { ...content.content, ...content }
    : content;

  return (
    <div className={`rounded-2xl border-2 ${style.border} ${style.bg} transition-all overflow-hidden`}>
      {/* Header */}
      <div
        className="flex items-center gap-3.5 p-4 sm:p-5 cursor-pointer"
        onClick={() => hasContent && setIsExpanded(!isExpanded)}
      >
        {/* Type icon */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${typeConfig.color}12` }}
        >
          {isGenerating || isGeneratingSingle ? (
            <Loader2 className="w-5 h-5 animate-spin" style={{ color: typeConfig.color }} />
          ) : (
            <TypeIcon className="w-5 h-5" style={{ color: typeConfig.color }} />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <span
              className="px-2 py-0.5 text-sm font-semibold rounded-lg"
              style={{ backgroundColor: `${typeConfig.color}12`, color: typeConfig.color }}
            >
              {typeConfig.label}
            </span>
            {material.subject && (
              <span className="text-sm text-teacher-ink-light">
                {material.subject.replace(/_/g, ' ')}
              </span>
            )}
            {isPending && (
              <span className="px-2 py-0.5 text-xs font-medium rounded-lg bg-teacher-ink/5 text-teacher-ink-light">
                Not yet generated
              </span>
            )}
            {isApproved && <CheckCircle2 className="w-4 h-4 text-teacher-sage" />}
            {isFailed && <AlertCircle className="w-4 h-4 text-red-500" />}
          </div>
          <h4 className="font-semibold text-base text-teacher-ink truncate">{material.title}</h4>
          {material.description && (
            <p className="text-sm text-teacher-ink-light mt-0.5 line-clamp-1">{material.description}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Pending/Failed: Generate + Download buttons */}
          {(isPending || isFailed) && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onGenerate?.(material.id); }}
                disabled={isActioning}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-teacher-chalk bg-teacher-chalk/10 hover:bg-teacher-chalk/20 transition-colors disabled:opacity-50"
                title="Generate content preview"
              >
                {isGeneratingSingle
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Sparkles className="w-4 h-4" />}
                <span className="hidden sm:inline">
                  {isGeneratingSingle ? 'Generating...' : 'Preview'}
                </span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDownload?.(material.id); }}
                disabled={isActioning}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-50"
                style={{ background: isDownloading ? '#3D7A6A' : 'linear-gradient(135deg, #2D5A4A, #3D7A6A)', boxShadow: isDownloading ? 'none' : '0 2px 0 #1E4035' }}
                title="Generate & download PDF"
              >
                {isDownloading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Generating...</span></>
                  : <><Download className="w-4 h-4" /><span>Download</span></>}
              </button>
            </>
          )}

          {/* Generated/Edited: Approve + Regenerate + Download */}
          {isActionable && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onApprove?.(material.id); }}
                disabled={isActioning}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-teacher-sage bg-teacher-sage/10 hover:bg-teacher-sage/20 transition-colors disabled:opacity-50"
                title="Approve"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span className="hidden sm:inline">Approve</span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onRegenerate?.(material.id); }}
                disabled={isActioning}
                className="p-2 rounded-xl text-teacher-ink-light hover:bg-teacher-ink/5 transition-colors disabled:opacity-50"
                title="Regenerate"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </>
          )}
          {(isApproved || isActionable) && (
            <button
              onClick={(e) => { e.stopPropagation(); onDownload?.(material.id); }}
              disabled={isActioning}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-50"
              style={{ background: isDownloading ? '#3D7A6A' : 'linear-gradient(135deg, #2D5A4A, #3D7A6A)', boxShadow: isDownloading ? 'none' : '0 2px 0 #1E4035' }}
              title="Download PDF"
            >
              {isDownloading
                ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Downloading...</span></>
                : <><Download className="w-4 h-4" /><span>Download</span></>}
            </button>
          )}
          {hasContent && (
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="p-2 rounded-xl text-teacher-ink-light"
            >
              <ChevronDown className="w-4 h-4" />
            </motion.div>
          )}
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && hasContent && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-5 pb-4 sm:pb-5 border-t border-teacher-ink/5">
              <div className="mt-4 text-sm text-teacher-ink bg-white rounded-xl border border-teacher-ink/5 p-4 max-h-80 overflow-auto">
                <WeeklyPrepMaterialContent
                  materialType={material.materialType}
                  content={previewContent}
                  compact
                />
              </div>

              {/* Differentiated tabs */}
              {material.differentiatedContent && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-teacher-ink-light">Differentiated:</span>
                  {Object.keys(material.differentiatedContent).map(level => (
                    <span
                      key={level}
                      className="px-2.5 py-1 rounded-lg text-sm font-medium bg-teacher-plum/8 text-teacher-plum"
                    >
                      {level}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
