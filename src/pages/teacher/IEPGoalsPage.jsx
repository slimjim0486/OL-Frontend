import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherDefaults, saveTeacherDefaults } from '../../hooks/useTeacherDefaults';
import TrySampleButton from '../../components/teacher/TrySampleButton';
import FirstGenerationCelebration, { recordGeneration } from '../../components/teacher/FirstGenerationCelebration';
import {
  Target,
  Plus,
  Loader2,
  Check,
  X,
  RefreshCw,
  Trash2,
  Copy,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Zap,
  Sparkles,
  Eye,
  CheckCircle2,
  Brain,
  GraduationCap,
  ClipboardCheck,
  Settings,
  Clock,
  BookOpen,
  MessageSquare,
  Accessibility,
} from 'lucide-react';

// Ollie Avatar Component
const OllieAvatar = ({ size = 'md', animate = false }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
  };

  return (
    <div className={`${sizeClasses[size]} rounded-full overflow-hidden flex-shrink-0 border-2 border-teacher-gold/20 bg-teacher-paper`}>
      <img
        src="/assets/images/ollie-avatar.png"
        alt="Ollie"
        className={`w-full h-full object-cover ${animate ? 'animate-pulse' : ''}`}
      />
    </div>
  );
};

// Grade level options
const GRADE_LEVELS = [
  { value: 'Pre-K', label: 'Pre-K' },
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: '1st Grade' },
  { value: '2', label: '2nd Grade' },
  { value: '3', label: '3rd Grade' },
  { value: '4', label: '4th Grade' },
  { value: '5', label: '5th Grade' },
  { value: '6', label: '6th Grade' },
  { value: '7', label: '7th Grade' },
  { value: '8', label: '8th Grade' },
  { value: '9', label: '9th Grade' },
  { value: '10', label: '10th Grade' },
  { value: '11', label: '11th Grade' },
  { value: '12', label: '12th Grade' },
];

// Fallback disability categories (IDEA 13 categories)
const FALLBACK_DISABILITY_CATEGORIES = [
  { value: 'SPECIFIC_LEARNING_DISABILITY', label: 'Specific Learning Disability (SLD)' },
  { value: 'SPEECH_LANGUAGE_IMPAIRMENT', label: 'Speech or Language Impairment' },
  { value: 'OTHER_HEALTH_IMPAIRMENT', label: 'Other Health Impairment (OHI/ADHD)' },
  { value: 'AUTISM_SPECTRUM', label: 'Autism Spectrum Disorder' },
  { value: 'INTELLECTUAL_DISABILITY', label: 'Intellectual Disability' },
  { value: 'EMOTIONAL_DISTURBANCE', label: 'Emotional Disturbance' },
  { value: 'DEVELOPMENTAL_DELAY', label: 'Developmental Delay (ages 3-9)' },
  { value: 'MULTIPLE_DISABILITIES', label: 'Multiple Disabilities' },
  { value: 'HEARING_IMPAIRMENT', label: 'Hearing Impairment (including Deafness)' },
  { value: 'VISUAL_IMPAIRMENT', label: 'Visual Impairment (including Blindness)' },
  { value: 'ORTHOPEDIC_IMPAIRMENT', label: 'Orthopedic Impairment' },
  { value: 'TRAUMATIC_BRAIN_INJURY', label: 'Traumatic Brain Injury' },
  { value: 'DEAF_BLINDNESS', label: 'Deaf-Blindness' },
];

// Fallback IEP subject areas
const FALLBACK_SUBJECT_AREAS = [
  { value: 'READING_FLUENCY', label: 'Reading Fluency' },
  { value: 'READING_COMPREHENSION', label: 'Reading Comprehension' },
  { value: 'WRITTEN_EXPRESSION', label: 'Written Expression' },
  { value: 'MATH_CALCULATION', label: 'Math Calculation' },
  { value: 'MATH_PROBLEM_SOLVING', label: 'Math Problem Solving' },
  { value: 'SPEECH_ARTICULATION', label: 'Speech Articulation' },
  { value: 'EXPRESSIVE_LANGUAGE', label: 'Expressive Language' },
  { value: 'RECEPTIVE_LANGUAGE', label: 'Receptive Language' },
  { value: 'SOCIAL_SKILLS', label: 'Social Skills' },
  { value: 'BEHAVIOR_SELF_REGULATION', label: 'Behavior/Self-Regulation' },
  { value: 'EXECUTIVE_FUNCTIONING', label: 'Executive Functioning' },
  { value: 'FINE_MOTOR', label: 'Fine Motor Skills' },
  { value: 'GROSS_MOTOR', label: 'Gross Motor Skills' },
  { value: 'ADAPTIVE_LIVING_SKILLS', label: 'Adaptive/Daily Living Skills' },
  { value: 'TRANSITION_VOCATIONAL', label: 'Transition/Vocational Skills' },
];

// Accommodation category icons
const ACCOMMODATION_ICONS = {
  presentation: Eye,
  response: MessageSquare,
  setting: Settings,
  timing: Clock,
};

