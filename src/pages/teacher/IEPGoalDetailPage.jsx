import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { teacherAPI } from '../../services/api/teacherAPI';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import DownloadPaywallModal from '../../components/teacher/DownloadPaywallModal';
import {
  Target,
  ArrowLeft,
  Loader2,
  Check,
  Copy,
  AlertCircle,
  Settings,
  Clock,
  TrendingUp,
  GraduationCap,
  BookOpen,
  Accessibility,
  Eye,
  MessageSquare,
  Calendar,
  Trash2,
  RefreshCw,
  Download,
  CheckCircle2,
} from 'lucide-react';

// Accommodation category icons
const ACCOMMODATION_ICONS = {
  presentation: Eye,
  response: MessageSquare,
  setting: Settings,
  timing: Clock,
};

// Fallback disability categories
const DISABILITY_LABELS = {
  SPECIFIC_LEARNING_DISABILITY: 'Specific Learning Disability (SLD)',
  SPEECH_LANGUAGE_IMPAIRMENT: 'Speech or Language Impairment',
  OTHER_HEALTH_IMPAIRMENT: 'Other Health Impairment (OHI/ADHD)',
  AUTISM_SPECTRUM: 'Autism Spectrum Disorder',
  INTELLECTUAL_DISABILITY: 'Intellectual Disability',
  EMOTIONAL_DISTURBANCE: 'Emotional Disturbance',
  DEVELOPMENTAL_DELAY: 'Developmental Delay (ages 3-9)',
  MULTIPLE_DISABILITIES: 'Multiple Disabilities',
  HEARING_IMPAIRMENT: 'Hearing Impairment (including Deafness)',
  VISUAL_IMPAIRMENT: 'Visual Impairment (including Blindness)',
  ORTHOPEDIC_IMPAIRMENT: 'Orthopedic Impairment',
  TRAUMATIC_BRAIN_INJURY: 'Traumatic Brain Injury',
  DEAF_BLINDNESS: 'Deaf-Blindness',
};

// Subject area labels
const SUBJECT_LABELS = {
  READING_FLUENCY: 'Reading Fluency',
  READING_COMPREHENSION: 'Reading Comprehension',
  WRITTEN_EXPRESSION: 'Written Expression',
  MATH_CALCULATION: 'Math Calculation',
  MATH_PROBLEM_SOLVING: 'Math Problem Solving',
  SPEECH_ARTICULATION: 'Speech Articulation',
  EXPRESSIVE_LANGUAGE: 'Expressive Language',
  RECEPTIVE_LANGUAGE: 'Receptive Language',
  SOCIAL_SKILLS: 'Social Skills',
  BEHAVIOR_SELF_REGULATION: 'Behavior/Self-Regulation',
  EXECUTIVE_FUNCTIONING: 'Executive Functioning',
  FINE_MOTOR: 'Fine Motor Skills',
  GROSS_MOTOR: 'Gross Motor Skills',
  ADAPTIVE_LIVING_SKILLS: 'Adaptive/Daily Living Skills',
  TRANSITION_VOCATIONAL: 'Transition/Vocational Skills',
};

const IEPGoalDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, refreshQuota } = useTeacherAuth();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedGoalId, setCopiedGoalId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallContext, setPaywallContext] = useState(null);
  const [paywallLoading, setPaywallLoading] = useState(false);

  useEffect(() => {
    loadSession();
  }, [id]);

  const loadSession = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await teacherAPI.getIEPSession(id);
      // Handle different response formats
      const sessionData = result.data?.session || result.session || result;
      setSession(sessionData);
    } catch (err) {
      setError(err.message || 'Failed to load IEP session');
    } finally {
      setLoading(false);
    }
  };

  const formatAccommodationTitle = (category) => {
    if (!category) return 'Other';
    const label = String(category).replace(/_/g, ' ').toLowerCase();
    return label.replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const groupSelectedAccommodations = (items) => {
    if (!Array.isArray(items) || items.length === 0) return [];
    const groups = new Map();
    items.forEach((item) => {
      const category = item?.category || 'other';
      const key = String(category);
      if (!groups.has(key)) {
        groups.set(key, {
          category: key,
          title: formatAccommodationTitle(key),
          accommodations: [],
        });
      }
      groups.get(key).accommodations.push(item);
    });
    return Array.from(groups.values());
  };

  const getGoalsForSession = (data) => {
    const selected = Array.isArray(data?.selectedGoals) ? data.selectedGoals : [];
    if (selected.length > 0) return selected;
    return Array.isArray(data?.generatedGoals) ? data.generatedGoals : [];
  };

  const getAccommodationsForSession = (data) => {
    const selected = Array.isArray(data?.selectedAccommodations) ? data.selectedAccommodations : [];
    if (selected.length > 0) {
      return groupSelectedAccommodations(selected);
    }
    return Array.isArray(data?.accommodations) ? data.accommodations : [];
  };

  const handleCopyGoal = async (goal) => {
    const text = `${goal.goalStatement}\n\nBaseline: ${goal.baseline}\nTarget: ${goal.target}\nMeasurement: ${goal.measurementMethod}\nTimeline: ${goal.timeframe || 'End of IEP period'}`;
    await navigator.clipboard.writeText(text);
    setCopiedGoalId(goal.id);
    setTimeout(() => setCopiedGoalId(null), 2000);
  };

  const handleCopyAll = async () => {
    if (!session) return;

    const goalsToCopy = getGoalsForSession(session);
    const accommodationsToCopy = getAccommodationsForSession(session);

    let text = `IEP GOALS\n${'='.repeat(50)}\n\n`;
    text += `Student: ${session.studentIdentifier || 'N/A'}\n`;
    text += `Grade Level: ${session.gradeLevel}\n`;
    text += `Disability: ${DISABILITY_LABELS[session.disabilityCategory] || session.disabilityCategory}\n`;
    text += `Subject Area: ${SUBJECT_LABELS[session.subjectArea] || session.subjectArea}\n\n`;

    text += `PRESENT LEVELS\n${'-'.repeat(30)}\n${session.presentLevels}\n\n`;

    text += `SMART GOALS\n${'-'.repeat(30)}\n`;
    goalsToCopy.forEach((goal, idx) => {
      text += `\nGoal ${idx + 1}:\n${goal.goalStatement}\n`;
      text += `  Baseline: ${goal.baseline}\n`;
      text += `  Target: ${goal.target}\n`;
      text += `  Measurement: ${goal.measurementMethod}\n`;
      text += `  Timeline: ${goal.timeframe || 'End of IEP period'}\n`;
    });

    text += `\nACCOMMODATIONS\n${'-'.repeat(30)}\n`;
    accommodationsToCopy.forEach(cat => {
      text += `\n${cat.title || cat.category}:\n`;
      (cat.accommodations || []).forEach(item => {
        const label = typeof item === 'object' ? item.accommodation : item;
        if (!label) return;
        text += `  - ${label}\n`;
        const detail = item.rationale || item.description || item.implementationTips;
        if (detail) {
          text += `    ${detail}\n`;
        }
      });
    });

    await navigator.clipboard.writeText(text);
  };

  const escapeHTML = (value) => {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const formatWithLineBreaks = (value) => {
    if (value === undefined || value === null || value === '') return '<span class="muted">N/A</span>';
    return escapeHTML(value).replace(/\r?\n/g, '<br/>');
  };

  const generatePrintHTML = (data) => {
    const goals = getGoalsForSession(data);
    const accommodations = getAccommodationsForSession(data);
    const progressPlans = Array.isArray(data?.progressMonitoring)
      ? data.progressMonitoring
      : data?.progressMonitoring ? [data.progressMonitoring] : [];
    const studentName = data.studentIdentifier || 'IEP Goal Session';
    const disability = DISABILITY_LABELS[data.disabilityCategory] || data.disabilityCategory || 'N/A';
    const subjectArea = SUBJECT_LABELS[data.subjectArea] || data.subjectArea || 'N/A';
    const createdDate = data.createdAt ? formatDate(data.createdAt) : 'N/A';

    const goalsHTML = goals.length
      ? goals.map((goal, idx) => {
        const objectives = Array.isArray(goal.shortTermObjectives) ? goal.shortTermObjectives : [];
        return `
          <div class="goal">
            <div class="goal-header">
              <div class="goal-number">${idx + 1}</div>
              <div class="goal-title">Goal ${idx + 1}</div>
            </div>
            <div class="goal-statement">${formatWithLineBreaks(goal.goalStatement)}</div>
            <div class="goal-meta">
              <div><span class="label">Baseline</span><span>${escapeHTML(goal.baseline || 'N/A')}</span></div>
              <div><span class="label">Target</span><span>${escapeHTML(goal.target || 'N/A')}</span></div>
              <div><span class="label">Measurement</span><span>${escapeHTML(goal.measurementMethod || 'N/A')}</span></div>
              <div><span class="label">Timeline</span><span>${escapeHTML(goal.timeframe || 'End of IEP period')}</span></div>
            </div>
            ${objectives.length ? `
              <div class="objectives">
                <div class="label">Short-Term Objectives</div>
                <ul>
                  ${objectives.map((obj) => `<li>${escapeHTML(obj)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')
      : '<div class="muted">No goals available.</div>';

    const accommodationsHTML = accommodations.length
      ? accommodations.map((cat) => {
        const title = cat.title || cat.category || 'Other';
        const items = Array.isArray(cat.accommodations) ? cat.accommodations : [];
        return `
          <div class="accommodation-group">
            <h3>${escapeHTML(title)}</h3>
            <ul>
              ${items.map((item) => {
                const label = typeof item === 'object' ? item.accommodation : item;
                if (!label) return '';
                const detail = typeof item === 'object'
                  ? (item.rationale || item.description || item.implementationTips)
                  : null;
                return `
                  <li>
                    <span class="item-title">${escapeHTML(label)}</span>
                    ${detail ? `<div class="item-detail">${escapeHTML(detail)}</div>` : ''}
                  </li>
                `;
              }).join('')}
            </ul>
          </div>
        `;
      }).join('')
      : '<div class="muted">No accommodations available.</div>';

    const progressHTML = progressPlans.length
      ? progressPlans.map((plan) => `
        <div class="progress-card">
          <div><span class="label">Assessment Tool</span><span>${escapeHTML(plan?.tool || 'N/A')}</span></div>
          <div><span class="label">Frequency</span><span>${escapeHTML(plan?.frequency || 'N/A')}</span></div>
          <div><span class="label">Data Collection</span><span>${escapeHTML(plan?.dataCollection || 'N/A')}</span></div>
          <div><span class="label">Decision Rules</span><span>${escapeHTML(plan?.decisionRules || 'N/A')}</span></div>
        </div>
      `).join('')
      : '<div class="muted">No progress monitoring plan provided.</div>';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>IEP Goals - ${escapeHTML(studentName)}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: "Georgia", "Times New Roman", serif;
            color: #1E2A3A;
            background: #ffffff;
          }
          .page {
            max-width: 900px;
            margin: 0 auto;
            padding: 36px 32px 48px;
          }
          .header {
            border-bottom: 3px solid #4b3567;
            padding-bottom: 18px;
            margin-bottom: 24px;
          }
          h1 {
            margin: 0;
            font-size: 28px;
            color: #4b3567;
          }
          .meta {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            gap: 6px 20px;
            margin-top: 12px;
            font-size: 13px;
            color: #4b4b4b;
          }
          .meta span { display: block; }
          .section {
            margin-top: 28px;
          }
          .section h2 {
            font-size: 18px;
            color: #4b3567;
            border-bottom: 2px solid #efe7f2;
            padding-bottom: 8px;
            margin: 0 0 14px 0;
          }
          .content {
            font-size: 14px;
            line-height: 1.6;
          }
          .goal {
            border: 1px solid #efe7f2;
            border-radius: 10px;
            padding: 16px;
            margin-bottom: 14px;
            background: #fbf9fd;
            page-break-inside: avoid;
          }
          .goal-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
          }
          .goal-number {
            width: 28px;
            height: 28px;
            border-radius: 8px;
            background: #4b3567;
            color: #fff;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 13px;
          }
          .goal-title {
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #7c6f8e;
          }
          .goal-statement {
            font-size: 15px;
            font-weight: 600;
            margin-bottom: 10px;
            color: #1E2A3A;
          }
          .goal-meta {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px 16px;
            font-size: 13px;
          }
          .goal-meta div {
            padding: 8px 10px;
            border-radius: 8px;
            background: #ffffff;
            border: 1px solid #f1eaf5;
          }
          .label {
            display: block;
            text-transform: uppercase;
            font-size: 10px;
            letter-spacing: 0.08em;
            color: #8b7f98;
            margin-bottom: 4px;
          }
          .objectives {
            margin-top: 12px;
            padding: 10px 12px;
            background: #f2eef7;
            border-radius: 8px;
            font-size: 13px;
          }
          .objectives ul {
            margin: 8px 0 0 18px;
            padding: 0;
          }
          .accommodation-group {
            border: 1px solid #efe2cf;
            border-radius: 10px;
            padding: 14px 16px;
            margin-bottom: 14px;
            background: #fffaf2;
            page-break-inside: avoid;
          }
          .accommodation-group h3 {
            margin: 0 0 10px 0;
            font-size: 15px;
            color: #9a6a1d;
          }
          .accommodation-group ul {
            margin: 0;
            padding-left: 18px;
          }
          .accommodation-group li {
            margin-bottom: 8px;
            font-size: 13px;
          }
          .item-title {
            font-weight: 600;
            display: block;
            color: #1E2A3A;
          }
          .item-detail {
            margin-top: 4px;
            color: #6e6a72;
            font-size: 12px;
          }
          .progress-card {
            border: 1px solid #dbe8dd;
            border-radius: 10px;
            padding: 14px 16px;
            margin-bottom: 12px;
            background: #f6fbf7;
            page-break-inside: avoid;
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px 16px;
            font-size: 13px;
          }
          .muted {
            color: #8b8b8b;
            font-style: italic;
            font-size: 13px;
          }
          @media print {
            body { background: #ffffff; }
            .page { padding: 24px 24px 32px; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <h1>${escapeHTML(studentName)}</h1>
            <div class="meta">
              <span><strong>Grade:</strong> ${escapeHTML(data.gradeLevel || 'N/A')}</span>
              <span><strong>Subject:</strong> ${escapeHTML(subjectArea)}</span>
              <span><strong>Disability:</strong> ${escapeHTML(disability)}</span>
              <span><strong>Created:</strong> ${escapeHTML(createdDate)}</span>
            </div>
          </div>

          <div class="section">
            <h2>Present Levels of Performance</h2>
            <div class="content">${formatWithLineBreaks(data.presentLevels)}</div>
          </div>

          <div class="section">
            <h2>SMART Goals</h2>
            ${goalsHTML}
          </div>

          <div class="section">
            <h2>Accommodations</h2>
            ${accommodationsHTML}
          </div>

          <div class="section">
            <h2>Progress Monitoring</h2>
            ${progressHTML}
          </div>
        </div>
      </body>
      </html>
    `;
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

  const reserveDirectDownload = async () => {
    const sourceId = id ? `iep-goal:${id}` : 'iep-goal';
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
        sourceType: 'IEP_GOAL',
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

  const handleExportPDF = async () => {
    if (!session) return;
    try {
      setExportingPDF(true);
      const reserved = await reserveDirectDownload();
      if (!reserved) {
        setExportingPDF(false);
        return;
      }

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        window.print();
        setExportingPDF(false);
        return;
      }
      printWindow.document.write(generatePrintHTML(session));
      printWindow.document.close();
      printWindow.focus();
      printWindow.onafterprint = () => {
        setExportingPDF(false);
        printWindow.close();
      };
      setTimeout(() => {
        printWindow.print();
        setTimeout(() => {
          setExportingPDF(false);
        }, 1000);
      }, 250);
    } catch (exportError) {
      setError(exportError.message || 'Failed to export PDF');
      setExportingPDF(false);
    }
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

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this IEP session?')) return;

    try {
      setDeleting(true);
      await teacherAPI.deleteIEPSession(id);
      navigate(buildPath('/teacher/iep-goals'));
    } catch (err) {
      setError(err.message || 'Failed to delete session');
      setDeleting(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const headerActions = (
    <div className="flex items-center gap-3">
      <button
        onClick={handleCopyAll}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        <Copy className="w-4 h-4" />
        <span className="hidden sm:inline">Copy All</span>
      </button>
      <button
        onClick={handleExportPDF}
        disabled={exportingPDF}
        className="teacher-btn-secondary flex items-center gap-2"
      >
        {exportingPDF ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        <span className="hidden sm:inline">Download PDF</span>
      </button>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="px-4 py-2 text-teacher-coral hover:bg-teacher-coral/10 rounded-xl transition-colors flex items-center gap-2"
      >
        {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
      </button>
    </div>
  );

  if (loading) {
    return (
      <TeacherLayout title="IEP Goal Session" subtitle="Loading...">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-teacher-plum animate-spin mb-4" />
          <p className="text-teacher-inkLight">Loading IEP session...</p>
        </div>
      </TeacherLayout>
    );
  }

  if (error || !session) {
    return (
      <TeacherLayout title="IEP Goal Session" subtitle="Error">
        <div className="max-w-2xl mx-auto">
          <div className="teacher-card p-8 text-center">
            <AlertCircle className="w-12 h-12 text-teacher-coral mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-teacher-ink mb-2">
              {error || 'Session not found'}
            </h2>
            <p className="text-teacher-inkLight mb-6">
              The IEP session you're looking for could not be loaded.
            </p>
            <button
              onClick={() => navigate(buildPath('/teacher/iep-goals'))}
              className="teacher-btn-primary inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to IEP Goals
            </button>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  const goalsToShow = getGoalsForSession(session);
  const accommodationsToShow = getAccommodationsForSession(session);
  const hasSelectedGoals = Array.isArray(session.selectedGoals) && session.selectedGoals.length > 0;
  const hasSelectedAccommodations =
    Array.isArray(session.selectedAccommodations) && session.selectedAccommodations.length > 0;

  return (
    <TeacherLayout
      title={session.studentIdentifier || 'IEP Goal Session'}
      subtitle={`Created ${formatDate(session.createdAt)}`}
      headerActions={headerActions}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Button */}
        <button
          onClick={() => navigate(buildPath('/teacher/iep-goals'))}
          className="flex items-center gap-2 text-teacher-inkLight hover:text-teacher-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to IEP Goals
        </button>

        {/* Session Overview Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="teacher-card overflow-hidden"
        >
          <div className="bg-gradient-to-r from-teacher-plum to-teacher-plumLight p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                <Target className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">
                  {session.studentIdentifier || 'IEP Goal Session'}
                </h2>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-white/80">
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    Grade {session.gradeLevel}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    {SUBJECT_LABELS[session.subjectArea] || session.subjectArea}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Accessibility className="w-4 h-4" />
                    {DISABILITY_LABELS[session.disabilityCategory] || session.disabilityCategory}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Present Levels */}
          <div className="p-6 border-b border-teacher-ink/5">
            <h3 className="text-sm font-semibold text-teacher-inkLight uppercase tracking-wider mb-3">
              Present Levels of Performance
            </h3>
            <p className="text-teacher-ink leading-relaxed whitespace-pre-wrap">
              {session.presentLevels}
            </p>
          </div>
        </motion.div>

        {/* SMART Goals Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="teacher-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teacher-plum/10 flex items-center justify-center">
                <Target className="w-5 h-5 text-teacher-plum" />
              </div>
              SMART Goals
            </h3>
            <span className="text-sm text-teacher-inkLight">
              {goalsToShow.length} {hasSelectedGoals ? 'goals selected' : 'goals generated'}
            </span>
          </div>

          <div className="space-y-4">
            {goalsToShow.map((goal, idx) => (
              <div
                key={goal.id || idx}
                className="p-5 bg-gradient-to-br from-teacher-paper to-teacher-chalk/30 rounded-xl border border-teacher-ink/5"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-teacher-plum text-white flex items-center justify-center font-semibold text-sm">
                      {idx + 1}
                    </div>
                    <span className="text-xs text-teacher-inkLight uppercase tracking-wider">
                      Goal {idx + 1}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyGoal(goal)}
                    className="p-2 text-teacher-inkLight hover:text-teacher-plum hover:bg-teacher-plum/10 rounded-lg transition-all"
                    title="Copy goal"
                  >
                    {copiedGoalId === goal.id ? (
                      <CheckCircle2 className="w-4 h-4 text-teacher-sage" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="text-teacher-ink font-medium text-lg leading-relaxed mb-4">
                  {goal.goalStatement}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3 bg-white rounded-lg">
                    <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Baseline</span>
                    <span className="text-teacher-ink text-sm">{goal.baseline}</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg">
                    <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Target</span>
                    <span className="text-teacher-ink text-sm">{goal.target}</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg">
                    <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Measurement Method</span>
                    <span className="text-teacher-ink text-sm">{goal.measurementMethod}</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg">
                    <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Timeline</span>
                    <span className="text-teacher-ink text-sm">{goal.timeframe || 'End of IEP period'}</span>
                  </div>
                </div>

                {goal.shortTermObjectives && goal.shortTermObjectives.length > 0 && (
                  <div className="mt-4 p-3 bg-teacher-plum/5 rounded-lg">
                    <span className="text-xs text-teacher-plum uppercase tracking-wider block mb-2">Short-Term Objectives</span>
                    <ul className="space-y-1">
                      {goal.shortTermObjectives.map((obj, objIdx) => (
                        <li key={objIdx} className="text-sm text-teacher-ink flex items-start gap-2">
                          <Check className="w-4 h-4 text-teacher-plum flex-shrink-0 mt-0.5" />
                          {obj}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Accommodations Section */}
        {accommodationsToShow.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="teacher-card p-6"
          >
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teacher-gold/10 flex items-center justify-center">
                <Settings className="w-5 h-5 text-teacher-gold" />
              </div>
              {hasSelectedAccommodations ? 'Selected Accommodations' : 'Accommodations'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {accommodationsToShow.map((catObj, catIdx) => {
                const IconComponent = ACCOMMODATION_ICONS[catObj.category] || Settings;
                return (
                  <div
                    key={catObj.category || catIdx}
                    className="p-5 bg-gradient-to-br from-teacher-gold/5 to-teacher-paper rounded-xl border border-teacher-gold/20"
                  >
                    <h4 className="font-semibold text-teacher-ink mb-4 flex items-center gap-2">
                      <IconComponent className="w-5 h-5 text-teacher-gold" />
                      {catObj.title || catObj.category}
                    </h4>
                    <ul className="space-y-3">
                      {(Array.isArray(catObj.accommodations) ? catObj.accommodations : []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <Check className="w-4 h-4 text-teacher-sage flex-shrink-0 mt-1" />
                          <div>
                            <span className="text-teacher-ink font-medium block">
                              {typeof item === 'object' ? item.accommodation : item}
                            </span>
                            {(item.rationale || item.description || item.implementationTips) && (
                              <span className="text-sm text-teacher-inkLight mt-1 block">
                                {item.rationale || item.description || item.implementationTips}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Progress Monitoring Section */}
        {session.progressMonitoring && (Array.isArray(session.progressMonitoring) ? session.progressMonitoring.length > 0 : true) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="teacher-card p-6"
          >
            <h3 className="text-xl font-semibold text-teacher-ink flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-teacher-sage" />
              </div>
              Progress Monitoring Plan
            </h3>

            <div className="space-y-4">
              {(Array.isArray(session.progressMonitoring) ? session.progressMonitoring : [session.progressMonitoring]).map((plan, idx) => (
                <div
                  key={idx}
                  className="p-5 bg-gradient-to-br from-teacher-sage/5 to-teacher-paper rounded-xl border border-teacher-sage/20"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Assessment Tool</span>
                      <span className="text-teacher-ink font-medium">{plan.tool || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Frequency</span>
                      <span className="text-teacher-ink font-medium">{plan.frequency || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Data Collection Method</span>
                      <span className="text-teacher-ink font-medium">{plan.dataCollection || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-xs text-teacher-inkLight uppercase tracking-wider block mb-1">Decision Rules</span>
                      <span className="text-teacher-ink font-medium">{plan.decisionRules || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Footer Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex items-center justify-between pt-4"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/iep-goals'))}
            className="text-teacher-inkLight hover:text-teacher-ink transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all sessions
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyAll}
              className="teacher-btn-secondary flex items-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy All Content
            </button>
            <button
              onClick={handleExportPDF}
              disabled={exportingPDF}
              className="teacher-btn-secondary flex items-center gap-2"
            >
              {exportingPDF ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              Download PDF
            </button>
          </div>
        </motion.div>
      </div>
      <DownloadPaywallModal
        isOpen={showPaywall}
        onClose={() => {
          setShowPaywall(false);
          setPaywallLoading(false);
        }}
        contentTitle={session?.studentIdentifier || 'IEP Goal Session'}
        access={paywallContext?.access}
        prices={paywallContext?.prices}
        onSubscribe={handlePaywallSubscribe}
        loading={paywallLoading}
      />
    </TeacherLayout>
  );
};

export default IEPGoalDetailPage;
