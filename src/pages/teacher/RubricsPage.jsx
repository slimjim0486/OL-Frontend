import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import {
  ClipboardList,
  Plus,
  Loader2,
  Check,
  X,
  Trash2,
  Copy,
  BookOpen,
  FileText,
  ChevronDown,
  ChevronUp,
  Edit3,
  Eye,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
  MoreVertical,
  Target,
  Scale,
  Star,
  Award,
  Percent,
} from 'lucide-react';

// Subject display names
const SUBJECT_LABELS = {
  MATH: 'Math',
  SCIENCE: 'Science',
  ENGLISH: 'English',
  ARABIC: 'Arabic',
  ISLAMIC_STUDIES: 'Islamic Studies',
  SOCIAL_STUDIES: 'Social Studies',
  HISTORY: 'History',
  GEOGRAPHY: 'Geography',
  COMPUTER_SCIENCE: 'Computer Science',
  READING: 'Reading',
  FOREIGN_LANGUAGE: 'Foreign Language',
};

// Scoring type display
const SCORING_TYPE_LABELS = {
  POINTS: 'Points',
  PERCENTAGE: 'Percentage',
  LETTER_GRADE: 'Letter Grade',
  PASS_FAIL: 'Pass/Fail',
};

const SCORING_TYPE_ICONS = {
  POINTS: Target,
  PERCENTAGE: Percent,
  LETTER_GRADE: Award,
  PASS_FAIL: CheckCircle2,
};