const IEP_DISABILITY_KEYWORDS = [
  ['AUTISM_SPECTRUM', ['autism', 'autistic', 'asd']],
  ['OTHER_HEALTH_IMPAIRMENT', ['adhd', 'attention', 'ohi']],
  ['SPECIFIC_LEARNING_DISABILITY', ['sld', 'specific learning disability', 'dyslexia', 'dysgraphia', 'dyscalculia']],
  ['SPEECH_LANGUAGE_IMPAIRMENT', ['speech', 'language impairment', 'articulation']],
  ['INTELLECTUAL_DISABILITY', ['intellectual disability']],
  ['EMOTIONAL_DISTURBANCE', ['emotional disturbance', 'emotional support']],
  ['DEVELOPMENTAL_DELAY', ['developmental delay']],
  ['MULTIPLE_DISABILITIES', ['multiple disabilities']],
  ['HEARING_IMPAIRMENT', ['hearing impairment', 'deaf']],
  ['VISUAL_IMPAIRMENT', ['visual impairment', 'blind']],
  ['ORTHOPEDIC_IMPAIRMENT', ['orthopedic']],
  ['TRAUMATIC_BRAIN_INJURY', ['traumatic brain injury', 'tbi']],
  ['DEAF_BLINDNESS', ['deaf blind', 'deaf-blind']],
];

const IEP_SUBJECT_KEYWORDS = [
  ['READING_COMPREHENSION', ['reading comprehension', 'comprehension', 'main idea', 'inference']],
  ['READING_FLUENCY', ['reading fluency', 'fluency']],
  ['WRITTEN_EXPRESSION', ['written expression', 'writing', 'written']],
  ['MATH_CALCULATION', ['math calculation', 'calculation', 'compute', 'computation']],
  ['MATH_PROBLEM_SOLVING', ['math problem solving', 'problem solving', 'word problem']],
  ['SPEECH_ARTICULATION', ['speech articulation', 'articulation']],
  ['EXPRESSIVE_LANGUAGE', ['expressive language', 'expressive']],
  ['RECEPTIVE_LANGUAGE', ['receptive language', 'receptive']],
  ['SOCIAL_SKILLS', ['social skills', 'social interaction']],
  ['BEHAVIOR_SELF_REGULATION', ['self regulation', 'self-regulation', 'behavior']],
  ['EXECUTIVE_FUNCTIONING', ['executive functioning', 'organization', 'attention', 'focus']],
  ['FINE_MOTOR', ['fine motor']],
  ['GROSS_MOTOR', ['gross motor']],
  ['ADAPTIVE_LIVING_SKILLS', ['adaptive', 'daily living']],
  ['TRANSITION_VOCATIONAL', ['transition', 'vocational']],
];

function normalizeIepText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function inferEnumFromKeywords(text, keywordMap, allowedValues = null) {
  const normalized = normalizeIepText(text);
  if (!normalized) return '';
  for (const [value, keywords] of keywordMap) {
    if (Array.isArray(allowedValues) && !allowedValues.includes(value)) continue;
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return value;
    }
  }
  return '';
}

function inferGradeLevel(text) {
  const normalized = normalizeIepText(text);
  if (!normalized) return '';
  const gradeMatch = normalized.match(/\b(?:grade|gr)\s*(pre-k|k|kindergarten|\d{1,2})\b/);
  if (!gradeMatch) return '';
  const rawGrade = gradeMatch[1];
  if (rawGrade === 'kindergarten') return 'K';
  if (rawGrade === 'pre-k') return 'Pre-K';
  return rawGrade.toUpperCase();
}

function truncateIepText(value, maxLength = 1500) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

function buildIepAgentPrefill(agentState, disabilityCategories, subjectAreas) {
  const prefillPayload =
    agentState?.iepPrefill && typeof agentState.iepPrefill === 'object'
      ? agentState.iepPrefill
      : {};
  const prefillData =
    prefillPayload?.prefillData && typeof prefillPayload.prefillData === 'object'
      ? prefillPayload.prefillData
      : {};
  const prefillPrompt = String(prefillPayload?.prefillPrompt || '');
  const inferenceText = `${String(prefillData.presentLevels || '')}\n${prefillPrompt}`.trim();
  const allowedDisabilityValues = (Array.isArray(disabilityCategories) ? disabilityCategories : [])
    .map((item) => item?.value)
    .filter(Boolean);
  const allowedSubjectValues = (Array.isArray(subjectAreas) ? subjectAreas : [])
    .map((item) => item?.value)
    .filter(Boolean);

  return {
    gradeLevel: String(prefillData.gradeLevel || inferGradeLevel(inferenceText) || ''),
    disabilityCategory:
      String(
        prefillData.disabilityCategory ||
        inferEnumFromKeywords(inferenceText, IEP_DISABILITY_KEYWORDS, allowedDisabilityValues)
      ),
    subjectArea:
      String(
        prefillData.subjectArea ||
        inferEnumFromKeywords(inferenceText, IEP_SUBJECT_KEYWORDS, allowedSubjectValues)
      ),
    presentLevels: truncateIepText(prefillData.presentLevels || prefillPrompt),
    studentName: String(prefillData.studentName || ''),
    additionalContext: truncateIepText(prefillData.additionalContext || prefillPrompt, 2000),
  };
}

