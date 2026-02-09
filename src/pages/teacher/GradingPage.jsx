import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import TeacherProRequiredCard from '../../components/teacher/TeacherProRequiredCard';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import {
  FileText,
  Upload,
  Loader2,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Sparkles,
  ClipboardList,
  User,
  Clock,
  Target,
  Percent,
  Award,
  CheckCircle2,
  Flag,
  Eye,
  Download,
  RefreshCw,
  Plus,
  MoreVertical,
  Trash2,
} from 'lucide-react';

// Subject labels
const SUBJECT_LABELS = {
  MATH: 'Math',
  SCIENCE: 'Science',
  ENGLISH: 'English',
  READING: 'Reading',
  SOCIAL_STUDIES: 'Social Studies',
  HISTORY: 'History',
};

// Curriculum options
const CURRICULUM_OPTIONS = [
  { value: '', label: 'Auto-detect' },
  { value: 'AMERICAN', label: 'American (Common Core)' },
  { value: 'BRITISH', label: 'British (National Curriculum)' },
  { value: 'IB', label: 'IB (PYP)' },
  { value: 'INDIAN_CBSE', label: 'Indian (CBSE)' },
  { value: 'INDIAN_ICSE', label: 'Indian (ICSE)' },
];

// Status badges
const STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700', icon: Clock },
  PROCESSING: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: Loader2 },
  COMPLETED: { label: 'Completed', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  PARTIALLY_COMPLETED: { label: 'Partially Completed', color: 'bg-yellow-100 text-yellow-700', icon: Flag },
  FAILED: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: X },
};

const SUBMISSION_STATUS_CONFIG = {
  PENDING: { label: 'Pending', color: 'bg-gray-100 text-gray-700' },
  GRADED: { label: 'Graded', color: 'bg-green-100 text-green-700' },
  FLAGGED: { label: 'Needs Review', color: 'bg-yellow-100 text-yellow-700' },
  REVIEWED: { label: 'Reviewed', color: 'bg-blue-100 text-blue-700' },
  FINALIZED: { label: 'Finalized', color: 'bg-purple-100 text-purple-700' },
};

const BATCH_LIMITS = {
  MAX_SUBMISSIONS: 100,
  MIN_TEXT_CHARS: 10,
  MAX_TEXT_CHARS: 100000,
  MAX_IDENTIFIER_CHARS: 100,
};

function parseCsvRows(csvText) {
  if (typeof csvText !== 'string') return [];
  // Strip UTF-8 BOM if present.
  let text = csvText;
  if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        // Escaped quote.
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
      continue;
    }

    if (ch === ',') {
      row.push(field);
      field = '';
      continue;
    }

    if (ch === '\n' || ch === '\r') {
      // Handle CRLF as a single newline.
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      continue;
    }

    field += ch;
  }

  // Flush last field/row.
  row.push(field);
  rows.push(row);

  return rows;
}

function normalizeCsvHeaderName(cell) {
  return String(cell || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9_]/g, '');
}

function detectCsvColumns(firstRow) {
  const idHeaders = new Set([
    'studentidentifier',
    'student_id',
    'studentid',
    'student',
    'studentname',
    'name',
    'identifier',
    'id',
    'studentnumber',
  ]);
  const textHeaders = new Set([
    'text',
    'submission',
    'submissiontext',
    'essay',
    'response',
    'writing',
    'answer',
    'content',
    'work',
  ]);

  const normalized = (firstRow || []).map(normalizeCsvHeaderName);
  let idIndex = -1;
  let textIndex = -1;

  for (let i = 0; i < normalized.length; i++) {
    if (idIndex === -1 && idHeaders.has(normalized[i])) idIndex = i;
    if (textIndex === -1 && textHeaders.has(normalized[i])) textIndex = i;
  }

  const hasHeader = idIndex !== -1 || textIndex !== -1;
  if (!hasHeader) return { hasHeader: false, idIndex: 0, textIndex: 1 };

  // Fill in missing column indices (best-effort).
  if (idIndex === -1) idIndex = 0;
  if (textIndex === -1) textIndex = idIndex === 0 ? 1 : 0;

  return { hasHeader: true, idIndex, textIndex };
}

