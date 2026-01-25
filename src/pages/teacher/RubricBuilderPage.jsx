import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { v4 as uuidv4 } from 'uuid';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import {
  ArrowLeft,
  Save,
  Loader2,
  Plus,
  Trash2,
  GripVertical,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle2,
  Target,
  Percent,
  Award,
  BookOpen,
  HelpCircle,
} from 'lucide-react';

// Subject options
const SUBJECTS = [
  { value: '', label: 'Select Subject' },
  { value: 'MATH', label: 'Math' },
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ENGLISH', label: 'English' },
  { value: 'READING', label: 'Reading' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies' },
  { value: 'HISTORY', label: 'History' },
  { value: 'GEOGRAPHY', label: 'Geography' },
  { value: 'COMPUTER_SCIENCE', label: 'Computer Science' },
  { value: 'FOREIGN_LANGUAGE', label: 'Foreign Language' },
];

// Scoring types
const SCORING_TYPES = [
  { value: 'POINTS', label: 'Points', icon: Target, description: 'Award points for each criterion' },
  { value: 'PERCENTAGE', label: 'Percentage', icon: Percent, description: 'Score as a percentage' },
  { value: 'LETTER_GRADE', label: 'Letter Grade', icon: Award, description: 'A, B, C, D, F grades' },
  { value: 'PASS_FAIL', label: 'Pass/Fail', icon: CheckCircle2, description: 'Binary pass or fail' },
];

// Grade level options
const GRADE_LEVELS = [
  { value: '', label: 'Select Grade Level' },
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
  { value: '6', label: '6th Grade' },
  { value: '7', label: '7th Grade' },
  { value: '8', label: '8th Grade' },
  { value: '9-12', label: 'High School' },
  { value: '3-5', label: 'Elementary (3-5)' },
  { value: '6-8', label: 'Middle School (6-8)' },
];

// Default scoring level templates
const DEFAULT_LEVEL_TEMPLATES = {
  4: [
    { score: 4, label: 'Exemplary', description: '' },
    { score: 3, label: 'Proficient', description: '' },
    { score: 2, label: 'Developing', description: '' },
    { score: 1, label: 'Beginning', description: '' },
  ],
  5: [
    { score: 5, label: 'Excellent', description: '' },
    { score: 4, label: 'Good', description: '' },
    { score: 3, label: 'Satisfactory', description: '' },
    { score: 2, label: 'Needs Improvement', description: '' },
    { score: 1, label: 'Unsatisfactory', description: '' },
  ],
  3: [
    { score: 3, label: 'Exceeds', description: '' },
    { score: 2, label: 'Meets', description: '' },
    { score: 1, label: 'Approaching', description: '' },
  ],
};

// ============================================================================
// CRITERION EDITOR COMPONENT
// ============================================================================
const CriterionEditor = ({ criterion, index, onChange, onRemove, isExpanded, onToggleExpand, error }) => {
  const addLevel = () => {
    const maxScore = Math.max(...criterion.levels.map(l => l.score), 0);
    onChange({
      ...criterion,
      levels: [
        ...criterion.levels,
        { score: maxScore + 1, label: '', description: '' }
      ].sort((a, b) => b.score - a.score),
    });
  };

  const updateLevel = (levelIndex, updates) => {
    const newLevels = [...criterion.levels];
    newLevels[levelIndex] = { ...newLevels[levelIndex], ...updates };
    onChange({ ...criterion, levels: newLevels });
  };

  const removeLevel = (levelIndex) => {
    if (criterion.levels.length <= 2) return; // Minimum 2 levels
    const newLevels = criterion.levels.filter((_, i) => i !== levelIndex);
    onChange({ ...criterion, levels: newLevels });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`bg-white rounded-xl border ${error ? 'border-red-300' : 'border-gray-200'} shadow-sm overflow-hidden`}
    >
      {/* Criterion Header */}
      <div
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50"
        onClick={onToggleExpand}
      >
        <div className="text-gray-400">
          <GripVertical className="w-5 h-5" />
        </div>
        <div className="w-12 h-12 rounded-lg bg-teacher-gold/10 flex items-center justify-center">
          <span className="text-teacher-gold font-bold">{criterion.weight}%</span>
        </div>
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={criterion.name}
            onChange={(e) => onChange({ ...criterion, name: e.target.value })}
            onClick={(e) => e.stopPropagation()}
            placeholder="Criterion Name (e.g., Organization)"
            className="w-full text-lg font-medium text-gray-900 bg-transparent border-0 focus:ring-0 p-0"
          />
          <div className="text-sm text-gray-500 mt-0.5">
            {criterion.levels.length} scoring levels
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
        >
          <Trash2 className="w-5 h-5" />
        </button>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 border-t border-gray-100">
              {/* Description & Weight */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={criterion.description}
                    onChange={(e) => onChange({ ...criterion, description: e.target.value })}
                    placeholder="What does this criterion assess?"
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Weight (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={criterion.weight}
                    onChange={(e) => onChange({ ...criterion, weight: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
                  />
                </div>
              </div>

              {/* Scoring Levels */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-gray-700">
                    Scoring Levels
                  </label>
                  <button
                    onClick={addLevel}
                    disabled={criterion.levels.length >= 6}
                    className="text-sm text-teacher-blue hover:text-teacher-blue/80 flex items-center gap-1 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" /> Add Level
                  </button>
                </div>
                <div className="space-y-3">
                  {criterion.levels.sort((a, b) => b.score - a.score).map((level, levelIndex) => (
                    <div
                      key={levelIndex}
                      className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={level.score}
                        onChange={(e) => updateLevel(levelIndex, { score: parseInt(e.target.value) || 0 })}
                        className="w-16 px-2 py-1.5 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue text-lg font-bold"
                      />
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={level.label}
                          onChange={(e) => updateLevel(levelIndex, { label: e.target.value })}
                          placeholder="Level label (e.g., Excellent)"
                          className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue font-medium"
                        />
                        <textarea
                          value={level.description}
                          onChange={(e) => updateLevel(levelIndex, { description: e.target.value })}
                          placeholder="Describe what work at this level looks like..."
                          rows={2}
                          className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue text-sm resize-none"
                        />
                      </div>
                      <button
                        onClick={() => removeLevel(levelIndex)}
                        disabled={criterion.levels.length <= 2}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-100 rounded disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
export default function RubricBuilderPage() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isViewMode = searchParams.get('view') === 'true';
  const isNewRubric = id === 'new';

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subject: '',
    gradeLevel: '',
    scoringType: 'POINTS',
    maxScore: 16,
    passingThreshold: null,
    gradingPrompt: '',
    confidenceThreshold: 0.7,
    criteria: [],
  });

  const [expandedCriteria, setExpandedCriteria] = useState(new Set());
  const [loading, setLoading] = useState(!isNewRubric);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Load existing rubric
  useEffect(() => {
    if (!isNewRubric) {
      loadRubric();
    }
  }, [id, isNewRubric]);

  const loadRubric = async () => {
    try {
      setLoading(true);
      const response = await teacherAPI.getRubric(id);
      if (response.success && response.data) {
        const rubric = response.data;
        setFormData({
          name: rubric.name || '',
          description: rubric.description || '',
          subject: rubric.subject || '',
          gradeLevel: rubric.gradeLevel || '',
          scoringType: rubric.scoringType || 'POINTS',
          maxScore: rubric.maxScore || 16,
          passingThreshold: rubric.passingThreshold,
          gradingPrompt: rubric.gradingPrompt || '',
          confidenceThreshold: rubric.confidenceThreshold || 0.7,
          criteria: rubric.criteria || [],
        });
        // Expand first criterion by default
        if (rubric.criteria?.length > 0) {
          setExpandedCriteria(new Set([rubric.criteria[0].id]));
        }
      }
    } catch (err) {
      console.error('Failed to load rubric:', err);
      setError('Failed to load rubric');
    } finally {
      setLoading(false);
    }
  };

  // Calculate total weight
  const totalWeight = formData.criteria.reduce((sum, c) => sum + (c.weight || 0), 0);

  // Validate form
  const validate = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    }

    if (formData.criteria.length === 0) {
      errors.criteria = 'At least one criterion is required';
    }

    if (Math.abs(totalWeight - 100) > 0.01) {
      errors.totalWeight = `Weights must sum to 100% (currently ${totalWeight}%)`;
    }

    formData.criteria.forEach((c, i) => {
      if (!c.name.trim()) {
        errors[`criterion_${i}_name`] = 'Criterion name is required';
      }
      if (c.levels.length < 2) {
        errors[`criterion_${i}_levels`] = 'At least 2 levels required';
      }
      c.levels.forEach((l, j) => {
        if (!l.label.trim()) {
          errors[`criterion_${i}_level_${j}_label`] = 'Level label required';
        }
        if (!l.description.trim()) {
          errors[`criterion_${i}_level_${j}_desc`] = 'Level description required';
        }
      });
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add criterion
  const addCriterion = () => {
    const remainingWeight = Math.max(0, 100 - totalWeight);
    const newCriterion = {
      id: uuidv4(),
      name: '',
      description: '',
      weight: remainingWeight > 0 ? Math.min(remainingWeight, 25) : 25,
      levels: [...DEFAULT_LEVEL_TEMPLATES[4]],
    };
    setFormData(prev => ({
      ...prev,
      criteria: [...prev.criteria, newCriterion],
    }));
    setExpandedCriteria(prev => new Set([...prev, newCriterion.id]));
  };

  // Remove criterion
  const removeCriterion = (index) => {
    setFormData(prev => ({
      ...prev,
      criteria: prev.criteria.filter((_, i) => i !== index),
    }));
  };

  // Update criterion
  const updateCriterion = (index, updates) => {
    setFormData(prev => ({
      ...prev,
      criteria: prev.criteria.map((c, i) => i === index ? updates : c),
    }));
  };

  // Toggle criterion expansion
  const toggleCriterion = (criterionId) => {
    setExpandedCriteria(prev => {
      const next = new Set(prev);
      if (next.has(criterionId)) {
        next.delete(criterionId);
      } else {
        next.add(criterionId);
      }
      return next;
    });
  };

  // Auto-balance weights
  const autoBalanceWeights = () => {
    const count = formData.criteria.length;
    if (count === 0) return;

    const baseWeight = Math.floor(100 / count);
    const remainder = 100 - (baseWeight * count);

    setFormData(prev => ({
      ...prev,
      criteria: prev.criteria.map((c, i) => ({
        ...c,
        weight: baseWeight + (i < remainder ? 1 : 0),
      })),
    }));
  };

  // Calculate max score from criteria
  const calculateMaxScore = () => {
    if (formData.criteria.length === 0) return;

    const maxScoreFromCriteria = formData.criteria.reduce((total, criterion) => {
      const maxLevelScore = Math.max(...criterion.levels.map(l => l.score));
      return total + maxLevelScore;
    }, 0);

    setFormData(prev => ({ ...prev, maxScore: maxScoreFromCriteria }));
  };

  // Save rubric
  const handleSave = async () => {
    if (!validate()) {
      setError('Please fix the validation errors before saving');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: formData.name,
        description: formData.description || undefined,
        subject: formData.subject || undefined,
        gradeLevel: formData.gradeLevel || undefined,
        scoringType: formData.scoringType,
        maxScore: formData.maxScore,
        passingThreshold: formData.passingThreshold || undefined,
        gradingPrompt: formData.gradingPrompt || undefined,
        confidenceThreshold: formData.confidenceThreshold,
        criteria: formData.criteria,
      };

      let response;
      if (isNewRubric) {
        response = await teacherAPI.createRubric(payload);
      } else {
        response = await teacherAPI.updateRubric(id, payload);
      }

      if (response.success) {
        navigate(buildPath('/teacher/rubrics'));
      }
    } catch (err) {
      console.error('Failed to save rubric:', err);
      setError(err.message || 'Failed to save rubric');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 text-teacher-blue animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(buildPath('/teacher/rubrics'))}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              {isNewRubric ? 'Create Rubric' : isViewMode ? 'View Rubric' : 'Edit Rubric'}
            </h1>
          </div>
          {!isViewMode && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save Rubric
            </button>
          )}
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Basic Info */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rubric Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Narrative Writing Rubric"
                disabled={isViewMode}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue ${
                  validationErrors.name ? 'border-red-300' : 'border-gray-300'
                } disabled:bg-gray-50`}
              />
              {validationErrors.name && (
                <p className="text-sm text-red-600 mt-1">{validationErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe what this rubric assesses..."
                rows={2}
                disabled={isViewMode}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none disabled:bg-gray-50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  disabled={isViewMode}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white disabled:bg-gray-50"
                >
                  {SUBJECTS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Grade Level
                </label>
                <select
                  value={formData.gradeLevel}
                  onChange={(e) => setFormData(prev => ({ ...prev, gradeLevel: e.target.value }))}
                  disabled={isViewMode}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white disabled:bg-gray-50"
                >
                  {GRADE_LEVELS.map(g => (
                    <option key={g.value} value={g.value}>{g.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Score
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={formData.maxScore}
                    onChange={(e) => setFormData(prev => ({ ...prev, maxScore: parseInt(e.target.value) || 1 }))}
                    disabled={isViewMode}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue disabled:bg-gray-50"
                  />
                  {!isViewMode && (
                    <button
                      type="button"
                      onClick={calculateMaxScore}
                      className="px-3 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm text-gray-600"
                      title="Calculate from criteria"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Scoring Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Scoring Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {SCORING_TYPES.map(type => {
                  const Icon = type.icon;
                  const isSelected = formData.scoringType === type.value;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => !isViewMode && setFormData(prev => ({ ...prev, scoringType: type.value }))}
                      disabled={isViewMode}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        isSelected
                          ? 'border-teacher-blue bg-teacher-blue/5'
                          : 'border-gray-200 hover:border-gray-300'
                      } disabled:cursor-default`}
                    >
                      <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-teacher-blue' : 'text-gray-400'}`} />
                      <div className={`font-medium ${isSelected ? 'text-teacher-blue' : 'text-gray-700'}`}>
                        {type.label}
                      </div>
                      <div className="text-xs text-gray-500">{type.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Criteria Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Criteria</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Define the criteria and scoring levels for this rubric
              </p>
            </div>
            {!isViewMode && (
              <div className="flex items-center gap-2">
                <button
                  onClick={autoBalanceWeights}
                  className="text-sm text-gray-600 hover:text-gray-900"
                  disabled={formData.criteria.length === 0}
                >
                  Auto-balance weights
                </button>
                <button
                  onClick={addCriterion}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teacher-blue text-white rounded-lg text-sm font-medium hover:bg-teacher-blue/90"
                >
                  <Plus className="w-4 h-4" /> Add Criterion
                </button>
              </div>
            )}
          </div>

          {/* Weight indicator */}
          <div className={`mb-4 p-3 rounded-lg ${
            Math.abs(totalWeight - 100) < 0.01
              ? 'bg-green-50 border border-green-200'
              : 'bg-yellow-50 border border-yellow-200'
          }`}>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium ${
                Math.abs(totalWeight - 100) < 0.01 ? 'text-green-700' : 'text-yellow-700'
              }`}>
                Total Weight: {totalWeight}%
              </span>
              {Math.abs(totalWeight - 100) < 0.01 ? (
                <CheckCircle2 className="w-5 h-5 text-green-500" />
              ) : (
                <AlertCircle className="w-5 h-5 text-yellow-500" />
              )}
            </div>
            {Math.abs(totalWeight - 100) > 0.01 && (
              <p className="text-xs text-yellow-600 mt-1">
                Weights must sum to 100%
              </p>
            )}
          </div>

          {/* Criteria List */}
          {formData.criteria.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <BookOpen className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 mb-3">No criteria added yet</p>
              {!isViewMode && (
                <button
                  onClick={addCriterion}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-teacher-blue text-white rounded-lg text-sm font-medium hover:bg-teacher-blue/90"
                >
                  <Plus className="w-4 h-4" /> Add First Criterion
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {formData.criteria.map((criterion, index) => (
                  <CriterionEditor
                    key={criterion.id}
                    criterion={criterion}
                    index={index}
                    onChange={(updates) => updateCriterion(index, updates)}
                    onRemove={() => removeCriterion(index)}
                    isExpanded={expandedCriteria.has(criterion.id)}
                    onToggleExpand={() => toggleCriterion(criterion.id)}
                    error={Object.keys(validationErrors).some(k => k.startsWith(`criterion_${index}`))}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Advanced Settings */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-6">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-gray-400" />
              <span className="font-medium text-gray-700">Advanced Settings</span>
            </div>
            {showAdvanced ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>
          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 pt-0 border-t border-gray-100 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Passing Threshold
                      </label>
                      <input
                        type="number"
                        min="0"
                        max={formData.maxScore}
                        value={formData.passingThreshold || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          passingThreshold: e.target.value ? parseFloat(e.target.value) : null
                        }))}
                        placeholder="Optional"
                        disabled={isViewMode}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue disabled:bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Minimum score to pass (leave empty for none)
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confidence Threshold
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="1"
                        step="0.1"
                        value={formData.confidenceThreshold}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          confidenceThreshold: parseFloat(e.target.value) || 0.7
                        }))}
                        disabled={isViewMode}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue disabled:bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Flag for review if AI confidence is below this (0-1)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Custom AI Instructions
                    </label>
                    <textarea
                      value={formData.gradingPrompt}
                      onChange={(e) => setFormData(prev => ({ ...prev, gradingPrompt: e.target.value }))}
                      placeholder="Add any special instructions for the AI grader (e.g., 'Focus on creative expression', 'Be lenient with spelling for ESL students')"
                      rows={3}
                      disabled={isViewMode}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none disabled:bg-gray-50"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom action bar */}
        {!isViewMode && (
          <div className="flex items-center justify-between py-4 border-t border-gray-200">
            <button
              onClick={() => navigate(buildPath('/teacher/rubrics'))}
              className="px-4 py-2 text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save Rubric
            </button>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