// ============================================================================
// RUBRIC CARD COMPONENT
// ============================================================================
const RubricCard = ({ rubric, onEdit, onDuplicate, onDelete, onView }) => {
  const [showMenu, setShowMenu] = useState(false);
  const criteria = rubric.criteria || [];
  const ScoringIcon = SCORING_TYPE_ICONS[rubric.scoringType] || Target;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {rubric.name}
            </h3>
            {rubric.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {rubric.description}
              </p>
            )}
          </div>
          <div className="relative ml-2">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
            >
              <MoreVertical className="w-5 h-5" />
            </button>
            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20 min-w-[140px]">
                  <button
                    onClick={() => { onView(rubric); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" /> View
                  </button>
                  <button
                    onClick={() => { onEdit(rubric); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    onClick={() => { onDuplicate(rubric); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" /> Duplicate
                  </button>
                  <hr className="my-1" />
                  <button
                    onClick={() => { onDelete(rubric); setShowMenu(false); }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Meta info */}
      <div className="px-4 py-3 bg-gray-50 flex flex-wrap gap-2">
        {rubric.subject && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            <BookOpen className="w-3 h-3 mr-1" />
            {SUBJECT_LABELS[rubric.subject] || rubric.subject}
          </span>
        )}
        {rubric.gradeLevel && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            Grade {rubric.gradeLevel}
          </span>
        )}
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <ScoringIcon className="w-3 h-3 mr-1" />
          {SCORING_TYPE_LABELS[rubric.scoringType]}
        </span>
      </div>

      {/* Criteria preview */}
      <div className="p-4">
        <div className="text-sm font-medium text-gray-700 mb-2">
          {criteria.length} Criteria
        </div>
        <div className="space-y-1.5">
          {criteria.slice(0, 3).map((criterion, idx) => (
            <div key={idx} className="flex items-center text-sm text-gray-600">
              <div className="w-8 h-8 rounded-lg bg-teacher-gold/10 flex items-center justify-center text-teacher-gold font-medium mr-2">
                {criterion.weight}%
              </div>
              <span className="truncate">{criterion.name}</span>
            </div>
          ))}
          {criteria.length > 3 && (
            <div className="text-sm text-gray-400 italic">
              +{criteria.length - 3} more criteria
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
        <div className="text-xs text-gray-500">
          Max Score: <span className="font-medium">{rubric.maxScore}</span>
          {rubric.usageCount > 0 && (
            <span className="ml-3">Used {rubric.usageCount}x</span>
          )}
        </div>
        <button
          onClick={() => onEdit(rubric)}
          className="text-sm font-medium text-teacher-blue hover:text-teacher-blue/80"
        >
          Edit Rubric
        </button>
      </div>
    </motion.div>
  );
};

// ============================================================================
// TEMPLATE CARD COMPONENT
// ============================================================================
const TemplateCard = ({ template, onSelect }) => {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      onClick={() => onSelect(template)}
      className="w-full p-4 bg-gradient-to-br from-teacher-blue/5 to-teacher-gold/5 rounded-xl border-2 border-dashed border-teacher-blue/20 hover:border-teacher-blue/40 text-left transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-teacher-blue/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-teacher-blue" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900">{template.name}</h4>
          <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">
            {template.description}
          </p>
          <div className="flex items-center gap-2 mt-2">
            {template.subject && (
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                {SUBJECT_LABELS[template.subject]}
              </span>
            )}
            {template.gradeLevel && (
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                {template.gradeLevel}
              </span>
            )}
            <span className="text-xs text-gray-500">
              {template.criteriaCount} criteria
            </span>
          </div>
        </div>
      </div>
    </motion.button>
  );
};

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
export default function RubricsPage() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, quota } = useTeacherAuth();

  // State
  const [rubrics, setRubrics] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [creatingFromTemplate, setCreatingFromTemplate] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Credit limit modal
  const { showCreditModal, closeCreditModal } = useTeacherCreditLimit();

  // Load rubrics
  const loadRubrics = useCallback(async () => {
    try {
      setLoading(true);
      const response = await teacherAPI.listRubrics({
        limit: 100,
        subject: subjectFilter || undefined,
        search: searchQuery || undefined,
      });
      if (response.success) {
        setRubrics(response.data || []);
      }
    } catch (err) {
      console.error('Failed to load rubrics:', err);
      setError('Failed to load rubrics');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, searchQuery]);

  // Load templates
  const loadTemplates = useCallback(async () => {
    try {
      const response = await teacherAPI.getRubricTemplates();
      if (response.success) {
        setTemplates(response.data || []);
      }
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  }, []);

  useEffect(() => {
    loadRubrics();
    loadTemplates();
  }, [loadRubrics, loadTemplates]);

  // Handlers
  const handleCreateNew = () => {
    navigate(buildPath('/teacher/rubrics/new'));
  };

  const handleEdit = (rubric) => {
    navigate(buildPath(`/teacher/rubrics/${rubric.id}`));
  };

  const handleView = (rubric) => {
    navigate(buildPath(`/teacher/rubrics/${rubric.id}?view=true`));
  };

  const handleDuplicate = async (rubric) => {
    try {
      const response = await teacherAPI.duplicateRubric(rubric.id);
      if (response.success) {
        loadRubrics();
      }
    } catch (err) {
      console.error('Failed to duplicate rubric:', err);
      setError('Failed to duplicate rubric');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      setDeleting(true);
      const response = await teacherAPI.deleteRubric(deleteConfirm.id);
      if (response.success) {
        setRubrics(prev => prev.filter(r => r.id !== deleteConfirm.id));
        setDeleteConfirm(null);
      }
    } catch (err) {
      console.error('Failed to delete rubric:', err);
      setError(err.message || 'Failed to delete rubric');
    } finally {
      setDeleting(false);
    }
  };

  const handleSelectTemplate = async (template) => {
    try {
      setCreatingFromTemplate(template.id);
      const response = await teacherAPI.createRubricFromTemplate(template.id);
      if (response.success) {
        navigate(`/teacher/rubrics/${response.data.id}`);
      }
    } catch (err) {
      console.error('Failed to create from template:', err);
      setError('Failed to create rubric from template');
    } finally {
      setCreatingFromTemplate(null);
    }
  };

  // Filter unique subjects for filter dropdown
  const availableSubjects = [...new Set(rubrics.map(r => r.subject).filter(Boolean))];

  return (
    <TeacherLayout>
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <ClipboardList className="w-7 h-7 text-teacher-blue" />
              Grading Rubrics
            </h1>
            <p className="text-gray-600 mt-1">
              Create and manage rubrics for AI-powered essay grading
            </p>
          </div>
          <button
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            New Rubric
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search rubrics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
            />
          </div>
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
          >
            <option value="">All Subjects</option>
            {Object.entries(SUBJECT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Templates Section */}
        <div className="mb-8">
          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className="flex items-center gap-2 text-sm font-medium text-teacher-blue hover:text-teacher-blue/80 mb-3"
          >
            <Sparkles className="w-4 h-4" />
            Start from a Template
            {showTemplates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <AnimatePresence>
            {showTemplates && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
                  {templates.map((template) => (
                    <div key={template.id} className="relative">
                      <TemplateCard
                        template={template}
                        onSelect={handleSelectTemplate}
                      />
                      {creatingFromTemplate === template.id && (
                        <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-xl">
                          <Loader2 className="w-6 h-6 text-teacher-blue animate-spin" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-teacher-blue animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && rubrics.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <ClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No rubrics yet</h3>
            <p className="text-gray-500 mb-4">
              Create your first rubric to start grading essays with AI
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={handleCreateNew}
                className="inline-flex items-center gap-2 px-4 py-2 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90"
              >
                <Plus className="w-5 h-5" />
                Create Rubric
              </button>
              <button
                onClick={() => setShowTemplates(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                <Sparkles className="w-5 h-5" />
                Use Template
              </button>
            </div>
          </div>
        )}

        {/* Rubrics Grid */}
        {!loading && rubrics.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rubrics.map((rubric) => (
              <RubricCard
                key={rubric.id}
                rubric={rubric}
                onEdit={handleEdit}
                onView={handleView}
                onDuplicate={handleDuplicate}
                onDelete={setDeleteConfirm}
              />
            ))}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={() => !deleting && setDeleteConfirm(null)}
            >
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Delete Rubric?
                </h3>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    disabled={deleting}
                    className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 flex items-center gap-2"
                  >
                    {deleting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Credit Limit Modal */}
        <TeacherCreditLimitModal
          isOpen={showCreditModal}
          onClose={closeCreditModal}
          quota={quota}
        />
      </div>
    </TeacherLayout>
  );
}