function parseCsvToBatchSubmissions(csvText) {
  const rows = parseCsvRows(csvText);
  const nonEmptyRows = rows.filter(r => (r || []).some(c => String(c || '').trim().length > 0));
  if (nonEmptyRows.length === 0) return { submissions: [], hasHeader: false };

  const firstRow = nonEmptyRows[0];
  const { hasHeader, idIndex, textIndex } = detectCsvColumns(firstRow);

  const start = hasHeader ? 1 : 0;
  const submissions = [];
  for (let i = start; i < nonEmptyRows.length; i++) {
    const r = nonEmptyRows[i] || [];
    const studentIdentifier = String(r[idIndex] || '').trim();
    const text = String(r[textIndex] || '').trim();
    if (!studentIdentifier && !text) continue;
    submissions.push({ studentIdentifier, text });
  }

  return { submissions, hasHeader };
}

function getBatchRowValidation(row) {
  const studentIdentifier = (row?.studentIdentifier || '').trim();
  const text = (row?.text || '').trim();
  const idLen = studentIdentifier.length;
  const textLen = text.length;

  const isBlank = idLen === 0 && textLen === 0;
  const idTooLong = idLen > BATCH_LIMITS.MAX_IDENTIFIER_CHARS;
  const textTooLong = textLen > BATCH_LIMITS.MAX_TEXT_CHARS;
  const textTooShort = textLen > 0 && textLen < BATCH_LIMITS.MIN_TEXT_CHARS;
  const isReady =
    idLen > 0 &&
    !idTooLong &&
    textLen >= BATCH_LIMITS.MIN_TEXT_CHARS &&
    !textTooLong;

  return {
    studentIdentifier,
    text,
    idLen,
    textLen,
    isBlank,
    idTooLong,
    textTooLong,
    textTooShort,
    isReady,
  };
}

