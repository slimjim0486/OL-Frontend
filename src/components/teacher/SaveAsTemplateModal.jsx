import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import {
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  FileText,
  BookOpen,
  HelpCircle,
  Layers,
  Check,
} from 'lucide-react';

// Content type config
const CONTENT_TYPE_CONFIG = {
  LESSON: { icon: BookOpen, label: 'Lesson', color: 'teacher-sage' },
  QUIZ: { icon: HelpCircle, label: 'Quiz', color: 'teacher-plum' },
  FLASHCARD_DECK: { icon: Layers, label: 'Flashcards', color: 'teacher-gold' },
};

/**
 * Modal for saving existing content as a reusable template
 * Used from ContentEditorPage
 */
const SaveAsTemplateModal = ({
  isOpen,
  onClose,
  contentId,
  contentType,
  contentTitle,
  existingStructure, // Optional: pre-extracted structure
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: contentTitle ? `${contentTitle} Template` : '',
        description: '',
      });
      setError(null);
      setSuccess(false);
    }
  }, [isOpen, contentTitle]);

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError('Please enter a template name');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const response = await teacherAPI.createTemplateFromContent(contentId, {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
      });

      if (response.success) {
        setSuccess(true);
        // Close after a brief delay to show success
        setTimeout(() => {
          onClose(true); // Pass true to indicate success
        }, 1500);
      } else {
        throw new Error(response.error || 'Failed to create template');
      }
    } catch (err) {
      setError(err.message || 'Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const typeConfig = CONTENT_TYPE_CONFIG[contentType] || CONTENT_TYPE_CONFIG.LESSON;
  const TypeIcon = typeConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && !saving && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-teacher-xl overflow-hidden"
      >
        {/* Success State */}
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-teacher-sage/10 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 className="w-8 h-8 text-teacher-sage" />
              </motion.div>
              <h3 className="text-lg font-semibold text-teacher-ink">
                Template Saved!
              </h3>
              <p className="text-sm text-teacher-inkLight mt-1">
                You can now use this template to create new content faster
              </p>
            </motion.div>
          ) : (
            <motion.div key="form">
              {/* Header */}
              <div className="p-6 border-b border-teacher-ink/10">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-${typeConfig.color}/10`}>
                      <TypeIcon className={`w-5 h-5 text-${typeConfig.color}`} />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-teacher-ink">
                        Save as Template
                      </h2>
                      <p className="text-sm text-teacher-inkLight">
                        Create a reusable {typeConfig.label.toLowerCase()} structure
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => onClose()}
                    disabled={saving}
                    className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <p className="text-sm text-red-700">{error}</p>
                  </motion.div>
                )}

                <div>
                  <label className="block text-sm font-medium text-teacher-ink mb-2">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Math Word Problems"
                    disabled={saving}
                    className="w-full px-4 py-3 rounded-xl border border-teacher-ink/20 focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all disabled:opacity-50 disabled:bg-teacher-paper"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-teacher-ink mb-2">
                    Description (optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this template is for..."
                    rows={3}
                    disabled={saving}
                    className="w-full px-4 py-3 rounded-xl border border-teacher-ink/20 focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all resize-none disabled:opacity-50 disabled:bg-teacher-paper"
                  />
                </div>

                {/* Info Box */}
                <div className="p-4 rounded-xl bg-teacher-paper/50 border border-teacher-ink/5">
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-teacher-chalk flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-teacher-inkLight">
                      <p className="font-medium text-teacher-ink mb-1">What gets saved?</p>
                      <ul className="space-y-1">
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-teacher-sage" />
                          Section structure and organization
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-teacher-sage" />
                          Content type and format
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-teacher-sage" />
                          Activity types (if applicable)
                        </li>
                      </ul>
                      <p className="mt-2 text-xs text-teacher-inkLight/70">
                        Actual content is not saved - only the structure that can be reused.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-teacher-ink/10 flex items-center justify-end gap-3">
                <button
                  onClick={() => onClose()}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !formData.name.trim()}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium bg-teacher-chalk text-white hover:bg-teacher-chalkDark transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Save Template
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default SaveAsTemplateModal;
