import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherDefaults, saveTeacherDefaults } from '../../hooks/useTeacherDefaults';
import TrySampleButton from '../../components/teacher/TrySampleButton';
import FirstGenerationCelebration, { recordGeneration } from '../../components/teacher/FirstGenerationCelebration';
import { extractText, validateFile, getFileTypeCategory, formatFileSize } from '../../utils/fileProcessors';
import {
  ClipboardList,
  Plus,
  Loader2,
  Check,
  X,
  RefreshCw,
  Trash2,
  Copy,
  Calendar,
  Clock,
  BookOpen,
  Users,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  Download,
  Printer,
  Zap,
  Sparkles,
  Edit3,
  Eye,
  CheckCircle2,
  Coffee,
  Bell,
  MapPin,
  Upload,
  File,
  Image,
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

// Time period options
const TIME_PERIODS = [
  { value: 'morning', label: 'Morning Only' },
  { value: 'afternoon', label: 'Afternoon Only' },
  { value: 'full_day', label: 'Full Day' },
];

const SUBPLAN_SUBJECT_HINTS = [
  { value: 'Math', patterns: [/\bmath|mathematics|maths\b/i] },
  { value: 'Science', patterns: [/\bscience\b/i] },
  { value: 'English', patterns: [/\benglish|ela|language arts|reading|writing|literature\b/i] },
  { value: 'Social Studies', patterns: [/\bsocial studies|history|geography|civics\b/i] },
  { value: 'Arabic', patterns: [/\barabic\b/i] },
  { value: 'Islamic Studies', patterns: [/\bislamic studies|quran\b/i] },
];

const todayDateInput = () => new Date().toISOString().split('T')[0];

const createSubPlanFormState = (overrides = {}) => ({
  title: '',
  date: todayDateInput(),
  gradeLevel: '',
  subject: '',
  lessonIds: [],
  timePeriod: 'full_day',
  classroomNotes: '',
  emergencyProcedures: '',
  helpfulStudents: '',
  ...overrides,
});

function normalizeSubPlanText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateSubPlanText(value, maxLength = 1200) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trim()}…`;
}

function inferSubPlanSubject(text) {
  const normalized = normalizeSubPlanText(text);
  if (!normalized) return '';
  const matched = SUBPLAN_SUBJECT_HINTS.find((hint) =>
    hint.patterns.some((pattern) => pattern.test(normalized))
  );
  return matched?.value || '';
}

function inferSubPlanGradeLevel(text) {
  const normalized = normalizeSubPlanText(text);
  if (!normalized) return '';
  const gradeMatch = normalized.match(/\b(?:grade|gr)\s*(k|kindergarten|pre-k|\d{1,2})\b/);
  if (!gradeMatch) return '';
  const raw = gradeMatch[1];
  if (raw === 'kindergarten' || raw === 'k') return 'K';
  if (raw === 'pre-k') return 'Pre-K';
  return raw;
}

function toDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function inferSubPlanDate(text) {
  const normalized = normalizeSubPlanText(text);
  if (!normalized) return '';

  const isoMatch = normalized.match(/\b(20\d{2}-\d{1,2}-\d{1,2})\b/);
  if (isoMatch?.[1]) {
    const parsed = new Date(isoMatch[1]);
    if (!Number.isNaN(parsed.getTime())) return toDateInput(parsed);
  }

  const mdYMatch = normalized.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/);
  if (mdYMatch) {
    const now = new Date();
    const month = Number(mdYMatch[1]);
    const day = Number(mdYMatch[2]);
    const year = mdYMatch[3]
      ? Number(mdYMatch[3].length === 2 ? `20${mdYMatch[3]}` : mdYMatch[3])
      : now.getFullYear();
    const parsed = new Date(year, month - 1, day);
    if (!Number.isNaN(parsed.getTime())) return toDateInput(parsed);
  }

  const now = new Date();
  if (/\btoday\b/.test(normalized)) return toDateInput(now);
  if (/\btomorrow\b/.test(normalized)) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return toDateInput(d);
  }
  return '';
}

function inferSubPlanTimePeriod(text) {
  const normalized = normalizeSubPlanText(text);
  if (!normalized) return '';
  if (normalized.includes('morning') || /\bam\b/.test(normalized)) return 'morning';
  if (normalized.includes('afternoon') || /\bpm\b/.test(normalized)) return 'afternoon';
  if (normalized.includes('full day') || normalized.includes('all day')) return 'full_day';
  return '';
}

function buildSubPlanAgentPrefill(agentState) {
  const prefillPayload =
    agentState?.subPlanPrefill && typeof agentState.subPlanPrefill === 'object'
      ? agentState.subPlanPrefill
      : {};
  const prefillData =
    prefillPayload?.prefillData && typeof prefillPayload.prefillData === 'object'
      ? prefillPayload.prefillData
      : {};
  const prefillPrompt = String(prefillPayload?.prefillPrompt || '');
  const inferenceText = `${String(prefillData.additionalContext || '')}\n${prefillPrompt}`.trim();
  const subject = String(prefillData.subject || inferSubPlanSubject(inferenceText) || '');
  const date = String(prefillData.date || inferSubPlanDate(inferenceText) || todayDateInput()).slice(0, 10);

  return createSubPlanFormState({
    title: String(prefillData.title || `Sub Plan - ${subject || 'Class'}`),
    date,
    gradeLevel: String(prefillData.gradeLevel || inferSubPlanGradeLevel(inferenceText) || ''),
    subject,
    timePeriod: String(prefillData.timePeriod || inferSubPlanTimePeriod(inferenceText) || 'full_day'),
    classroomNotes: truncateSubPlanText(
      prefillData.classroomNotes || prefillData.additionalContext || prefillPrompt
    ),
    emergencyProcedures: truncateSubPlanText(prefillData.emergencyProcedures || ''),
    helpfulStudents: truncateSubPlanText(prefillData.helpfulStudents || '', 600),
    lessonIds: Array.isArray(prefillData.lessonIds) ? prefillData.lessonIds : [],
  });
}

// ============================================================================
// CREATE SUB PLAN MODAL - Redesigned Compact Wizard
// ============================================================================
const CreateSubPlanModal = ({
  formData,
  setFormData,
  generating,
  loadingLessons,
  availableLessons,
  uploadedFile,
  fileProcessing,
  extractedContent,
  fileError,
  isDragActive,
  getRootProps,
  getInputProps,
  quota,
  isDownloadPricing,
  isTrialActive,
  onClose,
  onToggleLessonSelection,
  onGeneratePlan,
  onClearUploadedFile,
  GRADE_LEVELS,
  TIME_PERIODS,
}) => {
  // Wizard step state
  const [currentStep, setCurrentStep] = useState(0);
  const [contentMode, setContentMode] = useState('lessons'); // 'lessons' or 'upload'
  const [expandedSection, setExpandedSection] = useState(null);

  const steps = [
    { id: 0, label: 'Basics', icon: Calendar },
    { id: 1, label: 'Content', icon: BookOpen },
    { id: 2, label: 'Details', icon: Users },
  ];

  const canProceedToStep1 = formData.title.trim().length > 0 && formData.date;
  const hasContent = contentMode === 'lessons'
    ? formData.lessonIds.length > 0
    : (uploadedFile && extractedContent);
  const canGenerate = formData.title.trim().length > 0 && formData.date;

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

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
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
        style={{ maxHeight: 'min(85vh, 680px)' }}
      >
        {/* ===== FIXED HEADER ===== */}
        <div className="flex-shrink-0 bg-gradient-to-r from-teacher-chalk via-teacher-sage to-teacher-chalk p-4 sm:p-5 rounded-t-2xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <ClipboardList className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-white text-lg">Create Sub Plan</h2>
                <p className="text-white/70 text-sm hidden sm:block">
                  Generate a comprehensive substitute teacher plan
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
              const isDisabled = step.id === 1 && !canProceedToStep1;

              return (
                <button
                  key={step.id}
                  onClick={() => !isDisabled && step.id <= currentStep && setCurrentStep(step.id)}
                  disabled={isDisabled || step.id > currentStep}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg transition-all text-sm font-medium ${
                    isActive
                      ? 'bg-white text-teacher-chalk shadow-sm'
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
            {/* STEP 0: Basics */}
            {currentStep === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                {/* Title & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-teacher-ink mb-2">
                      Plan Title <span className="text-teacher-coral">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Emergency Sub Plan"
                      className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink placeholder:text-teacher-inkLight/50 bg-teacher-paper/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-teacher-ink mb-2">
                      Date <span className="text-teacher-coral">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                      className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink bg-teacher-paper/50"
                    />
                  </div>
                </div>

                {/* Grade, Subject, Time Period - Compact Pills/Selects */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-teacher-ink mb-2">Grade</label>
                    <select
                      value={formData.gradeLevel}
                      onChange={(e) => setFormData(prev => ({ ...prev, gradeLevel: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink bg-white text-sm"
                    >
                      <option value="">Select</option>
                      {GRADE_LEVELS.map(g => (
                        <option key={g.value} value={g.value}>{g.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-teacher-ink mb-2">Subject</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                      placeholder="e.g., Math"
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink placeholder:text-teacher-inkLight/50 bg-teacher-paper/50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-teacher-ink mb-2">Period</label>
                    <select
                      value={formData.timePeriod}
                      onChange={(e) => setFormData(prev => ({ ...prev, timePeriod: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink bg-white text-sm"
                    >
                      {TIME_PERIODS.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 1: Content Selection */}
            {currentStep === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Content Mode Toggle */}
                <div className="flex bg-teacher-paper/50 rounded-xl p-1">
                  <button
                    onClick={() => setContentMode('lessons')}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      contentMode === 'lessons'
                        ? 'bg-white text-teacher-ink shadow-sm'
                        : 'text-teacher-inkLight hover:text-teacher-ink'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    Select Lessons
                  </button>
                  <button
                    onClick={() => setContentMode('upload')}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      contentMode === 'upload'
                        ? 'bg-white text-teacher-ink shadow-sm'
                        : 'text-teacher-inkLight hover:text-teacher-ink'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    Upload File
                  </button>
                </div>

                <p className="text-xs text-teacher-inkLight text-center">
                  Optional: Add content to generate more detailed activities
                </p>

                {/* Lessons Mode */}
                {contentMode === 'lessons' && (
                  <div>
                    {loadingLessons ? (
                      <div className="flex items-center justify-center gap-2 text-teacher-inkLight py-12">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Loading lessons...</span>
                      </div>
                    ) : availableLessons.length === 0 ? (
                      <div className="text-center py-10 bg-teacher-paper/50 rounded-xl">
                        <BookOpen className="w-10 h-10 mx-auto text-teacher-inkLight/40 mb-3" />
                        <p className="text-teacher-inkLight font-medium">No lessons available</p>
                        <p className="text-sm text-teacher-inkLight/70 mt-1">Create lessons first or upload content</p>
                      </div>
                    ) : (
                      <>
                        <div className="border border-teacher-ink/10 rounded-xl overflow-hidden" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                          {availableLessons.slice(0, 15).map((lesson, index) => (
                            <button
                              key={lesson.id}
                              onClick={() => onToggleLessonSelection(lesson.id)}
                              className={`w-full p-3.5 text-left flex items-center gap-3 transition-colors ${
                                formData.lessonIds.includes(lesson.id)
                                  ? 'bg-teacher-chalk/10'
                                  : 'hover:bg-teacher-paper/50'
                              } ${index !== 0 ? 'border-t border-teacher-ink/5' : ''}`}
                            >
                              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                formData.lessonIds.includes(lesson.id)
                                  ? 'bg-teacher-chalk border-teacher-chalk text-white'
                                  : 'border-teacher-ink/20'
                              }`}>
                                {formData.lessonIds.includes(lesson.id) && <Check className="w-3 h-3" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-teacher-ink text-sm truncate">{lesson.title}</p>
                                {lesson.subject && (
                                  <p className="text-xs text-teacher-chalk">{lesson.subject}</p>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                        {formData.lessonIds.length > 0 && (
                          <div className="flex items-center justify-between mt-3 px-1">
                            <p className="text-sm text-teacher-sage flex items-center gap-1.5 font-medium">
                              <CheckCircle2 className="w-4 h-4" />
                              {formData.lessonIds.length} lesson{formData.lessonIds.length > 1 ? 's' : ''} selected
                            </p>
                            <button
                              onClick={() => setFormData(prev => ({ ...prev, lessonIds: [] }))}
                              className="text-xs text-teacher-coral hover:underline"
                            >
                              Clear all
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Upload Mode */}
                {contentMode === 'upload' && (
                  <div>
                    {!uploadedFile ? (
                      <div
                        {...getRootProps()}
                        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                          isDragActive
                            ? 'border-teacher-chalk bg-teacher-chalk/5 scale-[1.02]'
                            : fileError
                            ? 'border-teacher-coral bg-teacher-coral/5'
                            : 'border-teacher-ink/20 hover:border-teacher-chalk hover:bg-teacher-chalk/5'
                        }`}
                      >
                        <input {...getInputProps()} />
                        {fileProcessing ? (
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-teacher-chalk/10 flex items-center justify-center">
                              <Loader2 className="w-6 h-6 text-teacher-chalk animate-spin" />
                            </div>
                            <p className="text-teacher-inkLight">Processing file...</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-3">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-teacher-chalk/20 to-teacher-sage/20 flex items-center justify-center">
                              <Upload className="w-7 h-7 text-teacher-chalk" />
                            </div>
                            <div>
                              <p className="font-medium text-teacher-ink">
                                {isDragActive ? 'Drop your file here' : 'Drag & drop or click to upload'}
                              </p>
                              <p className="text-sm text-teacher-inkLight mt-1">
                                PDF, PowerPoint, or Images up to 10MB
                              </p>
                            </div>
                          </div>
                        )}
                        {fileError && (
                          <p className="text-sm text-teacher-coral mt-3">{fileError}</p>
                        )}
                      </div>
                    ) : (
                      <div className="border border-teacher-ink/10 rounded-xl p-4 bg-teacher-paper/30">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-teacher-sage/10 flex items-center justify-center flex-shrink-0">
                            {extractedContent?.sourceType === 'pdf' && <File className="w-5 h-5 text-teacher-chalk" />}
                            {extractedContent?.sourceType === 'ppt' && <File className="w-5 h-5 text-teacher-sage" />}
                            {extractedContent?.sourceType === 'image' && <Image className="w-5 h-5 text-teacher-gold" />}
                            {!extractedContent?.sourceType && <File className="w-5 h-5 text-teacher-inkLight" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-teacher-ink truncate">{uploadedFile.name}</p>
                            <p className="text-sm text-teacher-inkLight">
                              {formatFileSize(uploadedFile.size)}
                              {extractedContent && (
                                <span className="text-teacher-sage ml-2">• Ready</span>
                              )}
                            </p>
                          </div>
                          <button
                            onClick={onClearUploadedFile}
                            className="p-2 hover:bg-teacher-coral/10 rounded-lg transition-colors text-teacher-coral"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* STEP 2: Additional Details */}
            {currentStep === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {/* Classroom Notes */}
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Classroom Notes
                  </label>
                  <textarea
                    value={formData.classroomNotes}
                    onChange={(e) => setFormData(prev => ({ ...prev, classroomNotes: e.target.value }))}
                    placeholder="Seating arrangement, routines, attention signals, bathroom policy..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-teacher-ink placeholder:text-teacher-inkLight/50 resize-none bg-teacher-paper/50 text-sm"
                  />
                </div>

                {/* Emergency & Helpers - Collapsible */}
                <div className="border border-teacher-ink/10 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'emergency' ? null : 'emergency')}
                    className="w-full flex items-center justify-between p-3 hover:bg-teacher-paper/50 transition-colors"
                  >
                    <span className="text-sm font-medium text-teacher-ink flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-teacher-coral" />
                      Emergency Procedures
                      <span className="text-teacher-inkLight font-normal">(optional)</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-teacher-inkLight transition-transform ${expandedSection === 'emergency' ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {expandedSection === 'emergency' && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 pt-0">
                          <textarea
                            value={formData.emergencyProcedures}
                            onChange={(e) => setFormData(prev => ({ ...prev, emergencyProcedures: e.target.value }))}
                            placeholder="Fire drill routes, lockdown procedures..."
                            rows={2}
                            className="w-full px-3 py-2.5 rounded-lg border border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-sm text-teacher-ink placeholder:text-teacher-inkLight/50 resize-none bg-teacher-paper/30"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="border border-teacher-ink/10 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpandedSection(expandedSection === 'helpers' ? null : 'helpers')}
                    className="w-full flex items-center justify-between p-3 hover:bg-teacher-paper/50 transition-colors"
                  >
                    <span className="text-sm font-medium text-teacher-ink flex items-center gap-2">
                      <Users className="w-4 h-4 text-teacher-sage" />
                      Helpful Students
                      <span className="text-teacher-inkLight font-normal">(optional)</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 text-teacher-inkLight transition-transform ${expandedSection === 'helpers' ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {expandedSection === 'helpers' && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: 'auto' }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-3 pt-0">
                          <textarea
                            value={formData.helpfulStudents}
                            onChange={(e) => setFormData(prev => ({ ...prev, helpfulStudents: e.target.value }))}
                            placeholder="Names of reliable students who can help..."
                            rows={2}
                            className="w-full px-3 py-2.5 rounded-lg border border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 transition-all text-sm text-teacher-ink placeholder:text-teacher-inkLight/50 resize-none bg-teacher-paper/30"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Summary Card */}
                <div className="bg-gradient-to-br from-teacher-paper to-teacher-chalk/5 rounded-xl p-4 border border-teacher-chalk/20">
                  <h3 className="font-semibold text-teacher-ink mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-teacher-sage" />
                    Ready to Generate
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-teacher-inkLight">Title:</span>
                      <span className="font-medium text-teacher-ink">{formData.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-teacher-inkLight">Date:</span>
                      <span className="font-medium text-teacher-ink">{formData.date}</span>
                    </div>
                    {formData.gradeLevel && (
                      <div className="flex justify-between">
                        <span className="text-teacher-inkLight">Grade:</span>
                        <span className="font-medium text-teacher-ink">
                          {GRADE_LEVELS.find(g => g.value === formData.gradeLevel)?.label || formData.gradeLevel}
                        </span>
                      </div>
                    )}
                    {hasContent && (
                      <div className="flex justify-between">
                        <span className="text-teacher-inkLight">Content:</span>
                        <span className="font-medium text-teacher-ink">
                          {contentMode === 'lessons'
                            ? `${formData.lessonIds.length} lesson${formData.lessonIds.length > 1 ? 's' : ''}`
                            : uploadedFile?.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center gap-3 p-3 bg-teacher-chalk/10 rounded-xl">
                  {isDownloadPricing ? (
                    <>
                      <Sparkles className="w-5 h-5 text-teacher-chalk flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-teacher-ink">Free to generate</p>
                        <p className="text-xs text-teacher-inkLight">No credits required.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 text-teacher-chalk flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-teacher-ink">~5 credits to generate</p>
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
          </AnimatePresence>
        </div>

        {/* ===== FIXED FOOTER ===== */}
        <div className="flex-shrink-0 border-t border-teacher-ink/10 p-4 bg-teacher-cream/50 rounded-b-2xl">
          <div className="flex items-center justify-between gap-3">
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

            {currentStep < 2 ? (
              <button
                onClick={handleNextStep}
                disabled={currentStep === 0 && !canProceedToStep1}
                className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-teacher-chalk to-teacher-sage text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                Continue
                <ChevronDown className="w-4 h-4 -rotate-90" />
              </button>
            ) : (
              <button
                onClick={onGeneratePlan}
                disabled={generating || !canGenerate}
                className="flex-1 sm:flex-none px-6 py-2.5 bg-gradient-to-r from-teacher-chalk to-teacher-sage text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Plan
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const SubPlansPage = () => {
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

  // List state
  const [subPlans, setSubPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Create/Edit modal state
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState(createSubPlanFormState());

  // Lessons for selection
  const [availableLessons, setAvailableLessons] = useState([]);
  const [loadingLessons, setLoadingLessons] = useState(false);

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // File upload state
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileProcessing, setFileProcessing] = useState(false);
  const [extractedContent, setExtractedContent] = useState(null);
  const [fileError, setFileError] = useState(null);

  // Action states
  const [actionLoading, setActionLoading] = useState({});
  const [expandedPlan, setExpandedPlan] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);

  // Load sub plans on mount
  useEffect(() => {
    loadSubPlans();
  }, []);

  // Load lessons when modal opens
  useEffect(() => {
    if (showCreateModal) {
      loadLessons();
    }
  }, [showCreateModal]);

  const loadSubPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await teacherAPI.listSubPlans({ limit: 50 });
      if (result.success) {
        // Backend returns the array directly in data (not data.substitutePlans)
        setSubPlans(result.data || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load substitute plans');
    } finally {
      setLoading(false);
    }
  };

  const loadLessons = async () => {
    try {
      setLoadingLessons(true);
      const result = await teacherAPI.listContent({ contentType: 'LESSON', limit: 100 });
      if (result.success) {
        // API returns data as array directly, not data.content
        setAvailableLessons(result.data || []);
      }
    } catch (err) {
      console.error('Failed to load lessons:', err);
    } finally {
      setLoadingLessons(false);
    }
  };

  const handleCreateNew = () => {
    setFormData(createSubPlanFormState());
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
  };

  const toggleLessonSelection = (lessonId) => {
    setFormData(prev => ({
      ...prev,
      lessonIds: prev.lessonIds.includes(lessonId)
        ? prev.lessonIds.filter(id => id !== lessonId)
        : [...prev.lessonIds, lessonId],
    }));
  };

  // File upload handling
  const onFileDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploadedFile(file);
    setFileError(null);
    setExtractedContent(null);

    try {
      validateFile(file);
      setFileProcessing(true);

      const fileType = getFileTypeCategory(file);

      if (fileType === 'ppt') {
        // PPT files need server-side processing
        const result = await teacherAPI.analyzePPT(file);
        if (result.success && result.data) {
          setExtractedContent({
            text: result.data.extractedText || result.data.content || '',
            title: result.data.suggestedTitle || file.name,
            summary: result.data.summary || '',
            sourceType: 'ppt',
          });
        }
      } else if (fileType === 'pdf') {
        // Try client-side PDF extraction first
        const extracted = await extractText(file);
        if (extracted.text) {
          setExtractedContent({
            text: extracted.text,
            title: extracted.metadata?.title || file.name.replace('.pdf', ''),
            sourceType: 'pdf',
          });
        } else {
          // Fallback to server-side PDF processing
          const result = await teacherAPI.analyzePDF(file);
          if (result.success && result.data) {
            setExtractedContent({
              text: result.data.extractedText || result.data.content || '',
              title: result.data.suggestedTitle || file.name,
              sourceType: 'pdf',
            });
          }
        }
      } else if (fileType === 'image') {
        // Image needs OCR via server
        const extracted = await extractText(file);
        setExtractedContent({
          text: extracted.text,
          title: file.name,
          sourceType: 'image',
        });
      } else if (fileType === 'text') {
        const extracted = await extractText(file);
        setExtractedContent({
          text: extracted.text,
          title: file.name.replace('.txt', ''),
          sourceType: 'text',
        });
      }
    } catch (err) {
      console.error('File processing error:', err);
      setFileError(err.message || 'Failed to process file');
      setUploadedFile(null);
    } finally {
      setFileProcessing(false);
    }
  }, []);

  const clearUploadedFile = () => {
    setUploadedFile(null);
    setExtractedContent(null);
    setFileError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onFileDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
    disabled: fileProcessing || generating,
  });

  useEffect(() => {
    const state = location.state;
    if (!state?.fromAgentChat || agentPrefillAppliedRef.current) {
      return;
    }

    const nextForm = buildSubPlanAgentPrefill(state);
    setFormData(nextForm);
    setUploadedFile(null);
    setExtractedContent(null);
    setFileError(null);
    setShowCreateModal(Boolean(state.openCreateModal));
    agentPrefillAppliedRef.current = true;
    navigate(location.pathname, { replace: true, state: {} });
  }, [location.state, location.pathname, navigate]);

  // Apply smart defaults (grade level from profile or last usage)
  useEffect(() => {
    if (!teacherDefaults.loaded) return;
    setFormData((prev) => ({
      ...prev,
      gradeLevel: prev.gradeLevel || teacherDefaults.gradeLevel,
    }));
  }, [teacherDefaults.loaded, teacherDefaults.gradeLevel]);

  // Estimate credits for sub plan generation
  const estimateSubPlanCredits = () => {
    return OPERATION_CREDITS.SUB_PLAN || 4;
  };

  const handleGeneratePlan = async () => {
    if (!formData.title || !formData.date) {
      setError('Please provide a title and date');
      return;
    }

    const estimatedCreditsNeeded = estimateSubPlanCredits();
    const canProceed = checkCredits('SUB_PLAN', estimatedCreditsNeeded, { showWarningAt90: true });

    if (!canProceed) {
      setError('Unable to generate a substitute plan right now.');
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      // Build request with optional uploaded content
      const requestData = {
        title: formData.title,
        date: formData.date,
        gradeLevel: formData.gradeLevel,
        subject: formData.subject,
        lessonIds: formData.lessonIds,
        timePeriod: formData.timePeriod,
        classroomNotes: formData.classroomNotes,
        emergencyProcedures: formData.emergencyProcedures,
        helpfulStudents: formData.helpfulStudents,
      };

      // Add uploaded content if available
      if (extractedContent?.text) {
        requestData.uploadedContent = {
          text: extractedContent.text,
          title: extractedContent.title,
          sourceType: extractedContent.sourceType,
          summary: extractedContent.summary,
        };
      }

      const result = await teacherAPI.createSubPlan(requestData);

      if (result.success) {
        saveTeacherDefaults({ gradeLevel: formData.gradeLevel });
        const count = recordGeneration();
        if (count === 1) setShowCelebration(true);
        loadSubPlans();
        setShowCreateModal(false);
        refreshQuota?.();
        clearUploadedFile();
        const newPlan = result.data || result.subPlan || result;
        if (newPlan?.id) {
          navigate(buildPath(`/teacher/sub-plans/${newPlan.id}`));
        }
      }
    } catch (err) {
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
          setError('Unable to generate a substitute plan right now. Please try again.');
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
      setError(err.message || 'Failed to generate substitute plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleViewPlan = (plan) => {
    navigate(buildPath(`/teacher/sub-plans/${plan.id}`));
  };

  const handleDuplicate = async (planId) => {
    try {
      setActionLoading(prev => ({ ...prev, [planId]: 'duplicate' }));

      const result = await teacherAPI.duplicateSubPlan(planId);
      if (result.success) {
        loadSubPlans();
      }
    } catch (err) {
      setError(err.message || 'Failed to duplicate plan');
    } finally {
      setActionLoading(prev => ({ ...prev, [planId]: null }));
    }
  };

  const handleRegenerate = async (planId) => {
    try {
      setActionLoading(prev => ({ ...prev, [planId]: 'regenerate' }));

      const result = await teacherAPI.regenerateSubPlanActivities(planId);
      if (result.success) {
        loadSubPlans();
        refreshQuota?.();
      }
    } catch (err) {
      setError(err.message || 'Failed to regenerate activities');
    } finally {
      setActionLoading(prev => ({ ...prev, [planId]: null }));
    }
  };

  const handleDelete = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this substitute plan?')) return;

    try {
      setActionLoading(prev => ({ ...prev, [planId]: 'delete' }));

      await teacherAPI.deleteSubPlan(planId);
      loadSubPlans();
    } catch (err) {
      setError(err.message || 'Failed to delete');
    } finally {
      setActionLoading(prev => ({ ...prev, [planId]: null }));
    }
  };

  const openDownloadPaywall = (access) => {
    setPaywallContext({
      requiredProduct: 'SUBSCRIPTION',
      access,
      prices: access?.prices,
      triggerType: 'pdf',
    });
    setShowPaywall(true);
  };

  const reserveDirectDownload = async (sourceId) => {
    const accessResponse = await teacherAPI.getDirectDownloadAccess(sourceId);
    const access = accessResponse.data || accessResponse;
    const allowed = Boolean(access?.canDownload || access?.isSubscriber || access?.hasPdf || access?.hasBundle);

    if (!allowed) {
      openDownloadPaywall(access);
      return false;
    }

    try {
      await teacherAPI.consumeDirectDownloadAllowance({
        exportKind: 'pdf',
        sourceType: 'SUB_PLAN',
        sourceId,
      });
      refreshQuota?.();
      return true;
    } catch (downloadError) {
      if (downloadError?.status === 403) {
        openDownloadPaywall({
          ...access,
          ...(downloadError?.data || {}),
          prices: access?.prices,
        });
        return false;
      }
      throw downloadError;
    }
  };

  const handlePrint = async (plan) => {
    const sourceId = plan?.id ? `sub-plan:${plan.id}` : 'sub-plan';
    const reserved = await reserveDirectDownload(sourceId);
    if (!reserved) return;

    // Open print view in new window for printing
    const printContent = generatePrintHTML(plan);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const handleDownloadPDF = async (plan) => {
    const sourceId = plan?.id ? `sub-plan:${plan.id}` : 'sub-plan';
    const reserved = await reserveDirectDownload(sourceId);
    if (!reserved) return;

    // Open print view in new window - user can use browser's "Save as PDF" option
    const printContent = generatePrintHTML(plan);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    // Delay slightly to ensure content is rendered
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const handleSaveToFile = async (plan) => {
    const sourceId = plan?.id ? `sub-plan:${plan.id}` : 'sub-plan';
    const reserved = await reserveDirectDownload(sourceId);
    if (!reserved) return;

    // Generate HTML and save as downloadable file
    const printContent = generatePrintHTML(plan);
    const blob = new Blob([printContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${plan.title.replace(/[^a-z0-9]/gi, '_')}_Sub_Plan.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePaywallSubscribe = async (tierOrPlan, maybePlan) => {
    setPaywallLoading(true);
    try {
      const resolvedPlan = typeof maybePlan === 'string' ? maybePlan : tierOrPlan;
      const redirectUrl = window.location.href;
      const response = await teacherAPI.createUnlimitedCheckout(resolvedPlan, redirectUrl, redirectUrl);
      const url = response.data?.url || response.url;
      if (url) {
        window.location.href = url;
      }
    } catch (paywallError) {
      setError(paywallError.message || 'Failed to start subscription. Please try again.');
      setPaywallLoading(false);
    }
  };

  const normalizeList = (value) => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (!value) return [];
    return [value];
  };

  const formatInfoLines = (lines, joiner = ' • ') => {
    if (!Array.isArray(lines)) return '';
    const filtered = lines.filter(Boolean);
    return filtered.length ? filtered.join(joiner) : '';
  };

  const buildEmergencyInfoLines = (emergencyInfo) => {
    if (!emergencyInfo) return [];
    const lines = [];
    if (emergencyInfo.officePhone) lines.push(`Office phone: ${emergencyInfo.officePhone}`);
    if (emergencyInfo.nurseLocation) lines.push(`Nurse location: ${emergencyInfo.nurseLocation}`);
    if (emergencyInfo.nearestTeacher) lines.push(`Nearest teacher: ${emergencyInfo.nearestTeacher}`);
    if (emergencyInfo.fireDrillProcedure) lines.push(`Fire drill: ${emergencyInfo.fireDrillProcedure}`);
    if (emergencyInfo.lockdownProcedure) lines.push(`Lockdown: ${emergencyInfo.lockdownProcedure}`);
    return lines;
  };

  const buildClassroomInfoLines = (classroomInfo) => {
    if (!classroomInfo) return [];
    const lines = [];
    if (classroomInfo.attentionSignal) lines.push(`Attention signal: ${classroomInfo.attentionSignal}`);
    if (classroomInfo.bathroomPolicy) lines.push(`Bathroom policy: ${classroomInfo.bathroomPolicy}`);
    if (classroomInfo.transitionProcedures) lines.push(`Transitions: ${classroomInfo.transitionProcedures}`);
    if (classroomInfo.seatingChartLocation) lines.push(`Seating chart: ${classroomInfo.seatingChartLocation}`);
    if (classroomInfo.lineUpProcedure) lines.push(`Line up: ${classroomInfo.lineUpProcedure}`);
    if (classroomInfo.dismissalProcedure) lines.push(`Dismissal: ${classroomInfo.dismissalProcedure}`);
    return lines;
  };

  const buildStudentNotesLines = (studentNotes) => {
    if (!Array.isArray(studentNotes)) return [];
    return studentNotes
      .map(note => {
        if (!note?.description) return null;
        const label = note.type
          ? `${note.type.charAt(0).toUpperCase()}${note.type.slice(1)}`
          : 'Note';
        return `${label}: ${note.description}`;
      })
      .filter(Boolean);
  };

  const getPlanEmergencyText = (plan, joiner = ' • ') => {
    return plan.emergencyProcedures || formatInfoLines(buildEmergencyInfoLines(plan.emergencyInfo), joiner);
  };

  const getPlanClassroomText = (plan, joiner = ' • ') => {
    return plan.classroomNotes || formatInfoLines(buildClassroomInfoLines(plan.classroomInfo), joiner);
  };

  const getPlanHelpfulText = (plan, joiner = ' • ') => {
    return plan.helpfulStudents || formatInfoLines(buildStudentNotesLines(plan.studentNotes), joiner);
  };

  const generatePrintHTML = (plan) => {
    // Data is stored directly on plan, not under plan.content
    const schedule = Array.isArray(plan.schedule) ? plan.schedule : [];
    const activities = Array.isArray(plan.activities) ? plan.activities : [];
    const materials = Array.isArray(plan.materials) ? plan.materials : [];
    const backupActivities = Array.isArray(plan.backupActivities) ? plan.backupActivities : [];
    const emergencyText = getPlanEmergencyText(plan, '<br/>');
    const classroomText = getPlanClassroomText(plan, '<br/>');
    const helpfulText = getPlanHelpfulText(plan, '<br/>');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Substitute Plan - ${plan.title}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: 'Georgia', 'Times New Roman', serif;
            max-width: 850px;
            margin: 0 auto;
            padding: 40px 30px;
            color: #1E2A3A;
            line-height: 1.6;
            background: #fff;
          }
          .header {
            text-align: center;
            border-bottom: 3px solid #2D5A4A;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          h1 {
            color: #2D5A4A;
            font-size: 28px;
            margin-bottom: 10px;
            font-weight: 700;
          }
          .meta {
            display: flex;
            justify-content: center;
            gap: 30px;
            font-size: 14px;
            color: #666;
            flex-wrap: wrap;
          }
          .meta span { display: flex; align-items: center; gap: 5px; }
          h2 {
            color: #2D5A4A;
            font-size: 18px;
            margin: 25px 0 15px 0;
            padding-bottom: 8px;
            border-bottom: 2px solid #e8e0d5;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          h2::before {
            content: '';
            display: inline-block;
            width: 8px;
            height: 8px;
            background: #D4A853;
            border-radius: 50%;
          }
          h3 {
            color: #1E2A3A;
            font-size: 16px;
            margin-bottom: 10px;
          }
          .schedule-item {
            display: flex;
            align-items: flex-start;
            margin: 12px 0;
            padding: 12px 15px;
            background: #faf8f5;
            border-left: 4px solid #7BA68C;
            border-radius: 0 8px 8px 0;
          }
          .schedule-time {
            min-width: 120px;
            font-weight: 600;
            color: #2D5A4A;
            font-size: 14px;
          }
          .schedule-content { flex: 1; }
          .schedule-title { font-weight: 600; color: #1E2A3A; }
          .schedule-desc { font-size: 13px; color: #666; margin-top: 4px; }
          .activity-card {
            margin: 15px 0;
            padding: 20px;
            background: #fdf9f3;
            border: 1px solid #e8e0d5;
            border-radius: 10px;
            page-break-inside: avoid;
          }
          .activity-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 12px;
          }
          .activity-title { font-size: 16px; font-weight: 600; color: #1E2A3A; }
          .activity-duration {
            background: #D4A853;
            color: white;
            padding: 4px 10px;
            border-radius: 15px;
            font-size: 12px;
            font-weight: 600;
          }
          .activity-section { margin-top: 12px; }
          .activity-section-title {
            font-weight: 600;
            font-size: 13px;
            color: #2D5A4A;
            margin-bottom: 6px;
          }
          .objectives-list, .steps-list {
            margin: 0;
            padding-left: 20px;
          }
          .objectives-list li, .steps-list li {
            margin: 4px 0;
            font-size: 14px;
          }
          .materials-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
          .material-tag {
            background: #fff;
            border: 1px solid #ddd;
            padding: 4px 10px;
            border-radius: 15px;
            font-size: 12px;
          }
          .tip-box {
            background: #e8f5e9;
            border-left: 4px solid #4caf50;
            padding: 10px 15px;
            margin-top: 12px;
            border-radius: 0 8px 8px 0;
            font-size: 13px;
          }
          .tip-box.warning {
            background: #fff3e0;
            border-left-color: #ff9800;
          }
          .materials-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
          .material-card {
            background: #fff;
            border: 1px solid #e8e0d5;
            padding: 12px;
            border-radius: 8px;
          }
          .material-name { font-weight: 600; color: #1E2A3A; font-size: 14px; }
          .material-detail { font-size: 12px; color: #666; margin-top: 4px; }
          .backup-card {
            background: #fff5f5;
            border: 1px solid #ffcdd2;
            padding: 15px;
            border-radius: 8px;
            margin: 10px 0;
          }
          .backup-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
          }
          .backup-title { font-weight: 600; color: #c62828; }
          .backup-when { font-size: 13px; color: #e57373; margin-bottom: 10px; }
          .notes-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
          }
          .note-card {
            padding: 15px;
            border-radius: 8px;
          }
          .note-card.emergency { background: #ffebee; border-left: 4px solid #ef5350; }
          .note-card.classroom { background: #fff8e1; border-left: 4px solid #D4A853; }
          .note-card.students { background: #e8f5e9; border-left: 4px solid #66bb6a; }
          .note-title { font-weight: 600; font-size: 14px; margin-bottom: 8px; }
          .note-content { font-size: 13px; line-height: 1.5; }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e8e0d5;
            text-align: center;
            font-size: 12px;
            color: #999;
          }
          @media print {
            body { padding: 20px; }
            .activity-card, .backup-card { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📋 ${plan.title}</h1>
          <div class="meta">
            <span>📅 ${formatDate(plan.date)}</span>
            <span>📚 ${plan.gradeLevel || 'Not specified'}</span>
            <span>📖 ${plan.subject || 'General'}</span>
          </div>
        </div>

        ${schedule.length > 0 ? `
          <h2>Daily Schedule</h2>
          ${schedule.map(item => {
            const time = item.time || [item.startTime, item.endTime].filter(Boolean).join(' - ') || 'TBD';
            const title = item.activity || item.title || 'Activity';
            const description = item.description || item.notes;
            return `
              <div class="schedule-item">
                <div class="schedule-time">${time}</div>
                <div class="schedule-content">
                  <div class="schedule-title">${title}</div>
                  ${description ? `<div class="schedule-desc">${description}</div>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        ` : ''}

        ${activities.length > 0 ? `
          <h2>Detailed Activities</h2>
          ${activities.map(activity => {
            const objectives = normalizeList(activity.objectives);
            const materialsList = normalizeList(activity.materials);
            const stepSource = Array.isArray(activity.stepByStep)
              ? (activity.stepByStep.length ? activity.stepByStep : activity.instructions)
              : (activity.stepByStep || activity.instructions);
            const steps = normalizeList(stepSource);
            return `
              <div class="activity-card">
                <div class="activity-header">
                  <div class="activity-title">${activity.name || activity.title || 'Activity'}</div>
                  ${activity.duration ? `<div class="activity-duration">${activity.duration} min</div>` : ''}
                </div>

                ${objectives.length > 0 ? `
                  <div class="activity-section">
                    <div class="activity-section-title">🎯 Objectives</div>
                    <ul class="objectives-list">
                      ${objectives.map(obj => `<li>${obj}</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}

                ${activity.description && objectives.length === 0 ? `
                  <p style="margin-top: 10px; font-size: 14px;">${activity.description}</p>
                ` : ''}

                ${materialsList.length > 0 ? `
                  <div class="activity-section">
                    <div class="activity-section-title">📦 Materials Needed</div>
                    <div class="materials-tags">
                      ${materialsList.map(m => `<span class="material-tag">${m}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}

                ${steps.length > 0 ? `
                  <div class="activity-section">
                    <div class="activity-section-title">📝 Step-by-Step Instructions</div>
                    <ol class="steps-list">
                      ${steps.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                  </div>
                ` : ''}

                ${activity.assessmentTips ? `
                  <div class="tip-box">
                    <strong>💡 Assessment Tip:</strong> ${activity.assessmentTips}
                  </div>
                ` : ''}

                ${activity.differentiationNotes ? `
                  <div class="tip-box warning">
                    <strong>🔄 Differentiation:</strong> ${activity.differentiationNotes}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        ` : ''}

        ${materials.length > 0 ? `
          <h2>Materials & Locations</h2>
          <div class="materials-grid">
            ${materials.map(mat => `
              <div class="material-card">
                <div class="material-name">${mat.item || mat.material || 'Material'}</div>
                ${mat.location ? `<div class="material-detail">📍 ${mat.location}</div>` : ''}
                ${mat.quantity ? `<div class="material-detail">📊 ${mat.quantity}</div>` : ''}
                ${mat.notes ? `<div class="material-detail">${mat.notes}</div>` : ''}
                ${mat.alternatives && mat.alternatives.length > 0 ? `
                  <div class="material-detail" style="color: #ff9800;">🔄 Alt: ${mat.alternatives.join(', ')}</div>
                ` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${backupActivities.length > 0 ? `
          <h2>Backup Activities (If Technology Fails)</h2>
          ${backupActivities.map(backup => {
            const materialsList = normalizeList(backup.materials);
            const instructionsList = normalizeList(backup.instructions);
            return `
              <div class="backup-card">
                <div class="backup-header">
                  <div class="backup-title">⚡ ${backup.name || backup.title || 'Backup Activity'}</div>
                  ${backup.duration ? `<div class="activity-duration">${backup.duration} min</div>` : ''}
                </div>
                ${backup.whenToUse ? `<div class="backup-when">When to use: ${backup.whenToUse}</div>` : ''}
                ${materialsList.length > 0 ? `
                  <div style="margin-bottom: 10px;">
                    <strong style="font-size: 13px;">Materials:</strong>
                    <div class="materials-tags" style="margin-top: 5px;">
                      ${materialsList.map(m => `<span class="material-tag">${m}</span>`).join('')}
                    </div>
                  </div>
                ` : ''}
                ${instructionsList.length > 0 ? `
                  <ol class="steps-list">
                    ${instructionsList.map(inst => `<li>${inst}</li>`).join('')}
                  </ol>
                ` : ''}
              </div>
            `;
          }).join('')}
        ` : ''}

        <h2>Important Information</h2>
        <div class="notes-grid">
          ${emergencyText ? `
            <div class="note-card emergency">
              <div class="note-title">🚨 Emergency Procedures</div>
              <div class="note-content">${emergencyText}</div>
            </div>
          ` : ''}
          ${classroomText ? `
            <div class="note-card classroom">
              <div class="note-title">📝 Classroom Notes</div>
              <div class="note-content">${classroomText}</div>
            </div>
          ` : ''}
          ${helpfulText ? `
            <div class="note-card students">
              <div class="note-title">👋 Helpful Students</div>
              <div class="note-content">${helpfulText}</div>
            </div>
          ` : ''}
        </div>

        <div class="footer">
          <p>Generated by Orbit Learn • ${formatDate(new Date())}</p>
        </div>
      </body>
      </html>
    `;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatShortDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const headerActions = (
    <button
      onClick={handleCreateNew}
      className="teacher-btn-primary flex items-center gap-2"
    >
      <Plus className="w-4 h-4" />
      <span className="hidden sm:inline">Create Sub Plan</span>
    </button>
  );

  return (
    <TeacherLayout
      title="Substitute Plans"
      subtitle="Create emergency sub plans for your classroom"
      headerActions={headerActions}
      backTo="/teacher/dashboard"
      backLabel="Back to Dashboard"
    >
      <div className="max-w-6xl mx-auto">
        {/* Try a Sample */}
        {subPlans.length === 0 && !loading && (
          <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-teacher-gold/8 to-transparent border border-teacher-gold/15">
            <span className="text-sm text-teacher-inkLight">First time? Try a sample:</span>
            <TrySampleButton
              label="Full Day — 2nd Grade"
              onClick={() => {
                setFormData(createSubPlanFormState({
                  title: 'Full Day Sub Plan — 2nd Grade',
                  gradeLevel: '2',
                  subject: 'Math',
                  timePeriod: 'full_day',
                  classroomNotes: 'Students sit in table groups of 4. Morning meeting starts at 8:15. Lunch helpers are posted on the door.',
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
          className="mb-6 p-4 bg-gradient-to-r from-teacher-chalk/10 to-teacher-sage/10 rounded-xl border border-teacher-chalk/20 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teacher-chalk/20 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-teacher-chalk" />
            </div>
            <div>
              <p className="font-medium text-teacher-ink">Emergency Sub Plans</p>
              <p className="text-sm text-teacher-inkLight">
                Generate comprehensive plans for substitute teachers in one click
              </p>
            </div>
          </div>
          {isDownloadPricing ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-chalk/20 text-teacher-chalk text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              Free to generate
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-teacher-chalk/20 text-teacher-chalk text-sm font-medium">
              <Zap className="w-4 h-4" />
              ~5 credits per plan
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
            <Loader2 className="w-10 h-10 text-teacher-chalk animate-spin mb-4" />
            <p className="text-teacher-inkLight">Loading your substitute plans...</p>
          </div>
        ) : subPlans.length === 0 ? (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="teacher-card p-12 text-center"
          >
            <div className="relative w-24 h-24 mx-auto mb-6">
              <OllieAvatar size="xl" />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-teacher-chalk flex items-center justify-center shadow-lg">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-teacher-ink mb-2">
              No Substitute Plans Yet
            </h3>
            <p className="text-teacher-inkLight max-w-md mx-auto mb-6">
              Be prepared for unexpected absences! Create detailed substitute teacher plans that include schedules, activities, and all the information a sub needs to keep your classroom running smoothly.
            </p>
            <button
              onClick={handleCreateNew}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Your First Sub Plan
            </button>
          </motion.div>
        ) : (
          /* Sub Plans List */
          <div className="space-y-4">
            {subPlans.map((plan, index) => {
              const schedulePreview = Array.isArray(plan.schedule) ? plan.schedule : [];
              const emergencyPreview = getPlanEmergencyText(plan);
              const helpfulPreview = getPlanHelpfulText(plan);
              const classroomPreview = getPlanClassroomText(plan);
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="teacher-card overflow-hidden"
                >
                {/* Plan Header */}
                <div
                  className="p-5 cursor-pointer hover:bg-teacher-paper/50 transition-colors"
                  onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight flex items-center justify-center text-white">
                        <ClipboardList className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-teacher-ink">{plan.title}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-teacher-inkLight">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            {formatShortDate(plan.date)}
                          </span>
                          {plan.gradeLevel && (
                            <span className="flex items-center gap-1.5">
                              <Users className="w-4 h-4" />
                              Grade {plan.gradeLevel}
                            </span>
                          )}
                          {plan.subject && (
                            <span className="flex items-center gap-1.5">
                              <BookOpen className="w-4 h-4" />
                              {plan.subject}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleViewPlan(plan); }}
                        className="p-2 text-teacher-chalk hover:bg-teacher-chalk/10 rounded-lg transition-colors"
                        title="View Full Plan"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handlePrint(plan); }}
                        className="p-2 text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper rounded-lg transition-colors"
                        title="Print"
                      >
                        <Printer className="w-5 h-5" />
                      </button>
                      {expandedPlan === plan.id ? (
                        <ChevronUp className="w-5 h-5 text-teacher-inkLight" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-teacher-inkLight" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Content */}
                <AnimatePresence>
                  {expandedPlan === plan.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-teacher-ink/5"
                    >
                      <div className="p-5 space-y-4">
                        {/* Quick Schedule Preview */}
                        {schedulePreview.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-teacher-ink mb-3 flex items-center gap-2">
                              <Clock className="w-4 h-4 text-teacher-chalk" />
                              Daily Schedule
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                              {schedulePreview.slice(0, 6).map((item, idx) => (
                                <div
                                  key={idx}
                                  className="p-3 bg-teacher-paper rounded-lg border border-teacher-ink/5"
                                >
                                  <p className="text-xs text-teacher-chalk font-medium">
                                    {item.time || [item.startTime, item.endTime].filter(Boolean).join(' - ') || 'TBD'}
                                  </p>
                                  <p className="text-sm text-teacher-ink font-medium mt-1 truncate">
                                    {item.activity || item.title || 'Activity'}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Key Information */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {emergencyPreview && (
                            <div className="p-3 bg-teacher-coral/5 rounded-lg border border-teacher-coral/10">
                              <div className="flex items-center gap-2 mb-2">
                                <Bell className="w-4 h-4 text-teacher-coral" />
                                <span className="text-xs font-medium text-teacher-coral">Emergency Info</span>
                              </div>
                              <p className="text-sm text-teacher-ink line-clamp-2">
                                {emergencyPreview}
                              </p>
                            </div>
                          )}
                          {helpfulPreview && (
                            <div className="p-3 bg-teacher-sage/5 rounded-lg border border-teacher-sage/10">
                              <div className="flex items-center gap-2 mb-2">
                                <Users className="w-4 h-4 text-teacher-sage" />
                                <span className="text-xs font-medium text-teacher-sage">Helpful Students</span>
                              </div>
                              <p className="text-sm text-teacher-ink line-clamp-2">
                                {helpfulPreview}
                              </p>
                            </div>
                          )}
                          {classroomPreview && (
                            <div className="p-3 bg-teacher-gold/5 rounded-lg border border-teacher-gold/10">
                              <div className="flex items-center gap-2 mb-2">
                                <MapPin className="w-4 h-4 text-teacher-gold" />
                                <span className="text-xs font-medium text-teacher-gold">Classroom Notes</span>
                              </div>
                              <p className="text-sm text-teacher-ink line-clamp-2">
                                {classroomPreview}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 pt-4 border-t border-teacher-ink/5">
                          <button
                            onClick={() => handleViewPlan(plan)}
                            className="flex-1 py-2.5 px-4 bg-teacher-chalk text-white font-medium rounded-lg hover:bg-teacher-chalkLight transition-colors flex items-center justify-center gap-2"
                          >
                            <Eye className="w-4 h-4" />
                            View Full Plan
                          </button>
                          <button
                            onClick={() => handleDuplicate(plan.id)}
                            disabled={actionLoading[plan.id]}
                            className="py-2.5 px-4 bg-teacher-paper text-teacher-ink font-medium rounded-lg hover:bg-teacher-ink/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {actionLoading[plan.id] === 'duplicate' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleRegenerate(plan.id)}
                            disabled={actionLoading[plan.id]}
                            className="py-2.5 px-4 bg-teacher-paper text-teacher-ink font-medium rounded-lg hover:bg-teacher-ink/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                            title="Regenerate Activities"
                          >
                            {actionLoading[plan.id] === 'regenerate' ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDelete(plan.id)}
                            disabled={actionLoading[plan.id]}
                            className="py-2.5 px-4 text-teacher-coral hover:bg-teacher-coral/10 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {actionLoading[plan.id] === 'delete' ? (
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
              );
            })}
          </div>
        )}

        {/* Create Modal - Redesigned Compact Wizard */}
        <AnimatePresence>
          {showCreateModal && (
            <CreateSubPlanModal
              formData={formData}
              setFormData={setFormData}
              generating={generating}
              loadingLessons={loadingLessons}
              availableLessons={availableLessons}
              uploadedFile={uploadedFile}
              fileProcessing={fileProcessing}
              extractedContent={extractedContent}
              fileError={fileError}
              isDragActive={isDragActive}
              getRootProps={getRootProps}
              getInputProps={getInputProps}
              quota={quota}
              isDownloadPricing={isDownloadPricing}
              isTrialActive={isTrialActive}
              onClose={handleCloseModal}
              onToggleLessonSelection={toggleLessonSelection}
              onGeneratePlan={handleGeneratePlan}
              onClearUploadedFile={clearUploadedFile}
              GRADE_LEVELS={GRADE_LEVELS}
              TIME_PERIODS={TIME_PERIODS}
            />
          )}
        </AnimatePresence>

      </div>

      {/* Credit Limit Modal */}
      <FirstGenerationCelebration
        toolType="sub_plan"
        show={showCelebration}
        onDismiss={() => setShowCelebration(false)}
      />
      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...modalProps}
      />
      <DownloadPaywallModal
        isOpen={showPaywall}
        onClose={() => {
          setShowPaywall(false);
          setPaywallLoading(false);
        }}
        contentTitle="Sub Plan"
        access={paywallContext?.access}
        prices={paywallContext?.prices}
        onSubscribe={handlePaywallSubscribe}
        loading={paywallLoading}
      />
    </TeacherLayout>
  );
};

export default SubPlansPage;