// ============================================================================
// RUBRIC SELECTOR
// ============================================================================
const RubricSelector = ({ rubrics, selectedId, onSelect, loading }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selected = rubrics.find(r => r.id === selectedId);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg flex items-center justify-between hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-teacher-blue/20"
      >
        {loading ? (
          <span className="text-gray-400 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading rubrics...
          </span>
        ) : selected ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teacher-blue/10 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-teacher-blue" />
            </div>
            <div className="text-left">
              <div className="font-medium text-gray-900">{selected.name}</div>
              <div className="text-sm text-gray-500">
                {selected.subject && SUBJECT_LABELS[selected.subject]} • Max {selected.maxScore} pts
              </div>
            </div>
          </div>
        ) : (
          <span className="text-gray-500">Select a rubric...</span>
        )}
        <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-20 w-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 max-h-64 overflow-auto"
            >
              {rubrics.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  No rubrics available. Create one first.
                </div>
              ) : (
                rubrics.map((rubric) => (
                  <button
                    key={rubric.id}
                    onClick={() => { onSelect(rubric.id); setIsOpen(false); }}
                    className={`w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 text-left ${
                      rubric.id === selectedId ? 'bg-teacher-blue/5' : ''
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      rubric.id === selectedId ? 'bg-teacher-blue/20' : 'bg-gray-100'
                    }`}>
                      <ClipboardList className={`w-5 h-5 ${
                        rubric.id === selectedId ? 'text-teacher-blue' : 'text-gray-500'
                      }`} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{rubric.name}</div>
                      <div className="text-sm text-gray-500">
                        {rubric.subject && SUBJECT_LABELS[rubric.subject]} • Max {rubric.maxScore} pts
                      </div>
                    </div>
                    {rubric.id === selectedId && (
                      <Check className="w-5 h-5 text-teacher-blue ml-auto" />
                    )}
                  </button>
                ))
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// GRADING JOB CARD
// ============================================================================
const GradingJobCard = ({ job, onClick }) => {
  const StatusIcon = STATUS_CONFIG[job.status]?.icon || Clock;
  const progress = job.totalSubmissions > 0
    ? Math.round(((job.gradedCount + job.errorCount) / job.totalSubmissions) * 100)
    : 0;

  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="w-full p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow text-left"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{job.name}</h3>
          <p className="text-sm text-gray-500">{job.rubric?.name}</p>
        </div>
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[job.status]?.color}`}>
          <StatusIcon className={`w-3 h-3 ${job.status === 'PROCESSING' ? 'animate-spin' : ''}`} />
          {STATUS_CONFIG[job.status]?.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>{job.gradedCount} of {job.totalSubmissions} graded</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              job.status === 'FAILED' ? 'bg-red-500' : 'bg-teacher-blue'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        {job.errorCount > 0 && (
          <span className="text-red-600 flex items-center gap-1">
            <Flag className="w-4 h-4" /> {job.errorCount} flagged
          </span>
        )}
        <span className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {new Date(job.createdAt).toLocaleDateString()}
        </span>
      </div>
    </motion.button>
  );
};

// ============================================================================
// MAIN PAGE
// ============================================================================
export default function GradingPage() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { quota } = useTeacherAuth();
  const isTrialActive = Boolean(quota?.trial?.isActive);
  const isDownloadPricing = quota?.pricingModel === 'DOWNLOADS';

  // State
  const [rubrics, setRubrics] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedRubricId, setSelectedRubricId] = useState('');
  const [curriculumType, setCurriculumType] = useState('');
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [submission, setSubmission] = useState('');
  const [loadingRubrics, setLoadingRubrics] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState(null);
  const [tokenEstimate, setTokenEstimate] = useState(null);
  const [showHistory, setShowHistory] = useState(true);
  const [mode, setMode] = useState('single'); // 'single' | 'batch'
  const [proRequired, setProRequired] = useState(false);

  // Batch grading state
  const [batchName, setBatchName] = useState('');
  const [batchDescription, setBatchDescription] = useState('');
  const [batchSubmissions, setBatchSubmissions] = useState([
    { studentIdentifier: '', text: '' },
  ]);
  const csvInputRef = useRef(null);
  const [csvImportStatus, setCsvImportStatus] = useState(null);

  // Credit limit
  const { showCreditModal, closeCreditModal, checkCreditsAndProceed } = useTeacherCreditLimit();

  // Load rubrics
  useEffect(() => {
    const loadRubrics = async () => {
      try {
        const response = await teacherAPI.listRubrics({ limit: 100 });
        if (response.success) {
          setRubrics(response.data || []);
        }
      } catch (err) {
        if (err?.code === 'PRO_REQUIRED') {
          setProRequired(true);
        } else {
          console.error('Failed to load rubrics:', err);
        }
      } finally {
        setLoadingRubrics(false);
      }
    };
    loadRubrics();
  }, []);

  // Load grading jobs
  const loadJobs = useCallback(async () => {
    try {
      setLoadingJobs(true);
      const response = await teacherAPI.listGradingJobs({ limit: 10 });
      if (response.success) {
        setJobs(response.data || []);
      }
    } catch (err) {
      if (err?.code === 'PRO_REQUIRED') {
        setProRequired(true);
      } else {
        console.error('Failed to load jobs:', err);
      }
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // Estimate tokens when rubric or submission changes
  useEffect(() => {
    const submissionTexts = mode === 'single'
      ? (submission ? [submission] : [])
      : batchSubmissions
          .map(s => (s.text || '').trim())
          .filter(t => t.length >= BATCH_LIMITS.MIN_TEXT_CHARS && t.length <= BATCH_LIMITS.MAX_TEXT_CHARS);

    const avgLength = submissionTexts.length > 0
      ? Math.round(submissionTexts.reduce((sum, t) => sum + t.length, 0) / submissionTexts.length)
      : 0;

    if (!selectedRubricId || avgLength <= 0) {
      setTokenEstimate(null);
      return;
    }

    const estimateTokens = async () => {
      try {
        const response = await teacherAPI.estimateGradingTokens({
          rubricId: selectedRubricId,
          contentLength: Math.min(avgLength, BATCH_LIMITS.MAX_TEXT_CHARS),
        });
        if (response.success) {
          setTokenEstimate(response.data);
        }
      } catch (err) {
        console.error('Failed to estimate tokens:', err);
      }
    };

    const debounce = setTimeout(estimateTokens, 500);
    return () => clearTimeout(debounce);
  }, [selectedRubricId, mode, submission, batchSubmissions]);

  const downloadBatchCsvTemplate = () => {
    const template =
      'studentIdentifier,text\n' +
      'Student 1,"Example submission text (10+ characters)."\n' +
      'Student 2,"Another example submission, with commas, quotes ""like this"", and new lines.\nSecond line here."';
    const blob = new Blob([template], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'batch_grading_template.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCsvImportClick = () => {
    setCsvImportStatus(null);
    csvInputRef.current?.click();
  };

  const handleCsvFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setCsvImportStatus({ type: 'info', message: 'Importing CSV...' });
      const text = await file.text();
      const { submissions, hasHeader } = parseCsvToBatchSubmissions(text);

      if (!submissions || submissions.length === 0) {
        setCsvImportStatus({ type: 'error', message: 'No valid rows found. Expected columns: studentIdentifier + text.' });
        return;
      }

      const imported = submissions
        .map(s => ({
          studentIdentifier: (s.studentIdentifier || '').trim(),
          text: (s.text || '').trim(),
        }))
        .filter(s => s.studentIdentifier || s.text);

      if (imported.length === 0) {
        setCsvImportStatus({ type: 'error', message: 'No non-empty rows found in CSV.' });
        return;
      }

      const existingHasData = batchSubmissions.some(r => (r.studentIdentifier || '').trim() || (r.text || '').trim());
      const replace = !existingHasData || window.confirm('Replace the current batch list with the imported CSV?\n\nOK = replace\nCancel = append');

      let next = replace ? imported : [...batchSubmissions, ...imported];
      const trimmedCount = Math.max(0, next.length - BATCH_LIMITS.MAX_SUBMISSIONS);
      if (trimmedCount > 0) next = next.slice(0, BATCH_LIMITS.MAX_SUBMISSIONS);
      if (next.length === 0) next = [{ studentIdentifier: '', text: '' }];

      setBatchSubmissions(next);

      // Warnings summary
      const idTooLongCount = imported.filter(r => (r.studentIdentifier || '').length > BATCH_LIMITS.MAX_IDENTIFIER_CHARS).length;
      const textTooLongCount = imported.filter(r => (r.text || '').length > BATCH_LIMITS.MAX_TEXT_CHARS).length;

      const warnings = [];
      if (!hasHeader) warnings.push('No header detected (used first two columns).');
      if (trimmedCount > 0) warnings.push(`Trimmed to ${BATCH_LIMITS.MAX_SUBMISSIONS} rows.`);
      if (idTooLongCount > 0) warnings.push(`${idTooLongCount} identifier(s) exceed ${BATCH_LIMITS.MAX_IDENTIFIER_CHARS} chars.`);
      if (textTooLongCount > 0) warnings.push(`${textTooLongCount} submission(s) exceed ${BATCH_LIMITS.MAX_TEXT_CHARS.toLocaleString()} chars.`);

      setCsvImportStatus(
        warnings.length > 0
          ? { type: 'warning', message: `Imported ${Math.min(imported.length, BATCH_LIMITS.MAX_SUBMISSIONS)} row(s). ${warnings.join(' ')}` }
          : { type: 'success', message: `Imported ${imported.length} row(s).` }
      );
    } catch (err) {
      console.error('CSV import failed:', err);
      setCsvImportStatus({ type: 'error', message: err?.message || 'CSV import failed. Please try again.' });
    } finally {
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  };

  // Handle single grading
  const handleGrade = async () => {
    if (!selectedRubricId) {
      setError('Please select a rubric');
      return;
    }

    if (mode === 'single') {
      const trimmedSubmission = (submission || '').trim();
      const trimmedIdentifier = (studentIdentifier || '').trim();
      if (!trimmedSubmission) {
        setError('Please enter the student submission');
        return;
      }
      if (trimmedSubmission.length < BATCH_LIMITS.MIN_TEXT_CHARS) {
        setError(`Submission must be at least ${BATCH_LIMITS.MIN_TEXT_CHARS} characters`);
        return;
      }
      if (trimmedSubmission.length > BATCH_LIMITS.MAX_TEXT_CHARS) {
        setError(`Submission is too long (max ${BATCH_LIMITS.MAX_TEXT_CHARS.toLocaleString()} characters)`);
        return;
      }
      if (trimmedIdentifier.length > BATCH_LIMITS.MAX_IDENTIFIER_CHARS) {
        setError(`Student identifier is too long (max ${BATCH_LIMITS.MAX_IDENTIFIER_CHARS} characters)`);
        return;
      }
    } else {
      const rowValidations = batchSubmissions.map(getBatchRowValidation);
      const oversizeIssues = rowValidations
        .map((r, idx) => ({ ...r, idx }))
        .filter(r => !r.isBlank && (r.idTooLong || r.textTooLong));

      if (oversizeIssues.length > 0) {
        const preview = oversizeIssues.slice(0, 3).map(r => {
          const parts = [];
          if (r.idTooLong) parts.push(`identifier > ${BATCH_LIMITS.MAX_IDENTIFIER_CHARS}`);
          if (r.textTooLong) parts.push(`text > ${BATCH_LIMITS.MAX_TEXT_CHARS.toLocaleString()}`);
          return `Row ${r.idx + 1}: ${parts.join(' and ')}`;
        });
        setError(`Fix these rows before starting batch grading: ${preview.join('; ')}${oversizeIssues.length > 3 ? ` (+${oversizeIssues.length - 3} more)` : ''}`);
        return;
      }

      const validBatchSubmissions = rowValidations
        .filter(r => r.isReady)
        .map(r => ({ studentIdentifier: r.studentIdentifier, text: r.text }));

      if (validBatchSubmissions.length === 0) {
        setError('Add at least one student submission (identifier + text)');
        return;
      }
      if (validBatchSubmissions.length > BATCH_LIMITS.MAX_SUBMISSIONS) {
        setError(`Batch jobs support up to ${BATCH_LIMITS.MAX_SUBMISSIONS} submissions. You have ${validBatchSubmissions.length} ready.`);
        return;
      }
    }

    const validBatchSubmissions = mode === 'batch'
      ? batchSubmissions
          .map(getBatchRowValidation)
          .filter(r => r.isReady)
          .map(r => ({ studentIdentifier: r.studentIdentifier, text: r.text }))
      : [];

    const estimatedCreditsPerSubmission = tokenEstimate?.estimatedCredits || 5;
    const estimatedCredits = mode === 'single'
      ? estimatedCreditsPerSubmission
      : estimatedCreditsPerSubmission * validBatchSubmissions.length;

    const proceed = await checkCreditsAndProceed(estimatedCredits);
    if (!proceed) return;

    try {
      setGrading(true);
      setError(null);

      if (mode === 'single') {
        const response = await teacherAPI.gradeSingleSubmission({
          rubricId: selectedRubricId,
          studentSubmission: (submission || '').trim(),
          studentIdentifier: (studentIdentifier || '').trim() || undefined,
          curriculumType: curriculumType || undefined,
        });

        if (response.success) {
          // Navigate to the submission review page
          navigate(`/teacher/grading/submissions/${response.data.id}`);
        }
      } else {
        const name = batchName.trim() || `Batch Grade - ${new Date().toLocaleDateString()}`;
        const response = await teacherAPI.createBatchGradingJob({
          rubricId: selectedRubricId,
          name,
          description: batchDescription.trim() ? batchDescription.trim() : undefined,
          submissions: validBatchSubmissions,
          curriculumType: curriculumType || undefined,
        });

        if (response.success) {
          navigate(`/teacher/grading/jobs/${response.data.id}`);
        }
      }
    } catch (err) {
      console.error('Grading failed:', err);
      setError(err.message || 'Grading failed. Please try again.');
    } finally {
      setGrading(false);
    }
  };

  // Navigate to job details
  const handleViewJob = (job) => {
    navigate(`/teacher/grading/jobs/${job.id}`);
  };

  const validBatchCount = batchSubmissions.filter(s => getBatchRowValidation(s).isReady).length;
  const estimatedCreditsPerSubmission = tokenEstimate?.estimatedCredits || 5;
  const estimatedCreditsTotal = mode === 'single'
    ? estimatedCreditsPerSubmission
    : estimatedCreditsPerSubmission * validBatchCount;

  return (
    <TeacherLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-teacher-gold" />
            AI Writing Grader
          </h1>
          <p className="text-gray-600 mt-1">
            Grade essays and written work using AI-powered rubric assessment
          </p>
        </div>

        {proRequired ? (
          <TeacherProRequiredCard
            title="AI Grading is a Teacher Pro feature"
            description="Upgrade to Teacher Pro to unlock rubrics, AI grading, and batch processing."
          />
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Grading Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Error message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                  <X className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {/* Mode */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-900">Grading Mode</h2>
                <div className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
                  <button
                    onClick={() => setMode('single')}
                    className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                      mode === 'single'
                        ? 'bg-teacher-blue text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Single
                  </button>
                  <button
                    onClick={() => setMode('batch')}
                    className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                      mode === 'batch'
                        ? 'bg-teacher-blue text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Batch
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                {mode === 'single'
                  ? 'Grade one submission and jump straight into review.'
                  : 'Grade a whole set of student papers in one job (with progress + export).'}
              </p>
            </div>

            {/* Rubric Selection */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Select Rubric</h2>
                <button
                  onClick={() => navigate(buildPath('/teacher/rubrics/new'))}
                  className="text-sm text-teacher-blue hover:text-teacher-blue/80 flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Create New
                </button>
              </div>

              <RubricSelector
                rubrics={rubrics}
                selectedId={selectedRubricId}
                onSelect={setSelectedRubricId}
                loading={loadingRubrics}
              />

              {rubrics.length === 0 && !loadingRubrics && (
                <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-700">
                    You need to create a rubric before grading.{' '}
                    <button
                      onClick={() => navigate(buildPath('/teacher/rubrics'))}
                      className="font-medium underline"
                    >
                      Create a rubric
                    </button>
                  </p>
                </div>
              )}
            </div>

            {/* Submission Input */}
            {mode === 'single' ? (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Student Submission</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Student Identifier (optional)
                    </label>
                    <input
                      type="text"
                      value={studentIdentifier}
                      onChange={(e) => setStudentIdentifier(e.target.value)}
                      placeholder="e.g., Student #1, John D."
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Curriculum Style
                    </label>
                    <select
                      value={curriculumType}
                      onChange={(e) => setCurriculumType(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
                    >
                      {CURRICULUM_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Feedback style will match this curriculum
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Essay / Written Work *
                  </label>
                  <textarea
                    value={submission}
                    onChange={(e) => setSubmission(e.target.value)}
                    placeholder="Paste the student's essay or written work here..."
                    rows={12}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none font-mono text-sm"
                  />
                  <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
                    <span>{submission.length.toLocaleString()} characters</span>
                    {tokenEstimate && (
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-4 h-4" />
                        {isDownloadPricing ? 'Free to generate' : `~${tokenEstimate.estimatedCredits} credits`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Batch Submissions</h2>

                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={handleCsvFileSelected}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Job Name
                    </label>
                    <input
                      type="text"
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder={`e.g., Week 3 Essays`}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Leave blank and we will name it for you.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Curriculum Style
                    </label>
                    <select
                      value={curriculumType}
                      onChange={(e) => setCurriculumType(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
                    >
                      {CURRICULUM_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Feedback style will match this curriculum
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    value={batchDescription}
                    onChange={(e) => setBatchDescription(e.target.value)}
                    placeholder="e.g., Persuasive writing prompt about school uniforms"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <button
                    type="button"
                    onClick={handleCsvImportClick}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium"
                  >
                    <Upload className="w-4 h-4" />
                    Import CSV
                  </button>
                  <button
                    type="button"
                    onClick={downloadBatchCsvTemplate}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium"
                  >
                    <Download className="w-4 h-4" />
                    Download template
                  </button>

                  {csvImportStatus?.message && (
                    <span
                      className={`text-sm ${
                        csvImportStatus.type === 'error'
                          ? 'text-red-700'
                          : csvImportStatus.type === 'warning'
                            ? 'text-yellow-800'
                            : csvImportStatus.type === 'success'
                              ? 'text-green-700'
                              : 'text-gray-600'
                      }`}
                    >
                      {csvImportStatus.message}
                    </span>
                  )}
                </div>

                <div className="space-y-4">
                  {batchSubmissions.map((row, idx) => {
                    const v = getBatchRowValidation(row);
                    return (
                      <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-medium text-gray-800">Student {idx + 1}</span>
                          </div>
                          <button
                            onClick={() => setBatchSubmissions(prev => prev.filter((_, i) => i !== idx))}
                            disabled={batchSubmissions.length <= 1}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Remove"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Identifier *
                            </label>
                            <input
                              type="text"
                              value={row.studentIdentifier}
                              onChange={(e) => setBatchSubmissions(prev => prev.map((r, i) => i === idx ? { ...r, studentIdentifier: e.target.value } : r))}
                              placeholder="e.g., Student #12"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue bg-white"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs font-medium text-gray-600 mb-1">
                              Submission Text *
                            </label>
                            <textarea
                              value={row.text}
                              onChange={(e) => setBatchSubmissions(prev => prev.map((r, i) => i === idx ? { ...r, text: e.target.value } : r))}
                              placeholder="Paste the student's writing here..."
                              rows={5}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teacher-blue/20 focus:border-teacher-blue resize-none font-mono text-sm bg-white"
                            />
                            <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
                              <span>{(row.text || '').length.toLocaleString()} chars</span>
                              {v.isReady ? (
                                <span className="text-green-700 flex items-center gap-1">
                                  <Check className="w-3.5 h-3.5" />
                                  Ready
                                </span>
                              ) : (
                                <span className="text-gray-500">
                                  {v.idLen === 0
                                    ? 'Identifier required'
                                    : v.idTooLong
                                      ? `Identifier max ${BATCH_LIMITS.MAX_IDENTIFIER_CHARS} chars`
                                      : v.textLen === 0
                                        ? 'Text required'
                                        : v.textTooShort
                                          ? `${BATCH_LIMITS.MIN_TEXT_CHARS}+ chars required`
                                          : v.textTooLong
                                            ? `Text max ${BATCH_LIMITS.MAX_TEXT_CHARS.toLocaleString()} chars`
                                            : 'Fix fields to continue'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => setBatchSubmissions(prev => [...prev, { studentIdentifier: '', text: '' }])}
                    disabled={batchSubmissions.length >= BATCH_LIMITS.MAX_SUBMISSIONS}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                    Add Student {batchSubmissions.length >= BATCH_LIMITS.MAX_SUBMISSIONS ? `(max ${BATCH_LIMITS.MAX_SUBMISSIONS})` : ''}
                  </button>

                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{validBatchCount} submission{validBatchCount === 1 ? '' : 's'} ready</span>
                    {tokenEstimate && validBatchCount > 0 && (
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-4 h-4" />
                        {isDownloadPricing
                          ? 'Free to generate'
                          : `~${estimatedCreditsPerSubmission} credits each (${estimatedCreditsTotal} total)`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Grade Button */}
            <div className="flex items-center justify-end gap-4">
              <button
                onClick={handleGrade}
                disabled={grading || !selectedRubricId || (mode === 'single' ? !submission.trim() : validBatchCount === 0)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-teacher-blue text-white rounded-lg font-medium hover:bg-teacher-blue/90 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {grading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {mode === 'single' ? 'Grading...' : 'Starting Batch...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    {mode === 'single' ? 'Grade Submission' : 'Start Batch Grading'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sidebar - Recent Jobs */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <h2 className="font-semibold text-gray-900">Recent Grading Jobs</h2>
                {showHistory ? (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 border-t border-gray-100">
                      {loadingJobs ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
                        </div>
                      ) : jobs.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <FileText className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                          <p>No grading jobs yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {jobs.map((job) => (
                            <GradingJobCard
                              key={job.id}
                              job={job}
                              onClick={() => handleViewJob(job)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Stats */}
            <div className="bg-gradient-to-br from-teacher-blue/5 to-teacher-gold/5 rounded-xl border border-teacher-blue/10 p-4">
              <h3 className="font-medium text-gray-900 mb-3">
                {isDownloadPricing ? 'Grading' : 'Grading Credits'}
              </h3>
              {isDownloadPricing ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status</span>
                    <span className="font-medium text-gray-900">Free to generate</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Generate and preview for free. No credits required.
                  </p>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Available</span>
                      <span className="font-medium text-gray-900">
                        {isTrialActive
                          ? 'Unlimited credits'
                          : `${(quota?.credits?.remaining ?? 0).toLocaleString()} credits`}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Cost per essay</span>
                      <span className="text-sm text-gray-500">~4-5 credits</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    Credits are used for AI analysis. Upgrade for more.
                  </p>
                </>
              )}
            </div>

            {/* Tips */}
            <div className="bg-white rounded-xl border border-gray-200 p-4">
              <h3 className="font-medium text-gray-900 mb-2">Tips for Best Results</h3>
              <ul className="text-sm text-gray-600 space-y-1.5">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Use rubrics that match the assignment type
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Select the correct curriculum for feedback style
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  Review flagged submissions manually
                </li>
              </ul>
            </div>
          </div>
        </div>
        )}

        {/* Credit Modal */}
        <TeacherCreditLimitModal
          isOpen={showCreditModal}
          onClose={closeCreditModal}
          quota={quota}
        />
      </div>
    </TeacherLayout>
  );
}
