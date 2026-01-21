import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import {
  FileText,
  Plus,
  Loader2,
  Search,
  Filter,
  BookOpen,
  HelpCircle,
  Layers,
  ChevronDown,
  Trash2,
  Copy,
  Edit3,
  MoreVertical,
  AlertCircle,
  X,
  Sparkles,
  Layout,
  CheckCircle2,
} from 'lucide-react';

// ============================================================================
// CONSTANTS
// ============================================================================

const CONTENT_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'LESSON', label: 'Lessons', icon: BookOpen },
  { value: 'QUIZ', label: 'Quizzes', icon: HelpCircle },
  { value: 'FLASHCARD_DECK', label: 'Flashcards', icon: Layers },
];

const CONTENT_TYPE_COLORS = {
  LESSON: { bg: 'bg-teacher-sage/10', text: 'text-teacher-sage', border: 'border-teacher-sage/20', icon: BookOpen },
  QUIZ: { bg: 'bg-teacher-plum/10', text: 'text-teacher-plum', border: 'border-teacher-plum/20', icon: HelpCircle },
  FLASHCARD_DECK: { bg: 'bg-teacher-gold/10', text: 'text-teacher-gold', border: 'border-teacher-gold/20', icon: Layers },
};

// ============================================================================
// TEMPLATE CARD COMPONENT
// ============================================================================

