import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { teacherAPI } from '../../services/api/teacherAPI';
import {
  X,
  Loader2,
  Search,
  BookOpen,
  HelpCircle,
  Layers,
  Sparkles,
  Check,
  ChevronRight,
  Layout,
} from 'lucide-react';

// Content type config
const CONTENT_TYPE_CONFIG = {
  LESSON: { icon: BookOpen, label: 'Lesson', bg: 'bg-teacher-sage/10', text: 'text-teacher-sage' },
  QUIZ: { icon: HelpCircle, label: 'Quiz', bg: 'bg-teacher-plum/10', text: 'text-teacher-plum' },
  FLASHCARD_DECK: { icon: Layers, label: 'Flashcards', bg: 'bg-teacher-gold/10', text: 'text-teacher-gold' },
};

/**
 * Template selector component for content creation flow
 * Can be used as a modal or inline
 */
const TemplateSelector = ({
  isOpen,
  onClose,
  onSelect,
  contentType = null, // Optional: filter by content type
  showAsModal = true,
}) => {
  const [templates, setTemplates] = useState([]);
  const [starterTemplates, setStarterTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  // Load templates
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoading(true);
        const params = {};
        if (contentType) params.contentType = contentType;
        if (searchQuery) params.search = searchQuery;

        const [templatesRes, startersRes] = await Promise.all([
          teacherAPI.listTemplates(params),
          teacherAPI.getStarterTemplates(),
        ]);

        if (templatesRes.success) {
          setTemplates(templatesRes.data || []);
        }
        if (startersRes.success) {
          // Filter starters by content type if specified
          let starters = startersRes.data || [];
          if (contentType) {
            starters = starters.filter(t => t.contentType === contentType);
          }
          setStarterTemplates(starters);
        }
      } catch (err) {
        console.error('Failed to load templates:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isOpen || !showAsModal) {
      loadTemplates();
    }
  }, [isOpen, showAsModal, contentType, searchQuery]);

  // Filter by search
  const filteredTemplates = templates.filter(t => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return t.name.toLowerCase().includes(query) ||
           (t.description && t.description.toLowerCase().includes(query));
  });

  const filteredStarters = starterTemplates.filter(t => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return t.name.toLowerCase().includes(query) ||
           (t.description && t.description.toLowerCase().includes(query));
  });

  const handleSelect = (template, isStarter = false) => {
    setSelectedTemplate({ ...template, isStarter });
  };

  const handleConfirm = () => {
    if (selectedTemplate) {
      onSelect(selectedTemplate);
      onClose?.();
    }
  };

  const TemplateItem = ({ template, isStarter = false }) => {
    const typeConfig = CONTENT_TYPE_CONFIG[template.contentType] || CONTENT_TYPE_CONFIG.LESSON;
    const Icon = typeConfig.icon;
    const isSelected = selectedTemplate?.name === template.name &&
                       (isStarter ? selectedTemplate?.isStarter : !selectedTemplate?.isStarter);
    const structure = template.structure || {};
    const sections = structure.sections || [];

    return (
      <button
        onClick={() => handleSelect(template, isStarter)}
        className={`
          w-full text-left p-4 rounded-xl border-2 transition-all
          ${isSelected
            ? 'border-teacher-chalk bg-teacher-chalk/5'
            : 'border-teacher-ink/10 hover:border-teacher-ink/30 bg-white'
          }
        `}
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${typeConfig.bg} flex-shrink-0`}>
            <Icon className={`w-4 h-4 ${typeConfig.text}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-teacher-ink truncate">
                {template.name}
              </h4>
              {isStarter && (
                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-teacher-gold/10 text-teacher-gold flex-shrink-0">
                  Starter
                </span>
              )}
              {isSelected && (
                <Check className="w-4 h-4 text-teacher-chalk flex-shrink-0" />
              )}
            </div>
            {template.description && (
              <p className="text-sm text-teacher-inkLight mt-0.5 line-clamp-1">
                {template.description}
              </p>
            )}
            {sections.length > 0 && (
              <p className="text-xs text-teacher-inkLight/70 mt-1">
                {sections.slice(0, 3).map(s => s.title).join(' \u2022 ')}
                {sections.length > 3 && ` +${sections.length - 3} more`}
              </p>
            )}
          </div>
        </div>
      </button>
    );
  };

  const content = (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b border-teacher-ink/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teacher-ink/20 text-sm focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/20 transition-all"
          />
        </div>
      </div>

      {/* Template List */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-teacher-chalk animate-spin" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* User Templates */}
            {filteredTemplates.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-teacher-ink mb-3 flex items-center gap-2">
                  <Layout className="w-4 h-4 text-teacher-chalk" />
                  Your Templates
                </h3>
                <div className="space-y-2">
                  {filteredTemplates.map((template) => (
                    <TemplateItem key={template.id} template={template} />
                  ))}
                </div>
              </div>
            )}

            {/* Starter Templates */}
            {filteredStarters.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-teacher-ink mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teacher-gold" />
                  Starter Templates
                </h3>
                <div className="space-y-2">
                  {filteredStarters.map((template, index) => (
                    <TemplateItem
                      key={`starter-${index}`}
                      template={template}
                      isStarter
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filteredTemplates.length === 0 && filteredStarters.length === 0 && (
              <div className="text-center py-12">
                <div className="w-12 h-12 rounded-xl bg-teacher-paper flex items-center justify-center mx-auto mb-3">
                  <Layout className="w-6 h-6 text-teacher-inkLight" />
                </div>
                <p className="text-sm text-teacher-inkLight">
                  {searchQuery
                    ? 'No templates match your search'
                    : 'No templates available'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-teacher-ink/10 flex items-center justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-xl text-sm font-medium text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleConfirm}
          disabled={!selectedTemplate}
          className="px-4 py-2 rounded-xl text-sm font-medium bg-teacher-chalk text-white hover:bg-teacher-chalkDark transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Use Template
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  // Return inline version
  if (!showAsModal) {
    return (
      <div className="bg-white rounded-2xl border border-teacher-ink/10 overflow-hidden">
        {content}
      </div>
    );
  }

  // Return modal version
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="w-full max-w-lg max-h-[80vh] bg-white rounded-2xl shadow-teacher-xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-teacher-ink/10 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-teacher-ink">
              Choose a Template
            </h2>
            <p className="text-sm text-teacher-inkLight mt-0.5">
              Start with a pre-built structure
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {content}
      </motion.div>
    </motion.div>
  );
};

export default TemplateSelector;
