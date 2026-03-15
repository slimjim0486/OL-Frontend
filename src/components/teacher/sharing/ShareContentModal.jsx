import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  Link as LinkIcon,
} from 'lucide-react';
import { teacherAPI } from '../../../services/api/teacherAPI';

const SHARE_CATEGORIES = [
  { value: 'CURRICULUM_ALIGNED', label: 'Curriculum Aligned', hint: 'Standards and scope aligned' },
  { value: 'PROJECT_BASED', label: 'Project Based', hint: 'Hands-on and inquiry driven' },
  { value: 'DIFFERENTIATED', label: 'Differentiated', hint: 'Multiple access points and supports' },
  { value: 'ASSESSMENT', label: 'Assessment', hint: 'Checks for understanding and evaluation' },
  { value: 'ENRICHMENT', label: 'Enrichment', hint: 'Extensions and challenges' },
  { value: 'INTERVENTION', label: 'Intervention', hint: 'Targeted support and scaffolds' },
  { value: 'SEASONAL', label: 'Seasonal', hint: 'Holidays and timely themes' },
  { value: 'STEM', label: 'STEM', hint: 'Science, technology, engineering, math' },
  { value: 'LITERACY', label: 'Literacy', hint: 'Reading, writing, language' },
  { value: 'OTHER', label: 'Other', hint: 'Does not fit the categories above' },
];

function getDefaultCategory(content) {
  return content?.shareCategory || 'CURRICULUM_ALIGNED';
}

export default function ShareContentModal({ isOpen, onClose, content, onUpdated }) {
  const [category, setCategory] = useState(getDefaultCategory(content));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [publicSlug, setPublicSlug] = useState(content?.slug || null);
  const [linkCopied, setLinkCopied] = useState(false);

  const isPublished = content?.status === 'PUBLISHED';
  const isPublic = !!content?.isPublic;

  useEffect(() => {
    if (!isOpen) return;
    setCategory(getDefaultCategory(content));
    setSubmitting(false);
    setError(null);
    setSuccessMessage(null);
    setPublicSlug(content?.slug || null);
    setLinkCopied(false);
  }, [isOpen, content?.id, content?.shareCategory, content?.isPublic, content?.status, content?.slug]);

  const selectedCategoryMeta = useMemo(
    () => SHARE_CATEGORIES.find((c) => c.value === category),
    [category]
  );

  const handleShare = async () => {
    if (!content?.id) return;
    setSubmitting(true);
    setError(null);

    try {
      let latestContent = content;
      if (!isPublished) {
        const publishResponse = await teacherAPI.updateContentStatus(content.id, 'PUBLISHED');
        if (!publishResponse?.success) {
          throw new Error(publishResponse?.error || 'Failed to publish content.');
        }
        latestContent = publishResponse.data || latestContent;
      }

      const updated = await teacherAPI.shareContent(content.id, category);
      const merged = { ...latestContent, ...(updated || {}) };
      if (updated?.slug) {
        setPublicSlug(updated.slug);
      }
      setSuccessMessage(isPublished ? 'Shared publicly.' : 'Published and shared.');
      onUpdated?.(merged);
    } catch (err) {
      setError(err.message || 'Failed to share content.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnshare = async () => {
    if (!content?.id) return;
    setSubmitting(true);
    setError(null);

    try {
      const updated = await teacherAPI.unshareContent(content.id);
      setSuccessMessage('Unshared successfully.');
      onUpdated?.(updated);
      setTimeout(() => onClose?.(true), 500);
    } catch (err) {
      setError(err.message || 'Failed to unshare content.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/50" onClick={() => onClose?.()} />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative w-full max-w-2xl teacher-card p-0 overflow-hidden border border-teacher-ink/10 shadow-2xl"
          >
            <div className="p-5 sm:p-6 border-b border-teacher-ink/5 flex items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teacher-chalk mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Content Sharing Hub
                </div>
                <h3 className="font-display font-semibold text-lg sm:text-xl text-teacher-ink">
                  {isPublic ? 'Update Sharing' : 'Share Publicly'}
                </h3>
                {content?.title && (
                  <p className="text-sm text-teacher-inkLight mt-1 line-clamp-2">
                    {content.title}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onClose?.()}
                className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
                aria-label="Close sharing modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {!isPublished && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">This will publish your content</p>
                    <p className="text-teacher-inkLight">
                      Publishing will also share it to the collaboration hub.
                    </p>
                  </div>
                </div>
              )}

              {isPublic && content?.sharedAt && (
                <div className="bg-teacher-chalk/5 border border-teacher-chalk/15 text-teacher-ink px-4 py-3 rounded-xl flex items-start gap-3">
                  <Globe className="w-5 h-5 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Currently shared</p>
                    <p className="text-teacher-inkLight">
                      Shared on {new Date(content.sharedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      .
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-teacher-ink mb-2">
                  Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SHARE_CATEGORIES.map((item) => {
                    const isSelected = item.value === category;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setCategory(item.value)}
                        className={`text-left rounded-xl border px-3 py-3 transition-all ${
                          isSelected
                            ? 'border-teacher-chalk bg-teacher-chalk/5 shadow-sm'
                            : 'border-teacher-ink/10 hover:border-teacher-chalk/40 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-teacher-ink">
                              {item.label}
                            </p>
                            <p className="text-xs text-teacher-inkLight mt-0.5">
                              {item.hint}
                            </p>
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-teacher-chalk flex-shrink-0 mt-0.5" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedCategoryMeta?.hint && (
                  <p className="text-xs text-teacher-inkLight mt-2">
                    Selected: {selectedCategoryMeta.label} — {selectedCategoryMeta.hint}.
                  </p>
                )}
              </div>

              {error && (
                <div className="bg-teacher-coral/10 border border-teacher-coral/20 text-teacher-coral px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}
              {successMessage && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
                  {successMessage}
                </div>
              )}

              {/* Public Link (shown when content is shared or just shared) */}
              {(isPublic || publicSlug) && publicSlug && (
                <div className="bg-teacher-paper border border-teacher-ink/10 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teacher-ink mb-2">
                    <LinkIcon className="w-3.5 h-3.5" />
                    Public Link
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={`https://orbitlearn.app/resources/${publicSlug}`}
                      className="flex-1 text-sm bg-white border border-teacher-ink/10 rounded-lg px-3 py-2 text-teacher-inkLight select-all"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(`https://orbitlearn.app/resources/${publicSlug}`);
                          setLinkCopied(true);
                          setTimeout(() => setLinkCopied(false), 2000);
                        } catch { /* ignore */ }
                      }}
                      className="teacher-btn-secondary inline-flex items-center gap-1.5 flex-shrink-0"
                    >
                      {linkCopied ? (
                        <><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Copied!</>
                      ) : (
                        <><Copy className="w-4 h-4" /> Copy</>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-teacher-inkLight mt-2">
                    Anyone with this link can view your content — no account needed.
                  </p>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 border-t border-teacher-ink/5 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
              <div className="text-xs text-teacher-inkLight">
                Public content can be discovered and remixed by other teachers.
              </div>
              <div className="flex gap-2">
                {isPublic && (
                  <button
                    type="button"
                    onClick={handleUnshare}
                    disabled={submitting}
                    className="teacher-btn-secondary"
                  >
                    {submitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Unsharing…
                      </span>
                    ) : (
                      'Unshare'
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={submitting}
                  className="teacher-btn-primary"
                >
                  {submitting ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving…
                    </span>
                  ) : isPublic ? (
                    'Update Sharing'
                  ) : (
                    'Share Publicly'
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
