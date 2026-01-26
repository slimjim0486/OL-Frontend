import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Trash2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { brainstormAPI } from '../../services/api/brainstormAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const CURRICULUM_OPTIONS = [
  { value: '', label: 'All Curricula' },
  { value: 'BRITISH', label: 'British' },
  { value: 'AMERICAN', label: 'American' },
  { value: 'IB', label: 'IB' },
  { value: 'INDIAN_CBSE', label: 'CBSE' },
  { value: 'INDIAN_ICSE', label: 'ICSE' },
  { value: 'ARABIC', label: 'Arabic' },
];

const SUBJECT_OPTIONS = [
  { value: '', label: 'All Subjects' },
  { value: 'MATH', label: 'Math' },
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ENGLISH', label: 'English' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies' },
  { value: 'HISTORY', label: 'History' },
  { value: 'GEOGRAPHY', label: 'Geography' },
  { value: 'ARABIC', label: 'Arabic' },
  { value: 'ISLAMIC_STUDIES', label: 'Islamic Studies' },
  { value: 'ART', label: 'Art' },
  { value: 'MUSIC', label: 'Music' },
  { value: 'OTHER', label: 'Other' },
];

const formatCurriculum = (value) => {
  const option = CURRICULUM_OPTIONS.find((item) => item.value === value);
  return option ? option.label : value || 'General';
};

const formatSubject = (value) => {
  const option = SUBJECT_OPTIONS.find((item) => item.value === value);
  return option ? option.label : value || 'General';
};

const BrainstormHistoryPage = () => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const [sessions, setSessions] = useState([]);
  const [curriculumFilter, setCurriculumFilter] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [exportingId, setExportingId] = useState(null);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await brainstormAPI.getSessions({
        page,
        limit,
        curriculumType: curriculumFilter || undefined,
        subject: subjectFilter || undefined,
        search: search || undefined,
      });
      const sessionsData = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setSessions(sessionsData);
      setTotal(response.total || response.data?.total || 0);
    } catch (err) {
      console.error('Failed to load brainstorm sessions', err);
    } finally {
      setLoading(false);
    }
  }, [page, limit, curriculumFilter, subjectFilter, search]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    setPage(1);
  }, [curriculumFilter, subjectFilter, search]);

  const handleExport = async (sessionId, format = 'markdown') => {
    setExportingId(sessionId);
    try {
      const response = await brainstormAPI.exportSession(sessionId, format);
      const payload = response.data || response;
      const content = payload.data?.content || payload.content;
      const blob = new Blob([content], {
        type: format === 'markdown' ? 'text/markdown' : 'text/plain',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `brainstorm-${sessionId.slice(0, 8)}.${format === 'markdown' ? 'md' : 'txt'}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export session', err);
    } finally {
      setExportingId(null);
    }
  };

  const handleDelete = async (sessionId) => {
    try {
      await brainstormAPI.deleteSession(sessionId);
      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to delete session', err);
    }
  };

  const headerActions = (
    <button
      type="button"
      onClick={() => navigate(buildPath('/teacher/brainstorm'))}
      className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-teacher-ink text-white text-sm font-medium shadow-teacher hover:shadow-teacher-lg transition-all"
    >
      <Plus className="w-4 h-4" />
      New Session
    </button>
  );

  return (
    <TeacherLayout
      title="Brainstorm History"
      subtitle="Review and continue your curriculum-aligned brainstorm sessions"
      headerActions={headerActions}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={buildPath('/teacher/dashboard')}
            className="inline-flex items-center gap-2 text-sm text-teacher-inkLight hover:text-teacher-ink"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        <div className="bg-white/90 border border-teacher-ink/10 rounded-2xl p-4 sm:p-5 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <select
                value={curriculumFilter}
                onChange={(event) => setCurriculumFilter(event.target.value)}
                className="w-full appearance-none px-3 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              >
                {CURRICULUM_OPTIONS.map((option) => (
                  <option key={option.value || 'all'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <select
                value={subjectFilter}
                onChange={(event) => setSubjectFilter(event.target.value)}
                className="w-full appearance-none px-3 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              >
                {SUBJECT_OPTIONS.map((option) => (
                  <option key={option.value || 'all'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search sessions..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white/80 border border-teacher-ink/10 rounded-2xl p-6 text-sm text-teacher-inkLight">
            Loading sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white/80 border border-teacher-ink/10 rounded-2xl p-6 text-sm text-teacher-inkLight">
            No brainstorm sessions yet. Start a new session to capture ideas.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {sessions.map((session) => {
              const messageCount = session._count?.messages || session.messages?.length || 0;
              const creditEstimate = Math.ceil((session.totalTokens || 0) / 1000);
              return (
                <div
                  key={session.id}
                  className="bg-white/90 border border-teacher-ink/10 rounded-2xl p-5 shadow-sm space-y-3"
                >
                  <div>
                    <p className="text-base font-semibold text-teacher-ink">
                      {session.title || 'Untitled Brainstorm'}
                    </p>
                    <p className="text-xs text-teacher-inkLight">
                      {formatCurriculum(session.curriculumType)}{session.gradeLevel ? ` | ${session.gradeLevel}` : ''}{' '}
                      {session.subject ? ` | ${formatSubject(session.subject)}` : ''}
                    </p>
                  </div>
                  <div className="text-xs text-teacher-inkLight">
                    {messageCount} messages | {creditEstimate} credits | Updated {new Date(session.updatedAt).toLocaleDateString()}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(buildPath(`/teacher/brainstorm/${session.id}`))}
                      className="px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm text-teacher-ink hover:bg-teacher-paper"
                    >
                      Continue
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport(session.id)}
                      className="px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm text-teacher-ink hover:bg-teacher-paper inline-flex items-center gap-2"
                      disabled={exportingId === session.id}
                    >
                      <Download className="w-4 h-4" />
                      {exportingId === session.id ? 'Exporting...' : 'Export'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(session.id)}
                      className="px-3 py-2 rounded-xl border border-red-200 text-sm text-red-600 hover:bg-red-50 inline-flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm text-teacher-ink disabled:opacity-60"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="text-xs text-teacher-inkLight">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teacher-ink/10 text-sm text-teacher-ink disabled:opacity-60"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
};

export default BrainstormHistoryPage;