const TemplateCard = ({ template, onUse, onEdit, onDuplicate, onDelete, isStarter = false }) => {
  const [showMenu, setShowMenu] = useState(false);
  const typeConfig = CONTENT_TYPE_COLORS[template.contentType] || CONTENT_TYPE_COLORS.LESSON;
  const Icon = typeConfig.icon;

  const structure = template.structure || {};
  const sections = structure.sections || [];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`
        relative bg-white rounded-2xl border-2 transition-all duration-200
        hover:shadow-teacher-lg hover:border-teacher-chalk/30
        ${isStarter ? 'border-teacher-gold/30' : 'border-teacher-ink/10'}
      `}
    >
      {/* Header */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className={`p-2.5 rounded-xl ${typeConfig.bg}`}>
            <Icon className={`w-5 h-5 ${typeConfig.text}`} />
          </div>

          {isStarter && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-teacher-gold/10 text-teacher-gold">
              Starter
            </span>
          )}

          {!isStarter && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 rounded-lg text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowMenu(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-teacher-lg border border-teacher-ink/10 z-20 overflow-hidden"
                    >
                      <button
                        onClick={() => { onEdit?.(template); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => { onDuplicate?.(template.id); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                      >
                        <Copy className="w-4 h-4" />
                        Duplicate
                      </button>
                      <button
                        onClick={() => { onDelete?.(template.id); setShowMenu(false); }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <h3 className="mt-3 font-semibold text-teacher-ink line-clamp-1">
          {template.name}
        </h3>

        {template.description && (
          <p className="mt-1 text-sm text-teacher-inkLight line-clamp-2">
            {template.description}
          </p>
        )}
      </div>

      {/* Structure Preview */}
      <div className="px-5 pb-3">
        <div className="p-3 rounded-xl bg-teacher-paper/50 border border-teacher-ink/5">
          <p className="text-xs font-medium text-teacher-inkLight mb-2">Structure:</p>
          <ul className="space-y-1">
            {sections.slice(0, 4).map((section, idx) => (
              <li key={idx} className="flex items-center gap-2 text-xs text-teacher-ink">
                <span className="w-1.5 h-1.5 rounded-full bg-teacher-chalk/50" />
                <span className="truncate">{section.title}</span>
                {section.count && (
                  <span className="text-teacher-inkLight">({section.count})</span>
                )}
              </li>
            ))}
            {sections.length > 4 && (
              <li className="text-xs text-teacher-inkLight pl-3">
                +{sections.length - 4} more sections
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-teacher-ink/5 flex items-center justify-between">
        {!isStarter && template._count?.content !== undefined && (
          <span className="text-xs text-teacher-inkLight">
            Used {template._count.content || template.usageCount || 0} times
          </span>
        )}
        {isStarter && <span />}

        <button
          onClick={() => onUse?.(template)}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-teacher-chalk text-white hover:bg-teacher-chalkDark transition-colors flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          Use Template
        </button>
      </div>
    </motion.div>
  );
};

// ============================================================================
// CREATE TEMPLATE MODAL
// ============================================================================

const CreateTemplateModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contentType: 'LESSON',
    sections: [{ type: '', title: '', prompt: '', count: null }],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleAddSection = () => {
    setFormData(prev => ({
      ...prev,
      sections: [...prev.sections, { type: '', title: '', prompt: '', count: null }],
    }));
  };

  const handleRemoveSection = (index) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  const handleSectionChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setError('Please enter a template name');
      return;
    }
    if (formData.sections.length === 0 || !formData.sections[0].title.trim()) {
      setError('Please add at least one section');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const templateData = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        contentType: formData.contentType,
        structure: {
          sections: formData.sections.filter(s => s.title.trim()).map(s => ({
            type: s.type || s.title.toLowerCase().replace(/\s+/g, '_'),
            title: s.title.trim(),
            prompt: s.prompt.trim() || `Generate content for ${s.title.trim()}`,
            count: s.count ? parseInt(s.count, 10) : undefined,
          })),
        },
      };

      await onSave(templateData);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create template');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-teacher-xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-teacher-ink/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-teacher-ink">Create New Template</h2>
            <p className="text-sm text-teacher-inkLight mt-1">
              Define a reusable structure for your content
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-teacher-ink mb-2">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., 5th Grade Math Word Problems"
                className="w-full px-4 py-3 rounded-xl border border-teacher-ink/20 focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-teacher-ink mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this template is for..."
                rows={2}
                className="w-full px-4 py-3 rounded-xl border border-teacher-ink/20 focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-teacher-ink mb-2">
                Content Type *
              </label>
              <div className="flex gap-3">
                {CONTENT_TYPES.filter(t => t.value).map((type) => {
                  const TypeIcon = type.icon;
                  const isSelected = formData.contentType === type.value;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setFormData(prev => ({ ...prev, contentType: type.value }))}
                      className={`
                        flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all
                        ${isSelected
                          ? 'border-teacher-chalk bg-teacher-chalk/5 text-teacher-chalk'
                          : 'border-teacher-ink/10 hover:border-teacher-ink/30 text-teacher-inkLight'
                        }
                      `}
                    >
                      <TypeIcon className="w-4 h-4" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sections */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-teacher-ink">
                Sections *
              </label>
              <button
                onClick={handleAddSection}
                className="text-sm text-teacher-chalk hover:text-teacher-chalkDark font-medium flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Section
              </button>
            </div>

            <div className="space-y-3">
              {formData.sections.map((section, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl bg-teacher-paper/50 border border-teacher-ink/10"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 space-y-3">
                      <div className="flex gap-3">
                        <input
                          type="text"
                          value={section.title}
                          onChange={(e) => handleSectionChange(index, 'title', e.target.value)}
                          placeholder="Section title"
                          className="flex-1 px-3 py-2 rounded-lg border border-teacher-ink/20 text-sm focus:border-teacher-chalk focus:ring-1 focus:ring-teacher-chalk/20"
                        />
                        <input
                          type="number"
                          value={section.count || ''}
                          onChange={(e) => handleSectionChange(index, 'count', e.target.value)}
                          placeholder="Count"
                          min="1"
                          max="100"
                          className="w-20 px-3 py-2 rounded-lg border border-teacher-ink/20 text-sm focus:border-teacher-chalk focus:ring-1 focus:ring-teacher-chalk/20"
                        />
                      </div>
                      <input
                        type="text"
                        value={section.prompt}
                        onChange={(e) => handleSectionChange(index, 'prompt', e.target.value)}
                        placeholder="AI generation prompt (optional)"
                        className="w-full px-3 py-2 rounded-lg border border-teacher-ink/20 text-sm focus:border-teacher-chalk focus:ring-1 focus:ring-teacher-chalk/20"
                      />
                    </div>
                    {formData.sections.length > 1 && (
                      <button
                        onClick={() => handleRemoveSection(index)}
                        className="p-2 rounded-lg text-teacher-inkLight hover:text-red-500 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-teacher-ink/10 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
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
                Creating...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Create Template
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============================================================================
// DELETE CONFIRMATION MODAL
// ============================================================================

const DeleteConfirmModal = ({ isOpen, templateName, onConfirm, onCancel, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-teacher-xl p-6"
      >
        <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-6 h-6 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-center text-teacher-ink mb-2">
          Delete Template?
        </h3>
        <p className="text-sm text-teacher-inkLight text-center mb-6">
          Are you sure you want to delete &ldquo;{templateName}&rdquo;? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-teacher-ink/20 text-teacher-ink hover:bg-teacher-paper transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================

const TemplatesPage = () => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [templates, setTemplates] = useState([]);
  const [starterTemplates, setStarterTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showStarters, setShowStarters] = useState(true);

  // Load templates
  const loadTemplates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (contentTypeFilter) params.contentType = contentTypeFilter;

      const [templatesRes, startersRes] = await Promise.all([
        teacherAPI.listTemplates(params),
        teacherAPI.getStarterTemplates(),
      ]);

      if (templatesRes.success) {
        setTemplates(templatesRes.data || []);
      }
      if (startersRes.success) {
        setStarterTemplates(startersRes.data || []);
      }
    } catch (err) {
      console.error('Failed to load templates:', err);
      setError(err.message || 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, contentTypeFilter]);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  // Handlers
  const handleCreateTemplate = async (templateData) => {
    const response = await teacherAPI.createTemplate(templateData);
    if (response.success) {
      loadTemplates();
    } else {
      throw new Error(response.error || 'Failed to create template');
    }
  };

  const handleUseTemplate = (template) => {
    // Navigate to content creation with template ID in query params
    if (template.id) {
      // User's saved template
      navigate(buildPath(`/teacher/content/create?templateId=${template.id}`));
    } else {
      // Starter template (no ID, use name)
      navigate(buildPath(`/teacher/content/create?starterTemplate=${encodeURIComponent(template.name)}`));
    }
  };

  const handleDuplicate = async (templateId) => {
    try {
      const response = await teacherAPI.duplicateTemplate(templateId);
      if (response.success) {
        loadTemplates();
      }
    } catch (err) {
      console.error('Failed to duplicate template:', err);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      const response = await teacherAPI.deleteTemplate(deleteTarget.id);
      if (response.success) {
        setDeleteTarget(null);
        loadTemplates();
      }
    } catch (err) {
      console.error('Failed to delete template:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter starter templates
  const filteredStarters = starterTemplates.filter(t => {
    if (contentTypeFilter && t.contentType !== contentTypeFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return t.name.toLowerCase().includes(query) ||
             (t.description && t.description.toLowerCase().includes(query));
    }
    return true;
  });

  return (
    <TeacherLayout>
      <div className="min-h-screen bg-teacher-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-teacher-ink">
                My Templates
              </h1>
              <p className="text-teacher-inkLight mt-1">
                Save time with reusable content structures
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teacher-chalk text-white font-medium hover:bg-teacher-chalkDark transition-colors shadow-teacher"
            >
              <Plus className="w-5 h-5" />
              <span>New Template</span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teacher-inkLight" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-teacher-ink/20 bg-white focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teacher-inkLight" />
              <select
                value={contentTypeFilter}
                onChange={(e) => setContentTypeFilter(e.target.value)}
                className="appearance-none pl-12 pr-10 py-3 rounded-xl border border-teacher-ink/20 bg-white focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all cursor-pointer min-w-[160px]"
              >
                {CONTENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teacher-inkLight pointer-events-none" />
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 mb-6 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={loadTemplates}
                className="ml-auto text-sm font-medium text-red-600 hover:text-red-700"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
            </div>
          )}

          {/* Content */}
          {!loading && (
            <div className="space-y-8">
              {/* User Templates */}
              {templates.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-teacher-ink mb-4 flex items-center gap-2">
                    <Layout className="w-5 h-5 text-teacher-chalk" />
                    Your Templates ({templates.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence mode="popLayout">
                      {templates.map((template) => (
                        <TemplateCard
                          key={template.id}
                          template={template}
                          onUse={handleUseTemplate}
                          onEdit={(t) => {/* TODO: Edit modal */}}
                          onDuplicate={handleDuplicate}
                          onDelete={(id) => setDeleteTarget(templates.find(t => t.id === id))}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              )}

              {/* Starter Templates */}
              {filteredStarters.length > 0 && showStarters && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-teacher-ink flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-teacher-gold" />
                      Starter Templates
                    </h2>
                    {templates.length > 0 && (
                      <button
                        onClick={() => setShowStarters(false)}
                        className="text-sm text-teacher-inkLight hover:text-teacher-ink"
                      >
                        Hide
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredStarters.map((template, index) => (
                      <TemplateCard
                        key={`starter-${index}`}
                        template={template}
                        isStarter
                        onUse={handleUseTemplate}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Empty State */}
              {templates.length === 0 && filteredStarters.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-2xl bg-teacher-paper flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-teacher-inkLight" />
                  </div>
                  <h3 className="text-lg font-semibold text-teacher-ink mb-2">
                    No templates found
                  </h3>
                  <p className="text-teacher-inkLight mb-6">
                    {searchQuery || contentTypeFilter
                      ? 'Try adjusting your search or filters'
                      : 'Create your first template to save time on content creation'}
                  </p>
                  {!searchQuery && !contentTypeFilter && (
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teacher-chalk text-white font-medium hover:bg-teacher-chalkDark transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      Create Your First Template
                    </button>
                  )}
                </div>
              )}

              {/* Show starters button when hidden */}
              {!showStarters && filteredStarters.length > 0 && (
                <button
                  onClick={() => setShowStarters(true)}
                  className="text-sm text-teacher-chalk hover:text-teacher-chalkDark font-medium"
                >
                  Show Starter Templates ({filteredStarters.length})
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateTemplateModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSave={handleCreateTemplate}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirmModal
            isOpen={!!deleteTarget}
            templateName={deleteTarget?.name}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
            isDeleting={isDeleting}
          />
        )}
      </AnimatePresence>
    </TeacherLayout>
  );
};

export default TemplatesPage;
