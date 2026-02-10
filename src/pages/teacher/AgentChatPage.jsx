import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Menu, X, Loader2, Calendar } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import AgentChatInterface from '../../components/teacher/agent/AgentChatInterface';
import SessionSidebar from '../../components/teacher/agent/SessionSidebar';
import { agentAPI } from '../../services/api/agentAPI';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const AgentChatPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  const [session, setSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  // Redirect to setup if onboarding not complete
  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const res = await agentAPI.getAgent();
        const data = res?.data ?? res;
        if (data.setupRequired || data.agent?.setupStatus !== 'FULLY_SETUP') {
          navigate(buildPath('/teacher/agent/setup'), { replace: true });
          return;
        }
      } catch {
        // No agent profile yet — send to setup
        navigate(buildPath('/teacher/agent/setup'), { replace: true });
        return;
      }
      setCheckingOnboarding(false);
    };
    checkOnboarding();
  }, [navigate, buildPath]);

  // Load sessions list
  const loadSessions = useCallback(async () => {
    try {
      setSessionsLoading(true);
      const res = await agentAPI.getSessions({ limit: 50 });
      const data = res?.data ?? res;
      setSessions(data?.sessions || []);
    } catch {
      // fail silently
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  // Load or create session (only after onboarding check passes)
  useEffect(() => {
    if (checkingOnboarding) return;
    const init = async () => {
      setIsLoading(true);
      try {
        if (sessionId) {
          const res = await agentAPI.getSession(sessionId);
          const data = res?.data ?? res;
          setSession(data?.session);
        } else {
          const created = await agentAPI.createSession();
          const data = created?.data ?? created;
          setSession(data?.session);
          navigate(buildPath(`/teacher/agent/chat/${data?.session?.id}`), { replace: true });
        }
      } catch {
        // If session load fails, create a new one
        try {
          const created = await agentAPI.createSession();
          const data = created?.data ?? created;
          setSession(data?.session);
          navigate(buildPath(`/teacher/agent/chat/${data?.session?.id}`), { replace: true });
        } catch {
          // fail silently
        }
      } finally {
        setIsLoading(false);
      }
    };
    init();
    loadSessions();
  }, [sessionId, navigate, buildPath, loadSessions, checkingOnboarding]);

  // Send initial message from dashboard navigation
  useEffect(() => {
    const msg = location.state?.initialMessage;
    if (msg && session?.id && !isSending) {
      handleSendMessage(msg);
      // Clear the state so it doesn't resend
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [session?.id, location.state?.initialMessage]);

  const handleSendMessage = async (content) => {
    if (!session?.id || isSending) return;

    // Optimistic user message
    const userMsg = { id: `tmp-${Date.now()}`, role: 'user', content, createdAt: new Date().toISOString() };
    setSession((prev) => ({
      ...prev,
      messages: [...(prev?.messages || []), userMsg],
    }));
    setIsSending(true);

    try {
      const res = await agentAPI.sendMessage(session.id, content);
      const data = res?.data ?? res;
      const assistantMsg = {
        id: data.messageId || `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message || 'Got it!',
        createdAt: new Date().toISOString(),
      };
      setSession((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []).filter((m) => m.id !== userMsg.id), userMsg, assistantMsg],
        title: data.sessionTitle || prev?.title,
      }));

      // Update sidebar list immediately (loadSessions will also refresh from server)
      if (data.sessionTitle) {
        setSessions((prev) =>
          (prev || []).map((s) => (s.id === session.id ? { ...s, title: data.sessionTitle } : s))
        );
      }
      loadSessions();
    } catch {
      const errMsg = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: t('agent.chat.error', 'Something went wrong. Please try again.'),
        createdAt: new Date().toISOString(),
      };
      setSession((prev) => ({
        ...prev,
        messages: [...(prev?.messages || []), errMsg],
      }));
    } finally {
      setIsSending(false);
    }
  };

  const handleNewSession = async () => {
    try {
      const res = await agentAPI.createSession();
      setSession(res?.session);
      setSidebarOpen(false);
      navigate(buildPath(`/teacher/agent/chat/${res?.session?.id}`));
      loadSessions();
    } catch {
      // fail silently
    }
  };

  const handleSelectSession = (id) => {
    setSidebarOpen(false);
    navigate(buildPath(`/teacher/agent/chat/${id}`));
  };

  const handleDeleteSession = async (id) => {
    try {
      await agentAPI.deleteSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      if (session?.id === id) {
        handleNewSession();
      }
    } catch {
      // fail silently
    }
  };

  if (checkingOnboarding) {
    return (
      <TeacherLayout hideBreadcrumbs noPadding>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout hideBreadcrumbs noPadding maxWidth="full">
      <div className="flex h-[calc(100vh-80px)] overflow-hidden">
        {/* Desktop sidebar */}
        <div className="hidden lg:block flex-shrink-0">
          <SessionSidebar
            sessions={sessions}
            currentSessionId={session?.id}
            onSelectSession={handleSelectSession}
            onNewSession={handleNewSession}
            onDeleteSession={handleDeleteSession}
            isLoading={sessionsLoading}
          />
        </div>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              />
              <motion.div
                initial={{ x: -288 }}
                animate={{ x: 0 }}
                exit={{ x: -288 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed top-0 left-0 bottom-0 z-50 lg:hidden"
              >
                <SessionSidebar
                  sessions={sessions}
                  currentSessionId={session?.id}
                  onSelectSession={handleSelectSession}
                  onNewSession={handleNewSession}
                  onDeleteSession={handleDeleteSession}
                  isLoading={sessionsLoading}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header bar (mobile + desktop) */}
          <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-gray-200 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
              <span className="text-sm font-medium text-gray-700 truncate">
                {session?.title || t('agent.sessions.untitled', 'Untitled chat')}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => navigate(buildPath('/teacher/agent/weekly-prep'))}
                className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:shadow-sm transition-all"
                aria-label={t('nav.weeklyPrep', 'Weekly Prep')}
              >
                <Calendar className="w-4 h-4 text-indigo-600" />
              </button>
              <button
                onClick={() => navigate(buildPath('/teacher/agent/weekly-prep'))}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:border-indigo-300 hover:shadow-sm transition-all"
              >
                <Calendar className="w-4 h-4 text-indigo-600" />
                {t('nav.weeklyPrep', 'Weekly Prep')}
              </button>
              <button
                onClick={() => handleSendMessage('Plan my week')}
                disabled={!session?.id || isSending}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs font-semibold shadow-sm hover:shadow-md hover:shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <Calendar className="w-4 h-4" />
                {t('agent.chat.planMyWeek', 'Plan my week')}
              </button>
            </div>
          </div>

          {/* Chat interface */}
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            </div>
          ) : (
            <AgentChatInterface
              session={session}
              onSendMessage={handleSendMessage}
              onOpenWeeklyPrep={() => navigate(buildPath('/teacher/agent/weekly-prep'))}
              isLoading={isSending}
            />
          )}
        </div>
      </div>
    </TeacherLayout>
  );
};

export default AgentChatPage;
