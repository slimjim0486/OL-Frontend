import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Send, Loader2, Check, Plus, X } from 'lucide-react';
import { agentAPI } from '../../../services/api/agentAPI';
import SetupProgressBar from './SetupProgressBar';

const createCurriculumDraft = (subject = '') => ({
  subject,
  currentWeek: '',
  currentTopic: '',
  coveredTopics: '',
  upNextTopics: '',
  standardsTaught: '',
});

const OnboardingChat = ({ currentStep = 'identity', progress = 0, onComplete }) => {
  const { t } = useTranslation('teacher');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(currentStep);
  const [pct, setPct] = useState(progress);
  const [guidedMode, setGuidedMode] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Step prompts for initial greeting
  const STEP_PROMPTS = {
    identity: "Hi! I'm Ollie, your teaching assistant. I'd love to get to know you so I can help you create better content for your students.\n\nTell me about yourself — what school do you teach at, and what grades and subjects do you teach?",
    classroom: "Great, thanks for sharing that! Now let me learn about your classroom.\n\nHow many students do you have? Do you use any grouping system (like leveled groups, table groups, etc.)? Any important things I should know about your classroom setup?",
    curriculum: "Perfect! One last thing — what are you teaching right now?\n\nYou can answer for just one subject to start. If you want, also share what's coming up next. (Or you can skip for now.)",
    confirmation: "Here's a summary of what I've learned about you. Does everything look right? You can say \"looks good\" to finish, or tell me what needs to be changed.",
  };

  // Build confirmation summary from agent data
  const buildConfirmationSummary = (agent) => {
    const parts = ["Here's what I know about you:\n"];
    if (agent.schoolName) parts.push(`**School:** ${agent.schoolName}`);
    if (agent.gradesTaught?.length) parts.push(`**Grades:** ${agent.gradesTaught.join(', ')}`);
    if (agent.subjectsTaught?.length) parts.push(`**Subjects:** ${agent.subjectsTaught.join(', ')}`);
    if (agent.curriculumType) parts.push(`**Curriculum:** ${agent.curriculumType}`);
    if (agent.classrooms?.length) {
      for (const c of agent.classrooms) {
        const info = [];
        if (c.studentCount) info.push(`${c.studentCount} students`);
        if (c.gradeLevel) info.push(`Grade ${c.gradeLevel}`);
        if (info.length) parts.push(`**Classroom:** ${info.join(', ')}`);
      }
    }
    if (agent.curriculumStates?.length) {
      for (const cs of agent.curriculumStates) {
        const tp = cs.topicProgress;
        const currentTopic = tp && typeof tp === 'object' && typeof tp.currentTopic === 'string'
          ? tp.currentTopic.trim()
          : '';
        if (currentTopic) parts.push(`**Currently teaching (${cs.subject}):** ${currentTopic}`);
      }
    }
    parts.push('\nDoes everything look right? Say **"looks good"** to finish setup, or tell me what needs to be changed.');
    return parts.join('\n');
  };

  // Resume onboarding on mount
  useEffect(() => {
    const resume = async () => {
      try {
        const status = await agentAPI.getOnboardingStatus();
        const currentStep = status.currentStep || 'identity';
        if (status.currentStep) setStep(currentStep);
        if (status.progress != null) setPct(status.progress);
        setGuidedMode(currentStep !== 'confirmation');

        // For confirmation step, fetch agent data and build real summary
        if (currentStep === 'confirmation') {
          try {
            const res = await agentAPI.getAgent();
            const agent = res?.agent || null;
            setMessages([{
              id: 'initial-prompt',
              role: 'assistant',
              content: agent ? buildConfirmationSummary(agent) : STEP_PROMPTS.confirmation,
            }]);
          } catch {
            setMessages([{
              id: 'initial-prompt',
              role: 'assistant',
              content: STEP_PROMPTS.confirmation,
            }]);
          }
        } else {
          setMessages([{
            id: 'initial-prompt',
            role: 'assistant',
            content: STEP_PROMPTS[currentStep] || STEP_PROMPTS.identity,
          }]);
        }
      } catch {
        // First visit — show identity prompt
        setGuidedMode(true);
        setMessages([{
          id: 'initial-prompt',
          role: 'assistant',
          content: STEP_PROMPTS.identity,
        }]);
      }
    };
    resume();
  }, []);

  const sendText = useCallback(async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || isLoading) return;

    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await agentAPI.sendOnboardingMessage(step, text);
      const assistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: res.agentMessage || res.message || 'Got it!',
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (res.nextStep?.step) setStep(res.nextStep.step);
      if (res.nextStep?.progress != null) setPct(res.nextStep.progress);
      if (res.nextStep?.step) setGuidedMode(res.nextStep.step !== 'confirmation');
      if (res.isComplete || !res.nextStep) {
        setTimeout(() => onComplete?.(), 800);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', content: t('agent.onboarding.error', 'Something went wrong. Please try again.') },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [isLoading, step, t, onComplete]);

  const handleSend = useCallback(async () => {
    await sendText(inputValue);
  }, [sendText, inputValue]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const SUBJECTS = useMemo(() => ([
    'MATH',
    'ENGLISH',
    'SCIENCE',
    'READING',
    'SOCIAL_STUDIES',
    'ARABIC',
    'ISLAMIC_STUDIES',
    'HISTORY',
    'GEOGRAPHY',
    'COMPUTER_SCIENCE',
    'ART',
    'MUSIC',
    'OTHER',
  ]), []);

  const CURRICULA = useMemo(() => ([
    { value: 'AMERICAN', label: 'American' },
    { value: 'BRITISH', label: 'British' },
    { value: 'IB', label: 'IB' },
    { value: 'INDIAN_CBSE', label: 'CBSE' },
    { value: 'INDIAN_ICSE', label: 'ICSE' },
    { value: 'ARABIC', label: 'Arabic' },
  ]), []);

  const SCHOOL_TYPES = useMemo(() => ([
    { value: 'public', label: 'Public' },
    { value: 'private', label: 'Private' },
    { value: 'charter', label: 'Charter' },
    { value: 'homeschool', label: 'Homeschool' },
  ]), []);

  const GRADE_BANDS = useMemo(() => ([
    { value: 'K-2', label: 'K-2' },
    { value: '3-5', label: '3-5' },
    { value: '6-8', label: '6-8' },
    { value: '9-12', label: '9-12' },
    { value: 'Mixed', label: 'Mixed' },
  ]), []);

  const [identityDraft, setIdentityDraft] = useState({
    firstName: '',
    lastName: '',
    schoolName: '',
    schoolType: '',
    gradesTaught: [],
    subjectsTaught: [],
    curriculumType: '',
    yearsExperience: '',
    teachingPhilosophy: '',
  });

  const [classroomDraft, setClassroomDraft] = useState({
    name: 'My Classroom',
    studentCount: '',
    gradeLevel: '',
    subject: '',
    notes: '',
    groups: [],
  });

  const [curriculumDrafts, setCurriculumDrafts] = useState([
    createCurriculumDraft(),
  ]);
  const [curriculumDetailsOpen, setCurriculumDetailsOpen] = useState({});

  // Reset drafts when step changes (keeps the UI predictable and avoids stale fields)
  useEffect(() => {
    if (step === 'identity') {
      setIdentityDraft((p) => ({ ...p }));
    } else if (step === 'classroom') {
      setClassroomDraft((p) => ({ ...p }));
    } else if (step === 'curriculum') {
      const uniqueSubjects = identityDraft.subjectsTaught.filter(
        (subject, idx, arr) => subject && arr.indexOf(subject) === idx
      );
      setCurriculumDrafts(
        uniqueSubjects.length
          ? uniqueSubjects.map((subject) => createCurriculumDraft(subject))
          : [createCurriculumDraft()]
      );
      setCurriculumDetailsOpen({});
    }
  }, [step, identityDraft.subjectsTaught]);

  const toggleChip = (arr, value) => (arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]);

  const buildIdentityMessage = () => {
    const lines = [];
    const fullName = `${identityDraft.firstName} ${identityDraft.lastName}`.trim();
    if (fullName) lines.push(`Name: ${fullName}`);
    if (identityDraft.schoolName.trim()) lines.push(`School: ${identityDraft.schoolName.trim()}`);
    if (identityDraft.schoolType) lines.push(`School type: ${identityDraft.schoolType}`);
    if (identityDraft.gradesTaught.length) lines.push(`Grades taught: ${identityDraft.gradesTaught.join(', ')}`);
    if (identityDraft.subjectsTaught.length) lines.push(`Subjects taught: ${identityDraft.subjectsTaught.join(', ')}`);
    if (identityDraft.curriculumType) lines.push(`Curriculum framework: ${identityDraft.curriculumType}`);
    if (identityDraft.yearsExperience.trim()) lines.push(`Years experience: ${identityDraft.yearsExperience.trim()}`);
    if (identityDraft.teachingPhilosophy.trim()) lines.push(`Teaching preferences: ${identityDraft.teachingPhilosophy.trim()}`);
    return lines.join('\n');
  };

  const buildClassroomMessage = () => {
    const lines = [];
    lines.push(`Classroom name: ${classroomDraft.name || 'My Classroom'}`);
    if (classroomDraft.studentCount !== '') lines.push(`Student count: ${classroomDraft.studentCount}`);
    if (classroomDraft.gradeLevel.trim()) lines.push(`Grade level: ${classroomDraft.gradeLevel.trim()}`);
    if (classroomDraft.subject) lines.push(`Subject: ${classroomDraft.subject}`);
    if (classroomDraft.groups.length) {
      lines.push('Student groups:');
      for (const g of classroomDraft.groups) {
        const parts = [];
        if (g.name) parts.push(g.name);
        if (g.level) parts.push(`level=${g.level}`);
        if (g.count !== '') parts.push(`count=${g.count}`);
        if (g.notes) parts.push(`notes=${g.notes}`);
        lines.push(`- ${parts.join(' | ')}`);
      }
    }
    if (classroomDraft.notes.trim()) lines.push(`Notes: ${classroomDraft.notes.trim()}`);
    return lines.join('\n');
  };

  const buildCurriculumMessage = () => {
    const blocks = curriculumDrafts
      .map((d) => ({
        ...d,
        subject: d.subject,
        currentWeek: d.currentWeek,
        currentTopic: d.currentTopic.trim(),
        coveredTopics: d.coveredTopics,
        upNextTopics: d.upNextTopics,
        standardsTaught: d.standardsTaught,
      }))
      .filter((d) => d.subject && (d.currentTopic || d.coveredTopics.trim() || d.upNextTopics.trim() || d.standardsTaught.trim() || d.currentWeek));

    const lines = [];
    for (const b of blocks) {
      lines.push(`Subject: ${b.subject}`);
      if (b.currentWeek) lines.push(`Current week: ${b.currentWeek}`);
      if (b.currentTopic) lines.push(`Current topic: ${b.currentTopic}`);
      if (b.coveredTopics.trim()) lines.push(`Covered topics:\n${b.coveredTopics.trim()}`);
      if (b.upNextTopics.trim()) lines.push(`Up next:\n${b.upNextTopics.trim()}`);
      if (b.standardsTaught.trim()) lines.push(`Standards taught:\n${b.standardsTaught.trim()}`);
      lines.push(''); // spacer
    }
    return lines.join('\n').trim();
  };

  const renderGuidedPanel = () => {
    if (!guidedMode) return null;
    if (step === 'confirmation') return null;

    return (
      <div className="mb-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="text-xs font-semibold text-gray-700">
            {t('agent.onboarding.guidedTitle', 'Guided answers (recommended)')}
          </div>
          <button
            onClick={() => setGuidedMode(false)}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
            type="button"
          >
            <X className="w-3.5 h-3.5" />
            {t('agent.onboarding.switchToFree', 'Use free text')}
          </button>
        </div>

        {step === 'identity' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={identityDraft.firstName}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, firstName: e.target.value }))}
                placeholder="First name (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
              <input
                type="text"
                value={identityDraft.lastName}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, lastName: e.target.value }))}
                placeholder="Last name (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={identityDraft.schoolName}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, schoolName: e.target.value }))}
                placeholder="School name (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
              <select
                value={identityDraft.schoolType}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, schoolType: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              >
                <option value="">School type (optional)</option>
                {SCHOOL_TYPES.map((st) => (
                  <option key={st.value} value={st.value}>{st.label}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-600 mb-1">Grades (pick one or more)</div>
              <div className="flex flex-wrap gap-2">
                {GRADE_BANDS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setIdentityDraft((p) => ({ ...p, gradesTaught: toggleChip(p.gradesTaught, g.value) }))}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                      identityDraft.gradesTaught.includes(g.value)
                        ? 'bg-teacher-chalk/10 border-teacher-chalk/20 text-teacher-chalk'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-gray-600 mb-1">Subjects (pick one or more)</div>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setIdentityDraft((p) => ({ ...p, subjectsTaught: toggleChip(p.subjectsTaught, s) }))}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${
                      identityDraft.subjectsTaught.includes(s)
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                value={identityDraft.curriculumType}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, curriculumType: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              >
                <option value="">Curriculum framework</option>
                {CURRICULA.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <input
                type="number"
                min="0"
                max="50"
                value={identityDraft.yearsExperience}
                onChange={(e) => setIdentityDraft((p) => ({ ...p, yearsExperience: e.target.value }))}
                placeholder="Years experience (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
            </div>

            <textarea
              rows={3}
              value={identityDraft.teachingPhilosophy}
              onChange={(e) => setIdentityDraft((p) => ({ ...p, teachingPhilosophy: e.target.value }))}
              placeholder="Teaching preferences (optional). Example: gradual release, minimal homework, more scaffolding."
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
            />

            <button
              type="button"
              onClick={() => sendText(buildIdentityMessage())}
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-teacher-chalk text-white text-sm font-semibold hover:bg-teacher-chalkLight disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Use these answers
            </button>
          </div>
        )}

        {step === 'classroom' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={classroomDraft.name}
                onChange={(e) => setClassroomDraft((p) => ({ ...p, name: e.target.value }))}
                placeholder="Classroom name"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
              <input
                type="number"
                min="0"
                max="200"
                value={classroomDraft.studentCount}
                onChange={(e) => setClassroomDraft((p) => ({ ...p, studentCount: e.target.value }))}
                placeholder="Student count"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={classroomDraft.gradeLevel}
                onChange={(e) => setClassroomDraft((p) => ({ ...p, gradeLevel: e.target.value }))}
                placeholder="Grade level (optional)"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              />
              <select
                value={classroomDraft.subject}
                onChange={(e) => setClassroomDraft((p) => ({ ...p, subject: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
              >
                <option value="">Subject (optional)</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="text-xs font-medium text-gray-600">Student groups (optional)</div>
                <button
                  type="button"
                  onClick={() => setClassroomDraft((p) => ({ ...p, groups: [...p.groups, { name: '', level: 'mixed', count: '', notes: '' }] }))}
                  className="text-xs text-teacher-chalk hover:text-teacher-chalkLight flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add group
                </button>
              </div>

              <div className="space-y-2">
                {classroomDraft.groups.map((g, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      value={g.name}
                      onChange={(e) => setClassroomDraft((p) => {
                        const next = [...p.groups];
                        next[idx] = { ...next[idx], name: e.target.value };
                        return { ...p, groups: next };
                      })}
                      placeholder="Group name"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40 sm:col-span-2"
                    />
                    <select
                      value={g.level}
                      onChange={(e) => setClassroomDraft((p) => {
                        const next = [...p.groups];
                        next[idx] = { ...next[idx], level: e.target.value };
                        return { ...p, groups: next };
                      })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                    >
                      <option value="advanced">advanced</option>
                      <option value="on-level">on-level</option>
                      <option value="below-level">below-level</option>
                      <option value="mixed">mixed</option>
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="200"
                        value={g.count}
                        onChange={(e) => setClassroomDraft((p) => {
                          const next = [...p.groups];
                          next[idx] = { ...next[idx], count: e.target.value };
                          return { ...p, groups: next };
                        })}
                        placeholder="#"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                      />
                      <button
                        type="button"
                        onClick={() => setClassroomDraft((p) => ({ ...p, groups: p.groups.filter((_, i) => i !== idx) }))}
                        className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50"
                        aria-label="Remove group"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <textarea
              rows={2}
              value={classroomDraft.notes}
              onChange={(e) => setClassroomDraft((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Anything important to know about your classroom setup? (optional)"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
            />

            <button
              type="button"
              onClick={() => sendText(buildClassroomMessage())}
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-teacher-chalk text-white text-sm font-semibold hover:bg-teacher-chalkLight disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Use these answers
            </button>
          </div>
        )}

        {step === 'curriculum' && (
          <div className="space-y-3">
            <div className="text-xs text-gray-600">
              Optional. Subjects from your profile are prefilled. Add what you're teaching now (and optionally what's next). You can fill just one subject and continue.
            </div>

            <div className="space-y-3">
              {curriculumDrafts.map((d, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 bg-gray-50 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={d.subject}
                      onChange={(e) => setCurriculumDrafts((prev) => {
                        const next = [...prev];
                        next[idx] = { ...next[idx], subject: e.target.value };
                        return next;
                      })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                    >
                      <option value="">Subject</option>
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {curriculumDrafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setCurriculumDrafts((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-2 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
                        aria-label="Remove subject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={d.currentTopic}
                      onChange={(e) => setCurriculumDrafts((prev) => {
                        const next = [...prev];
                        next[idx] = { ...next[idx], currentTopic: e.target.value };
                        return next;
                      })}
                      placeholder="What are you teaching right now? (e.g., fractions)"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                    />
                    <input
                      type="text"
                      value={d.upNextTopics}
                      onChange={(e) => setCurriculumDrafts((prev) => {
                        const next = [...prev];
                        next[idx] = { ...next[idx], upNextTopics: e.target.value };
                        return next;
                      })}
                      placeholder="What's coming up next? (optional)"
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setCurriculumDetailsOpen((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="text-xs font-semibold text-teacher-chalk hover:text-teacher-chalkLight"
                  >
                    {curriculumDetailsOpen[idx] ? 'Hide details' : 'Add more details (optional)'}
                  </button>

                  {curriculumDetailsOpen[idx] && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="number"
                          min="1"
                          value={d.currentWeek}
                          onChange={(e) => setCurriculumDrafts((prev) => {
                            const next = [...prev];
                            next[idx] = { ...next[idx], currentWeek: e.target.value };
                            return next;
                          })}
                          placeholder="Current week (optional)"
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                        />
                      </div>

                      <textarea
                        rows={3}
                        value={d.coveredTopics}
                        onChange={(e) => setCurriculumDrafts((prev) => {
                          const next = [...prev];
                          next[idx] = { ...next[idx], coveredTopics: e.target.value };
                          return next;
                        })}
                        placeholder="Covered topics (optional, one per line)"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                      />

                      <textarea
                        rows={2}
                        value={d.standardsTaught}
                        onChange={(e) => setCurriculumDrafts((prev) => {
                          const next = [...prev];
                          next[idx] = { ...next[idx], standardsTaught: e.target.value };
                          return next;
                        })}
                        placeholder="Standards taught (optional, one per line)"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCurriculumDrafts((prev) => ([...prev, createCurriculumDraft()]))}
              className="w-full px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add another subject
            </button>

            <button
              type="button"
              onClick={() => {
                const msg = buildCurriculumMessage();
                if (!msg) {
                  sendText('skip curriculum');
                  return;
                }
                sendText(msg);
              }}
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-xl bg-teacher-chalk text-white text-sm font-semibold hover:bg-teacher-chalkLight disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              Continue
            </button>

            <button
              type="button"
              onClick={() => sendText('skip curriculum')}
              disabled={isLoading}
              className="w-full px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              Skip for now
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Progress bar */}
      <div className="sticky top-0 z-30 bg-teacher-cream/95 backdrop-blur border-b border-black/5">
        <SetupProgressBar currentStep={step} progress={pct} />
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie"
                  className="w-8 h-8 rounded-full mr-2 flex-shrink-0 mt-1 object-cover"
                />
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gray-800 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <span
                    className="whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{
                      __html: msg.content
                        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br/>')
                    }}
                  />
                ) : msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie"
              className="w-8 h-8 rounded-full mr-2 flex-shrink-0 object-cover"
            />
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-teacher-chalk"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        {/* Guided panel */}
        {renderGuidedPanel()}

        {step === 'confirmation' && (
          <div className="mb-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => sendText('looks good')}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              {t('agent.onboarding.confirmLooksGood', 'Looks good')}
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              {t('agent.onboarding.confirmEdit', 'I want to change something')}
            </button>
          </div>
        )}

        {!guidedMode && step !== 'confirmation' && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2">
            <div className="text-xs text-gray-600">
              {t('agent.onboarding.freeTextHint', 'Free text mode. You can switch back to guided answers anytime.')}
            </div>
            <button
              type="button"
              onClick={() => setGuidedMode(true)}
              className="text-xs font-semibold text-teacher-chalk hover:text-teacher-chalkLight"
            >
              {t('agent.onboarding.switchToGuided', 'Use guided answers')}
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('agent.onboarding.placeholder', 'Type your answer...')}
            disabled={isLoading || (guidedMode && step !== 'confirmation')}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 focus:border-teacher-chalk/40 disabled:opacity-50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading || (guidedMode && step !== 'confirmation')}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-chalkLight text-white flex items-center justify-center hover:shadow-lg hover:shadow-teacher-chalk/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingChat;
