import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, History, Plus } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import TeacherCreditLimitModal from '../../components/teacher/TeacherCreditLimitModal';
import CurriculumContextBar from '../../components/teacher/brainstorm/CurriculumContextBar';
import QuickPrompts from '../../components/teacher/brainstorm/QuickPrompts';
import LessonAttachment from '../../components/teacher/brainstorm/LessonAttachment';
import ChatInterface from '../../components/teacher/brainstorm/ChatInterface';
import StandardsPanel from '../../components/teacher/brainstorm/StandardsPanel';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useTeacherCreditLimit } from '../../hooks/useTeacherCreditLimit';
import { brainstormAPI } from '../../services/api/brainstormAPI';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const isImageRequest = (message) => {
  const normalized = message.toLowerCase();
  const triggers = [
    'illustration',
    'picture',
    'image',
    'diagram',
    'sketch',
    'drawing',
    'draw',
    'visual',
    'poster',
    'infographic',
    'worksheet',
    'coloring',
    'colouring',
    'dotted line',
    'dot-to-dot',
    'dot to dot',
    'tracing',
    'trace',
    'outline',
    'stencil',
  ];
  return triggers.some((trigger) => normalized.includes(trigger));
};

const BrainstormPage = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const { buildPath } = useLocalizedPath();
  const { quota, refreshQuota } = useTeacherAuth();
  const {
    showLimitModal,
    setShowLimitModal,
    modalProps,
    checkCredits,
  } = useTeacherCreditLimit();

  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [curriculumType, setCurriculumType] = useState(null);
  const [gradeLevel, setGradeLevel] = useState('');
  const [subject, setSubject] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const [loadingLessons, setLoadingLessons] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [standardsOpen, setStandardsOpen] = useState(false);
  const [standardsSearchResults, setStandardsSearchResults] = useState([]);
  const [searchingStandards, setSearchingStandards] = useState(false);
  const [savingDefaults, setSavingDefaults] = useState(false);

  const creditUsed = quota?.credits?.used ?? 0;
  const creditTotal = quota?.credits?.total ?? 0;

  const standardsFromMessages = useMemo(() => {
    const map = new Map();
    messages.forEach((message) => {
      if (!message.standardReferences) return;
      let references = [];
      if (Array.isArray(message.standardReferences)) {
        references = message.standardReferences;
      } else if (typeof message.standardReferences === 'string') {
        try {
          const parsed = JSON.parse(message.standardReferences);
          if (Array.isArray(parsed)) {
            references = parsed;
          }
        } catch {
          references = [];
        }
      }
      references.forEach((reference) => {
        if (!map.has(reference.id)) {
          map.set(reference.id, reference);
        }
      });
    });
    return Array.from(map.values());
  }, [messages]);

  const loadPreferences = useCallback(async () => {
    try {
      const response = await brainstormAPI.getPreferences();
      const data = response.data || response;
      setCurriculumType(data.preferredCurriculum || null);
      setGradeLevel(data.preferredGradeRange || '');
    } catch (err) {
      console.warn('Failed to load brainstorm preferences', err);
    }
  }, []);

  const loadLessons = useCallback(async () => {
    setLoadingLessons(true);
    try {
      const response = await teacherAPI.listContent({
        contentType: 'LESSON',
        limit: 50,
        sortBy: 'updatedAt',
        sortOrder: 'desc',
      });
      const lessonsData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setLessons(lessonsData);
    } catch (err) {
      console.warn('Failed to load lessons', err);
    } finally {
      setLoadingLessons(false);
    }
  }, []);

  const loadSession = useCallback(async () => {
    if (!sessionId) {
      setSession(null);
      setMessages((prev) => (prev.length ? prev : []));
      return;
    }
    setLoadingSession(true);
    setError(null);
    try {
      const response = await brainstormAPI.getSession(sessionId);
      const payload = response.data || response;
      const sessionData = payload.data || payload;
      setSession(sessionData);
      setMessages((prev) => {
        const incoming = sessionData.messages || [];
        if (incoming.length === 0 && prev.length > 0) {
          return prev;
        }
        const incomingIds = new Set(incoming.map((msg) => msg.id));
        const merged = [...incoming];
        prev.forEach((msg) => {
          if (!msg?.id || !incomingIds.has(msg.id)) {
            merged.push(msg);
          }
        });
        return merged.sort((a, b) => {
          const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return aTime - bTime;
        });
      });
      if (sessionData.curriculumType) {
        setCurriculumType(sessionData.curriculumType);
      }
      if (sessionData.gradeLevel) {
        setGradeLevel(sessionData.gradeLevel);
      }
      if (sessionData.subject) {
        setSubject(sessionData.subject);
      }
      if (sessionData.lessonId) {
        setSelectedLessonId(sessionData.lessonId);
      }
    } catch (err) {
      setError(err.message || 'Failed to load session');
    } finally {
      setLoadingSession(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadPreferences();
    loadLessons();
  }, [loadPreferences, loadLessons]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!selectedLessonId) return;
    const lesson = lessons.find((item) => item.id === selectedLessonId);
    if (!lesson) return;
    if (!subject && lesson.subject) {
      setSubject(lesson.subject);
    }
    if (!gradeLevel && lesson.gradeLevel) {
      setGradeLevel(lesson.gradeLevel);
    }
  }, [selectedLessonId, lessons, subject, gradeLevel]);

  const handleSaveDefaults = async () => {
    setSavingDefaults(true);
    try {
      await brainstormAPI.updatePreferences({
        preferredCurriculum: curriculumType || null,
        preferredGradeRange: gradeLevel || null,
      });
    } catch (err) {
      console.warn('Failed to save defaults', err);
    } finally {
      setSavingDefaults(false);
    }
  };

  const createSessionIfNeeded = useCallback(async () => {
    if (session) return session;
    const response = await brainstormAPI.createSession({
      curriculumType: curriculumType || undefined,
      gradeLevel: gradeLevel || undefined,
      subject: subject || undefined,
      lessonId: selectedLessonId || undefined,
    });
    const payload = response.data || response;
    const sessionData = payload.data || payload;
    setSession(sessionData);
    navigate(buildPath(`/teacher/brainstorm/${sessionData.id}`), { replace: true });
    return sessionData;
  }, [session, curriculumType, gradeLevel, subject, selectedLessonId, navigate, buildPath]);

  const handleSendMessage = useCallback(async (content) => {
    const needsImage = isImageRequest(content);
    if (!checkCredits('BRAINSTORM')) return;
    if (needsImage && !checkCredits('INFOGRAPHIC_GENERATION')) return;
    setSending(true);
    setError(null);
    const tempId = `temp-${Date.now()}`;
    const tempMessage = {
      id: tempId,
      role: 'USER',
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMessage]);
    try {
      const activeSession = await createSessionIfNeeded();
      const response = await brainstormAPI.sendMessage(activeSession.id, content);
      const payload = response.data || response;
      const data = payload.data || payload;
      setMessages((prev) => {
        const next = [...prev];
        const tempIndex = next.findIndex((message) => message.id === tempId);
        if (tempIndex !== -1) {
          next[tempIndex] = data.userMessage;
        } else {
          next.push(data.userMessage);
        }
        next.push(data.assistantMessage);
        return next;
      });
      await refreshQuota();
    } catch (err) {
      setMessages((prev) => prev.filter((message) => message.id !== tempId));
      setError(err.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  }, [checkCredits, createSessionIfNeeded, refreshQuota]);

  const handleSearchStandards = async (query) => {
    if (!curriculumType || !subject) return;
    setSearchingStandards(true);
    try {
      const response = await brainstormAPI.searchStandards({
        curriculumType,
        subject,
        gradeLevel: gradeLevel || undefined,
        topic: query,
      });
      const payload = response.data || response;
      setStandardsSearchResults(payload.data || payload);
    } catch (err) {
      console.warn('Failed to search standards', err);
    } finally {
      setSearchingStandards(false);
    }
  };

  const handleNewSession = () => {
    setSession(null);
    setMessages([]);
    setSelectedLessonId(null);
    loadPreferences();
    navigate(buildPath('/teacher/brainstorm'));
  };

  const headerActions = (
    <>
      <Link
        to={buildPath('/teacher/brainstorm/history')}
        className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm font-medium text-teacher-ink hover:bg-teacher-paper transition-colors"
      >
        <History className="w-4 h-4" />
        History
      </Link>
      <button
        type="button"
        onClick={handleNewSession}
        className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-teacher-ink text-white text-sm font-medium shadow-teacher hover:shadow-teacher-lg transition-all"
      >
        <Plus className="w-4 h-4" />
        New
      </button>
    </>
  );

  return (
    <TeacherLayout
      title="Brainstorm with Ollie"
      subtitle="A curriculum-aware teaching partner for ideas, pedagogy, and classroom challenges"
      headerActions={headerActions}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={buildPath('/teacher/dashboard')}
            className="inline-flex items-center gap-2 text-sm text-teacher-inkLight hover:text-teacher-ink"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          {session && (
            <span className="text-xs text-teacher-inkLight">
              Session ID: {session.id.slice(0, 8)}
            </span>
          )}
        </div>

        <QuickPrompts
          curriculumType={curriculumType}
          onSelectPrompt={handleSendMessage}
          disabled={sending}
        />

        <LessonAttachment
          lessons={lessons}
          selectedLessonId={selectedLessonId}
          onSelectLesson={setSelectedLessonId}
          onClear={() => setSelectedLessonId(null)}
          loading={loadingLessons}
          disabled={!!session}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loadingSession && messages.length === 0 ? (
          <div className="bg-white/80 border border-teacher-ink/10 rounded-2xl p-6 text-sm text-teacher-inkLight">
            Loading session...
          </div>
        ) : (
          <ChatInterface
            messages={messages}
            onSend={handleSendMessage}
            sending={sending}
            onStandardsClick={() => setStandardsOpen(true)}
          />
        )}

        <CurriculumContextBar
          curriculumType={curriculumType}
          gradeLevel={gradeLevel}
          subject={subject}
          onCurriculumChange={setCurriculumType}
          onGradeChange={setGradeLevel}
          onSubjectChange={setSubject}
          onSaveDefaults={handleSaveDefaults}
          savingDefaults={savingDefaults}
          onToggleStandards={() => setStandardsOpen(true)}
          disabled={!!session}
        />
        {session && (
          <p className="text-xs text-teacher-inkLight">
            Session context is locked. Start a new session to change curriculum or lesson context.
          </p>
        )}

      </div>

      <StandardsPanel
        isOpen={standardsOpen}
        onClose={() => setStandardsOpen(false)}
        standards={standardsFromMessages}
        onSearch={handleSearchStandards}
        searchResults={standardsSearchResults}
        searching={searchingStandards}
      />

      <TeacherCreditLimitModal
        isOpen={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        {...modalProps}
      />
    </TeacherLayout>
  );
};

export default BrainstormPage;