// ============================================================================
// CREATE IEP GOALS MODAL - Redesigned Compact Wizard
// ============================================================================
const CreateIEPGoalsModal = ({
  formData,
  setFormData,
  generating,
  generatedData,
  selectedGoals,
  selectedAccommodations,
  actionLoading,
  loadingReferenceData,
  disabilityCategories,
  subjectAreas,
  quota,
  isDownloadPricing,
  isTrialActive,
  onClose,
  onGenerateGoals,
  onRegenerate,
  onToggleGoalSelection,
  onToggleAccommodationSelection,
  onSaveSelections,
  onCopyGoal,
  GRADE_LEVELS,
  ACCOMMODATION_ICONS,
}) => {
  // Wizard step state (0 = Profile, 1 = Details, 2 = Results)
  const [currentStep, setCurrentStep] = useState(0);
  const [expandedSection, setExpandedSection] = useState(null);

  // Reset to results step when data is generated
  React.useEffect(() => {
    if (generatedData) {
      setCurrentStep(2);
    }
  }, [generatedData]);

  const steps = [
    { id: 0, label: 'Profile', icon: GraduationCap },
    { id: 1, label: 'Details', icon: Brain },
    { id: 2, label: 'Goals', icon: Target },
  ];

  const canProceedToStep1 = formData.gradeLevel && formData.disabilityCategory && formData.subjectArea;
  const canGenerate = canProceedToStep1 && formData.presentLevels.trim().length > 0;

  const handleNextStep = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl flex flex-col"
        style={{ maxHeight: 'min(90vh, 720px)' }}
      >
        {/* ===== FIXED HEADER ===== */}
        <div className="flex-shrink-0 bg-gradient-to-r from-teacher-plum via-teacher-gold to-teacher-plum p-4 sm:p-5 rounded-t-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white text-lg">
                  {generatedData ? 'Review IEP Goals' : 'Generate IEP Goals'}
                </h2>
                <p className="text-white/70 text-sm hidden sm:block">
                  {generatedData ? 'Select goals and accommodations to save' : 'Create SMART goals for your student'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-between bg-white/10 backdrop-blur-sm rounded-xl p-1">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              const isDisabled = (step.id === 1 && !canProceedToStep1) || (step.id === 2 && !generatedData);

              return (
                <button
                  key={step.id}
                  onClick={() => {
                    if (!isDisabled && step.id <= currentStep) {
                      setCurrentStep(step.id);
                    }
                  }}
                  disabled={isDisabled || step.id > currentStep}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'bg-white text-teacher-plum shadow-sm'
                      : isCompleted
                      ? 'text-white/90 hover:bg-white/10'
                      : 'text-white/50'
                  } ${isDisabled ? 'cursor-not-allowed' : ''}`}
                >
                  <StepIcon className="w-4 h-4" />
                  <span className="hidden sm:inline">{step.label}</span>
                  <span className="sm:hidden">{index + 1}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== SCROLLABLE CONTENT ===== */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <AnimatePresence mode="wait">
            {/* STEP 0: Student Profile */}
            {currentStep === 0 && !generatedData && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                {/* Grade Level */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Grade Level <span className="text-teacher-coral">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GRADE_LEVELS.slice(0, 7).map((grade) => (
                      <button
                        key={grade.value}
                        onClick={() => setFormData(prev => ({ ...prev, gradeLevel: grade.value }))}
                        className={`px-3 py-2 rounded-xl border-2 transition-all text-sm font-medium ${
                          formData.gradeLevel === grade.value
                            ? 'border-teacher-plum bg-teacher-plum/10 text-teacher-ink'
                            : 'border-teacher-ink/10 text-teacher-inkLight hover:border-teacher-ink/20'
                        }`}
                      >
                        {grade.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {GRADE_LEVELS.slice(7).map((grade) => (
                      <button
                        key={grade.value}
                        onClick={() => setFormData(prev => ({ ...prev, gradeLevel: grade.value }))}
                        className={`px-3 py-2 rounded-xl border-2 transition-all text-sm font-medium ${
                          formData.gradeLevel === grade.value
                            ? 'border-teacher-plum bg-teacher-plum/10 text-teacher-ink'
                            : 'border-teacher-ink/10 text-teacher-inkLight hover:border-teacher-ink/20'
                        }`}
                      >
                        {grade.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Disability Category */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Disability Category <span className="text-teacher-coral">*</span>
                  </label>
                  <select
                    value={formData.disabilityCategory}
                    onChange={(e) => setFormData(prev => ({ ...prev, disabilityCategory: e.target.value }))}
                    disabled={loadingReferenceData}
                    className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-plum focus:ring-0 transition-all text-teacher-ink bg-white disabled:opacity-50"
                  >
                    <option value="">Select category</option>
                    {disabilityCategories.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Subject Area */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Subject Area <span className="text-teacher-coral">*</span>
                  </label>
                  <select
                    value={formData.subjectArea}
                    onChange={(e) => setFormData(prev => ({ ...prev, subjectArea: e.target.value }))}
                    disabled={loadingReferenceData}
                    className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-plum focus:ring-0 transition-all text-teacher-ink bg-white disabled:opacity-50"
                  >
                    <option value="">Select area</option>
                    {subjectAreas.map(a => (
                      <option key={a.value} value={a.value}>{a.label}</option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}

            {/* STEP 1: Student Details */}
            {currentStep === 1 && !generatedData && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                {/* Student Name */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Student Name <span className="text-teacher-inkLight font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.studentName}
                    onChange={(e) => setFormData(prev => ({ ...prev, studentName: e.target.value }))}
                    placeholder="For your reference only"
                    className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-plum focus:ring-0 transition-all text-teacher-ink placeholder:text-teacher-inkLight/50 bg-teacher-paper/50"
                  />
                </div>

                {/* Present Levels */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Present Levels of Performance <span className="text-teacher-coral">*</span>
                  </label>
                  <textarea
                    value={formData.presentLevels}
                    onChange={(e) => setFormData(prev => ({ ...prev, presentLevels: e.target.value }))}
                    placeholder="Describe the student's current abilities, strengths, and areas of need. Include specific performance data when available..."
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-plum focus:ring-0 transition-all text-teacher-ink placeholder:text-teacher-inkLight/50 resize-none bg-teacher-paper/50"
                  />
                  <p className="text-xs text-teacher-inkLight mt-1.5">
                    More detail = more specific and useful goals
                  </p>
                </div>

                {/* Additional Context - Collapsible */}
                <div className="border border-teacher-ink/10 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'context' ? null : 'context')}
                    className="w-full flex items-center justify-between p-3 hover:bg-teacher-paper/50 transition-colors"
                  >
                    <span className="text-sm font-medium text-teacher-ink flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-teacher-gold" />
                      Additional Context
                      <span className="text-teacher-inkLight font-normal">(optional)</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-teacher-inkLight transition-transform ${expandedSection === 'context' ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {expandedSection === 'context' && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 pt-0">
                          <textarea
                            value={formData.additionalContext}
                            onChange={(e) => setFormData(prev => ({ ...prev, additionalContext: e.target.value }))}
                            placeholder="Classroom environment, specific goal areas to focus on..."
                            rows={2}
                            className="w-full px-3 py-2.5 rounded-lg border border-teacher-ink/10 focus:border-teacher-plum focus:ring-0 transition-all text-sm text-teacher-ink placeholder:text-teacher-inkLight/50 resize-none bg-teacher-paper/30"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Info */}
                <div className="flex items-center gap-3 p-3 bg-teacher-plum/10 rounded-xl">
                  {isDownloadPricing ? (
                    <>
                      <Sparkles className="w-5 h-5 text-teacher-plum flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-teacher-ink">Free to generate</p>
                        <p className="text-xs text-teacher-inkLight">No credits required.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 text-teacher-plum flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-teacher-ink">~50 credits to generate</p>
                        <p className="text-xs text-teacher-inkLight">
                          {isTrialActive
                            ? 'Unlimited credits available'
                            : `${quota?.credits?.remaining ?? Math.max(0, (quota?.credits?.total || 0) - (quota?.credits?.used || 0))} credits available`}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEP 2: Generated Results */}
            {(currentStep === 2 || generatedData) && generatedData && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                {/* Regenerate Header */}
                <div className="flex items-center justify-between">
                  <p className="text-sm text-teacher-inkLight">
                    {generatedData.studentIdentifier ? `Goals for ${generatedData.studentIdentifier}` : 'Generated IEP Goals'}
                  </p>
                  <button
                    onClick={onRegenerate}
                    disabled={generating}
                    className="text-sm text-teacher-plum hover:text-teacher-plumLight flex items-center gap-1.5 transition-colors disabled:opacity-50 px-2 py-1 rounded-lg hover:bg-teacher-plum/10"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                    Regenerate
                  </button>
                </div>

                {/* Goals Section */}
                <div>
                  <h3 className="text-base font-semibold text-teacher-ink mb-3 flex items-center gap-2">
                    <Target className="w-4 h-4 text-teacher-plum" />
                    SMART Goals ({Array.isArray(generatedData.generatedGoals) ? generatedData.generatedGoals.length : 0})
                  </h3>
                  {(!generatedData.generatedGoals || generatedData.generatedGoals.length === 0) ? (
                    <div className="p-4 bg-teacher-coral/10 text-teacher-coral rounded-xl text-sm">
                      No goals were generated. Please try regenerating.
                    </div>
                  ) : (
                    <div className="space-y-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {generatedData.generatedGoals.map((goal) => (
                        <div
                          key={goal.id}
                          onClick={() => onToggleGoalSelection(goal)}
                          className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                            selectedGoals.find(g => g.id === goal.id)
                              ? 'border-teacher-plum bg-teacher-plum/5'
                              : 'border-teacher-ink/10 hover:border-teacher-ink/20'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                              selectedGoals.find(g => g.id === goal.id)
                                ? 'bg-teacher-plum border-teacher-plum text-white'
                                : 'border-teacher-ink/20'
                            }`}>
                              {selectedGoals.find(g => g.id === goal.id) && <Check className="w-3 h-3" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-teacher-ink font-medium line-clamp-2">
                                {goal.goalStatement}
                              </p>
                              <div className="flex gap-2 mt-2 text-xs">
                                <span className="px-2 py-0.5 bg-teacher-paper rounded text-teacher-inkLight">
                                  {goal.baseline}
                                </span>
                                <span className="px-2 py-0.5 bg-teacher-sage/20 rounded text-teacher-sage">
                                  {goal.target}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); onCopyGoal(goal.goalStatement); }}
                              className="p-1.5 text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-lg transition-colors"
                              title="Copy goal"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Accommodations Section */}
                {generatedData.accommodations && generatedData.accommodations.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-teacher-ink mb-3 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-teacher-gold" />
                      Suggested Accommodations
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                      {generatedData.accommodations.map((catObj, catIdx) => {
                        const IconComponent = ACCOMMODATION_ICONS[catObj.category] || Settings;
                        return (
                          <div key={catObj.category || catIdx} className="p-3 bg-teacher-paper/50 rounded-xl">
                            <h4 className="font-medium text-teacher-ink mb-2 flex items-center gap-2 text-sm capitalize">
                              <IconComponent className="w-4 h-4 text-teacher-gold" />
                              {catObj.title || catObj.category}
                            </h4>
                            <div className="space-y-1.5">
                              {(catObj.accommodations || []).slice(0, 3).map((item, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => onToggleAccommodationSelection({ category: catObj.category, ...item })}
                                  className={`w-full text-left p-2 rounded-lg text-xs transition-all ${
                                    selectedAccommodations.find(a => a.category === catObj.category && a.accommodation === item.accommodation)
                                      ? 'bg-teacher-gold/20 text-teacher-ink'
                                      : 'bg-white text-teacher-inkLight hover:bg-teacher-ink/5'
                                  }`}
                                >
                                  {item.accommodation}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Selection Count */}
                <div className="flex items-center gap-3 p-3 bg-teacher-sage/10 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-teacher-sage flex-shrink-0" />
                  <p className="text-sm text-teacher-ink">
                    <span className="font-medium">{selectedGoals.length}</span> goals and{' '}
                    <span className="font-medium">{selectedAccommodations.length}</span> accommodations selected
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ===== FIXED FOOTER ===== */}
        <div className="flex-shrink-0 border-t border-teacher-ink/10 p-4 bg-teacher-cream/50 rounded-b-2xl">
          <div className="flex items-center justify-between gap-3">
            {!generatedData ? (
              <>
                {currentStep === 0 ? (
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 text-teacher-inkLight hover:text-teacher-ink transition-colors text-sm font-medium"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    onClick={handlePrevStep}
                    className="px-5 py-2.5 text-teacher-inkLight hover:text-teacher-ink transition-colors text-sm font-medium flex items-center gap-1"
                  >
                    <ChevronDown className="w-4 h-4 rotate-90" />
                    Back
                  </button>
                )}

                {currentStep < 1 ? (
                  <button
                    onClick={handleNextStep}
                    disabled={!canProceedToStep1}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-teacher-plum to-teacher-gold text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    Continue
                    <ChevronDown className="w-4 h-4 -rotate-90" />
                  </button>
                ) : (
                  <button
                    onClick={onGenerateGoals}
                    disabled={generating || !canGenerate}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-teacher-plum to-teacher-gold text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate Goals
                      </>
                    )}
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 text-teacher-inkLight hover:text-teacher-ink transition-colors text-sm font-medium"
                >
                  Close
                </button>
                <button
                  onClick={onSaveSelections}
                  disabled={actionLoading.save || (selectedGoals.length === 0 && selectedAccommodations.length === 0)}
                  className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-teacher-sage to-teacher-gold text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {actionLoading.save ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Save Selections
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const IEPGoalsPage = () => {
  const { teacher, quota, refreshQuota } = useTeacherAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { buildPath } = useLocalizedPath();
  const agentPrefillAppliedRef = useRef(false);

  // Credit limit modal hook
  const {
    showLimitModal,
    setShowLimitModal,
    modalProps,
    showModal,
    checkCredits,
    percentUsed,
    creditsRemaining,
    isTrialActive,
    isUnlimited,
    OPERATION_CREDITS,
  } = useTeacherCreditLimit();
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';
  const teacherDefaults = useTeacherDefaults();

  // Reference data
  const [disabilityCategories, setDisabilityCategories] = useState([]);
  const [subjectAreas, setSubjectAreas] = useState([]);
  const [loadingReferenceData, setLoadingReferenceData] = useState(true);

  // List state
  const [iepSessions, setIEPSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    gradeLevel: '',
    disabilityCategory: '',
    subjectArea: '',
    presentLevels: '',
    studentName: '',
    additionalContext: '',
  });

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);

  // Selection state (for saving selected goals)
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [selectedAccommodations, setSelectedAccommodations] = useState([]);

  // Action states
  const [actionLoading, setActionLoading] = useState({});
  const [expandedSession, setExpandedSession] = useState(null);

  // Load reference data and sessions on mount
  useEffect(() => {
    loadReferenceData();
    loadIEPSessions();
  }, []);

  useEffect(() => {
    const state = location.state;
    if (!state?.fromAgentChat || agentPrefillAppliedRef.current || loadingReferenceData) {
      return;
    }

    const nextFormData = buildIepAgentPrefill(state, disabilityCategories, subjectAreas);
    setFormData((prev) => ({ ...prev, ...nextFormData }));
    setGeneratedData(null);
    setSelectedGoals([]);
    setSelectedAccommodations([]);
    setShowCreateModal(Boolean(state.openCreateModal));
    agentPrefillAppliedRef.current = true;
    navigate(location.pathname, { replace: true, state: {} });
  }, [
    location.state,
    location.pathname,
    loadingReferenceData,
    disabilityCategories,
    subjectAreas,
    navigate,
  ]);

  // Apply smart defaults (grade level from profile or last usage)
  useEffect(() => {
    if (!teacherDefaults.loaded) return;
    setFormData((prev) => ({
      ...prev,
      gradeLevel: prev.gradeLevel || teacherDefaults.gradeLevel,
    }));
  }, [teacherDefaults.loaded, teacherDefaults.gradeLevel]);

  const loadReferenceData = async () => {
    try {
      setLoadingReferenceData(true);
      const [categoriesResult, areasResult] = await Promise.all([
        teacherAPI.getDisabilityCategories(),
        teacherAPI.getIEPSubjectAreas(),
      ]);

      // Handle both { success, data: { categories } } and { categories } response formats
      const categories = categoriesResult.data?.categories || categoriesResult.categories || [];
      const areas = areasResult.data?.subjectAreas || areasResult.subjectAreas || [];

      setDisabilityCategories(categories);
      setSubjectAreas(areas);
    } catch (err) {
      console.error('Failed to load reference data:', err);
      // Set fallback data if API fails
      setDisabilityCategories(FALLBACK_DISABILITY_CATEGORIES);
      setSubjectAreas(FALLBACK_SUBJECT_AREAS);
    } finally {
      setLoadingReferenceData(false);
    }
  };

  const loadIEPSessions = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await teacherAPI.listIEPSessions({ limit: 50 });
      if (result.success) {
        setIEPSessions(result.data?.sessions || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load IEP sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setFormData({
      gradeLevel: '',
      disabilityCategory: '',
      subjectArea: '',
      presentLevels: '',
      studentName: '',
      additionalContext: '',
    });
    setGeneratedData(null);
    setSelectedGoals([]);
    setSelectedAccommodations([]);
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setGeneratedData(null);
  };

  // Estimate credits for IEP goals generation
  const estimateIEPCredits = () => {
    return OPERATION_CREDITS.IEP_GOALS || 5;
  };

  const handleGenerateGoals = async () => {
    if (!formData.gradeLevel || !formData.disabilityCategory || !formData.subjectArea || !formData.presentLevels) {
      setError('Please fill in all required fields');
      return;
    }

    const estimatedCreditsNeeded = estimateIEPCredits();
    const canProceed = checkCredits('IEP_GOALS', estimatedCreditsNeeded, { showWarningAt90: true });

    if (!canProceed) {
      setError('Unable to generate IEP goals right now.');
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      const result = await teacherAPI.createIEPSession({
        gradeLevel: formData.gradeLevel,
        disabilityCategory: formData.disabilityCategory,
        subjectArea: formData.subjectArea,
        presentLevels: formData.presentLevels,
        studentName: formData.studentName,
        additionalContext: formData.additionalContext,
      });

      if (result.success) {
        saveTeacherDefaults({ gradeLevel: formData.gradeLevel });
        const count = recordGeneration();
        if (count === 1) setShowCelebration(true);
        const session = result.data?.session;
        setGeneratedData(session);
        setSelectedGoals([]);
        setSelectedAccommodations([]);
        refreshQuota?.();
        loadIEPSessions();
      } else {
        setError('Generation completed but no data returned');
      }
    } catch (err) {
      console.error('IEP generation error:', err);
      const message = err.message?.toLowerCase?.() || '';
      const code = typeof err.code === 'string' ? err.code.toLowerCase() : '';
      const isCreditError =
        err.code === 'QUOTA_EXCEEDED' ||
        err.status === 402 ||
        code.includes('credit') ||
        code.includes('quota') ||
        message.includes('credit') ||
        message.includes('quota') ||
        message.includes('payment required');

      // Handle quota exceeded - show upgrade modal
      if (isCreditError) {
        if (isUnlimited || isDownloadPricing) {
          setError('Unable to generate IEP goals right now. Please try again.');
          return;
        }
        const creditsNeededMatch = err.message?.match(/need\s+(\d+)\s+credit/i);
        const creditsNeeded = creditsNeededMatch ? parseInt(creditsNeededMatch[1], 10) : estimatedCreditsNeeded;
        const usagePercent = typeof percentUsed === 'number'
          ? percentUsed
          : quota?.quota?.percentUsed ?? 100;
        const mode = usagePercent >= 100 || creditsRemaining <= 0 ? 'limit_reached' : 'insufficient';
        showModal(mode, creditsNeeded);
        return;
      }
      setError(err.message || 'Failed to generate IEP goals');
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerate = async () => {
    if (!generatedData?.id) return;

    try {
      setGenerating(true);
      setError(null);

      const result = await teacherAPI.regenerateIEPGoals(generatedData.id, formData.additionalContext);
      if (result.success) {
        setGeneratedData(result.data?.session);
        setSelectedGoals([]);
        setSelectedAccommodations([]);
        refreshQuota?.();
        loadIEPSessions();
      }
    } catch (err) {
      setError(err.message || 'Failed to regenerate goals');
    } finally {
      setGenerating(false);
    }
  };

  const handleViewSession = (session) => {
    navigate(buildPath(`/teacher/iep-goals/${session.id}`));
  };

  const toggleGoalSelection = (goal) => {
    setSelectedGoals(prev => {
      const exists = prev.find(g => g.id === goal.id);
      if (exists) {
        return prev.filter(g => g.id !== goal.id);
      }
      return [...prev, goal];
    });
  };

  const toggleAccommodationSelection = (accommodation) => {
    setSelectedAccommodations(prev => {
      const key = `${accommodation.category}-${accommodation.accommodation}`;
      const exists = prev.find(a => `${a.category}-${a.accommodation}` === key);
      if (exists) {
        return prev.filter(a => `${a.category}-${a.accommodation}` !== key);
      }
      return [...prev, accommodation];
    });
  };

  const handleSaveSelections = async () => {
    if (!generatedData?.id) return;

    try {
      setActionLoading(prev => ({ ...prev, save: true }));

      const result = await teacherAPI.updateIEPSession(generatedData.id, {
        selectedGoals,
        selectedAccommodations,
      });

      if (result.success) {
        setGeneratedData(result.data?.session);
        loadIEPSessions();
        handleCloseModal();
      }
    } catch (err) {
      setError(err.message || 'Failed to save selections');
    } finally {
      setActionLoading(prev => ({ ...prev, save: false }));
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this IEP session?')) return;

    try {
      setActionLoading(prev => ({ ...prev, [sessionId]: 'delete' }));

      await teacherAPI.deleteIEPSession(sessionId);
      loadIEPSessions();
    } catch (err) {
      setError(err.message || 'Failed to delete session');
    } finally {
      setActionLoading(prev => ({ ...prev, [sessionId]: null }));
    }
  };

  const handleCopyGoal = async (goalText) => {
    await navigator.clipboard.writeText(goalText);
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDisabilityLabel = (value) => {
    return disabilityCategories.find(c => c.value === value)?.label || value;
  };

  const getSubjectAreaLabel = (value) => {
    return subjectAreas.find(a => a.value === value)?.label || value;
  };

  const headerActions = (
    <button
      onClick={handleCreateNew}
      className="teacher-btn-primary flex items-center gap-2"
    >
      <Plus className="w-4 h-4" />
      <span className="hidden sm:inline">Create IEP Goals</span>
    </button>
  );

  return (
    <TeacherLayout
      title="IEP Goal Writer"
      subtitle="Generate SMART goals and accommodations for IEP students"
      headerActions={headerActions}
      backTo="/teacher/dashboard"
      backLabel="Back to Dashboard"
    >
      <div className="max-w-6xl mx-auto">
        {/* Try a Sample */}
        {iepSessions.length === 0 && !loading && (
          <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-teacher-gold/8 to-transparent border border-teacher-gold/15">
            <span className="text-sm text-teacher-inkLight">First time? Try a sample:</span>
            <TrySampleButton
              label="Reading — 3rd Grade SLD"
              onClick={() => {
                setFormData(prev => ({
                  ...prev,
                  gradeLevel: '3',
                  disabilityCategory: 'SPECIFIC_LEARNING_DISABILITY',
                  subjectArea: 'READING_COMPREHENSION',
                  presentLevels: 'Student reads at a 1st grade level. Struggles with decoding multisyllabic words and reading fluency. Strong verbal comprehension when text is read aloud.',
                  studentName: '',
                }));
                setShowCreateModal(true);
              }}
            />
          </div>
        )}

        {/* Credit Info Banner */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-gradient-to-r from-teacher-plum/10 to-teacher-gold/10 rounded-xl border border-teacher-plum/20 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teacher-plum/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-teacher-plum" />
            </div>
            <div>
              <p className="font-medium text-teacher-ink">SMART IEP Goals Generator</p>
              <p className="text-sm text-teacher-inkLight">
                Create legally-compliant IEP goals with accommodations and progress monitoring
              </p>
            </div>
          </div>
          {isDownloadPricing ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-plum/20 text-teacher-plum text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Free to generate
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-plum/20 text-teacher-plum text-sm font-medium">
              <Zap className="w-4 h-4" />
              ~50 credits per session
            </div>
          )}
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 bg-teacher-coral/10 border border-teacher-coral/20 rounded-xl flex items-center gap-3 text-teacher-coral"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="flex-1">{error}</span>
              <button onClick={() => setError(null)} className="p-1 hover:bg-teacher-coral/20 rounded-lg transition-colors">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 text-teacher-plum animate-spin mb-4" />
            <p className="text-teacher-inkLight">Loading your IEP sessions...</p>
          </div>
        ) : iepSessions.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="teacher-card p-12 text-center"
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <OllieAvatar size="xl" />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-teacher-plum flex items-center justify-center shadow-lg">
                <Target className="w-4 h-4 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-teacher-ink mb-2">
              No IEP Sessions Yet
            </h3>
            <p className="text-teacher-inkLight max-w-md mx-auto mb-6">
              Generate SMART IEP goals that are Specific, Measurable, Achievable, Relevant, and Time-bound.
              I'll also suggest accommodations and progress monitoring strategies tailored to each student's needs.
            </p>
            <button
              onClick={handleCreateNew}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Generate Your First IEP Goals
            </button>
          </motion.div>
        ) : (
          /* IEP Sessions List */
          <div className="space-y-4">
            {iepSessions.map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="teacher-card overflow-hidden"
              >
                {/* Session Header */}
                <div
                  className="p-5 cursor-pointer hover:bg-teacher-paper/50 transition-colors"
                  onClick={() => setExpandedSession(expandedSession === session.id ? null : session.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-plum to-teacher-plumLight flex items-center justify-center text-white">
                        <Target className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-teacher-ink">
                          {session.studentIdentifier || 'IEP Goal Session'}
                        </h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-teacher-inkLight">
                          <span className="flex items-center gap-1.5">
                            <GraduationCap className="w-4 h-4" />
                            Grade {session.gradeLevel}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4" />
                            {getSubjectAreaLabel(session.subjectArea)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Accessibility className="w-4 h-4" />
                            {getDisabilityLabel(session.disabilityCategory)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-teacher-inkLight">
                        {formatDate(session.createdAt)}
                      </span>
                      {expandedSession === session.id ? (
                        <ChevronUp className="w-5 h-5 text-teacher-inkLight" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-teacher-inkLight" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Content */}
                <AnimatePresence>
                  {expandedSession === session.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-teacher-ink/5"
                    >
                      <div className="p-5 space-y-4">
                        {/* Goals Preview */}
                        {session.generatedGoals && (
                          <div>
                            <h4 className="text-sm font-medium text-teacher-ink mb-3 flex items-center gap-2">
                              <Target className="w-4 h-4 text-teacher-plum" />
                              Generated Goals ({session.generatedGoals.length})
                            </h4>
                            <div className="space-y-2">
                              {session.generatedGoals.slice(0, 3).map((goal, idx) => (
                                <div
                                  key={goal.id || idx}
                                  className="p-3 bg-teacher-paper rounded-lg border-l-4 border-teacher-plum"
                                >
                                  <p className="text-sm text-teacher-ink line-clamp-2">
                                    {goal.goalStatement}
                                  </p>
                                </div>
                              ))}
                              {session.generatedGoals.length > 3 && (
                                <p className="text-xs text-teacher-inkLight pl-4">
                                  +{session.generatedGoals.length - 3} more goals
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Accommodations Preview */}
                        {session.accommodations && (
                          <div>
                            <h4 className="text-sm font-medium text-teacher-ink mb-3 flex items-center gap-2">
                              <Settings className="w-4 h-4 text-teacher-gold" />
                              Suggested Accommodations
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {(Array.isArray(session.accommodations) ? session.accommodations : []).slice(0, 4).map((catObj, idx) => (
                                <span
                                  key={catObj.category || idx}
                                  className="px-2 py-1 bg-teacher-gold/10 text-teacher-gold rounded-full text-xs font-medium"
                                >
                                  {catObj.title || catObj.category}: {Array.isArray(catObj.accommodations) ? catObj.accommodations.length : 0}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-2 pt-4 border-t border-teacher-ink/5">
                          <button
                            onClick={() => handleViewSession(session)}
                            className="flex-1 py-2.5 px-4 bg-teacher-plum text-white font-medium rounded-lg hover:bg-teacher-plumLight transition-colors flex items-center justify-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Full Details
                          </button>
                          <button
                            onClick={() => handleDeleteSession(session.id)}
                            disabled={actionLoading[session.id]}
                            className="py-2.5 px-4 text-teacher-coral hover:bg-teacher-coral/10 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {actionLoading[session.id] === 'delete' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* Create Modal - Redesigned Compact Wizard */}
        <AnimatePresence>
          {showCreateModal && (
            <CreateIEPGoalsModal
              formData={formData}
              setFormData={setFormData}
              generating={generating}
              generatedData={generatedData}
              selectedGoals={selectedGoals}
              selectedAccommodations={selectedAccommodations}
              actionLoading={actionLoading}
              loadingReferenceData={loadingReferenceData}
              disabilityCategories={disabilityCategories}
              subjectAreas={subjectAreas}
              quota={quota}
              isDownloadPricing={isDownloadPricing}
              isTrialActive={isTrialActive}
              onClose={handleCloseModal}
              onGenerateGoals={handleGenerateGoals}
              onRegenerate={handleRegenerate}
              onToggleGoalSelection={toggleGoalSelection}
              onToggleAccommodationSelection={toggleAccommodationSelection}
              onSaveSelections={handleSaveSelections}
              onCopyGoal={handleCopyGoal}
              GRADE_LEVELS={GRADE_LEVELS}
              ACCOMMODATION_ICONS={ACCOMMODATION_ICONS}
            />
          )}
        </AnimatePresence>

      </div>

      {/* Credit Limit Modal */}
      <FirstGenerationCelebration
        toolType="iep"
        show={showCelebration}
        onDismiss={() => setShowCelebration(false)}
      />
      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...modalProps}
      />
    </TeacherLayout>
  );
};

export default IEPGoalsPage;
