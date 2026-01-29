import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Download,
  Eye,
  Heart,
  GitBranch,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import ContentCard from '../../components/teacher/sharing/ContentCard';
import RemixAttribution from '../../components/teacher/sharing/RemixAttribution';

const TABS = [
  { key: 'shared', label: 'Shared' },
  { key: 'remixes', label: 'Remixes' },
  { key: 'likes', label: 'Likes' },
];

export default function MySharedPage() {
  const { buildPath } = useLocalizedPath();

  const [activeTab, setActiveTab] = useState('shared');
  const [stats, setStats] = useState(null);
  const [shared, setShared] = useState([]);
  const [remixes, setRemixes] = useState([]);
  const [likes, setLikes] = useState([]);
  const [likesPage, setLikesPage] = useState(1);
  const likesLimit = 9;
  const [likesPages, setLikesPages] = useState(1);

  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [loadingLikes, setLoadingLikes] = useState(true);
  const [error, setError] = useState(null);

  const headerActions = (
    <Link to={buildPath('/teacher/discover')} className="teacher-btn-primary">
      Discover
    </Link>
  );

  const loadDashboard = useCallback(async () => {
    setLoadingDashboard(true);
    setError(null);
    try {
      const [statsResponse, sharedResponse, remixesResponse] = await Promise.all([
        teacherAPI.getMySharingStats(),
        teacherAPI.getMySharedContent(),
        teacherAPI.getMyRemixedContent(),
      ]);

      setStats(statsResponse || null);
      setShared(sharedResponse?.content || []);
      setRemixes(remixesResponse?.content || []);
    } catch (err) {
      setError(err.message || 'Failed to load sharing dashboard.');
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const loadLikes = useCallback(async () => {
    setLoadingLikes(true);
    setError(null);
    try {
      const response = await teacherAPI.getMyLikedContent({
        page: likesPage,
        limit: likesLimit,
      });
      setLikes(response?.content || []);
      setLikesPages(response?.pages || 1);
    } catch (err) {
      setError(err.message || 'Failed to load liked content.');
    } finally {
      setLoadingLikes(false);
    }
  }, [likesLimit, likesPage]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadLikes();
  }, [loadLikes]);

  const statCards = useMemo(
    () => [
      { icon: Sparkles, label: 'Shared', value: stats?.totalShared || 0 },
      { icon: Download, label: 'Remixes', value: stats?.totalDownloads || 0 },
      { icon: Eye, label: 'Views', value: stats?.totalViews || 0 },
      { icon: Heart, label: 'Likes', value: stats?.totalLikes || 0 },
    ],
    [stats]
  );

  return (
    <TeacherLayout
      title="My Shared"
      subtitle="Track sharing performance and manage public content"
      headerActions={headerActions}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4 sm:space-y-6"
      >
        {error && (
          <div className="bg-teacher-coral/10 border border-teacher-coral/20 text-teacher-coral px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {statCards.map((item) => (
            <div key={item.label} className="teacher-stat-card">
              <item.icon className="w-5 h-5 text-teacher-chalk mb-2" />
              <p className="text-xl sm:text-2xl font-bold text-teacher-ink">{item.value}</p>
              <p className="text-xs sm:text-sm text-teacher-inkLight">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="teacher-card p-2">
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const active = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-teacher-chalk text-white shadow-sm'
                      : 'text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'shared' && (
          loadingDashboard ? (
            <div className="teacher-card p-10 text-center text-teacher-inkLight">
              Loading shared content…
            </div>
          ) : shared.length === 0 ? (
            <div className="teacher-card p-10 text-center">
              <p className="font-semibold text-teacher-ink">Nothing shared yet</p>
              <p className="text-sm text-teacher-inkLight mt-1">
                Share a published lesson to appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {shared.map((item) => {
                // Route flashcard decks and quizzes to dedicated view pages
                const detailPath = item.contentType === 'FLASHCARD_DECK'
                  ? buildPath(`/teacher/flashcards/${item.id}`)
                  : item.contentType === 'QUIZ'
                    ? buildPath(`/teacher/quiz/${item.id}`)
                    : buildPath(`/teacher/content/${item.id}`);
                return (
                  <ContentCard
                    key={item.id}
                    content={item}
                    showActions={false}
                    detailPath={detailPath}
                  />
                );
              })}
            </div>
          )
        )}

        {activeTab === 'remixes' && (
          loadingDashboard ? (
            <div className="teacher-card p-10 text-center text-teacher-inkLight">
              Loading remixes…
            </div>
          ) : remixes.length === 0 ? (
            <div className="teacher-card p-10 text-center">
              <p className="font-semibold text-teacher-ink">No remixes yet</p>
              <p className="text-sm text-teacher-inkLight mt-1">
                Remix shared content from Discover to see it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {remixes.map((item) => {
                // Route flashcard decks and quizzes to dedicated view pages
                const viewPath = item.contentType === 'FLASHCARD_DECK'
                  ? buildPath(`/teacher/flashcards/${item.id}`)
                  : item.contentType === 'QUIZ'
                    ? buildPath(`/teacher/quiz/${item.id}`)
                    : buildPath(`/teacher/content/${item.id}`);
                return (
                <div key={item.id} className="teacher-card p-5 border border-teacher-ink/5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-teacher-inkLight mb-1">
                        Remix
                      </div>
                      <h3 className="font-display font-semibold text-teacher-ink line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                    <Link
                      to={viewPath}
                      className="teacher-btn-secondary inline-flex items-center gap-1.5 text-xs px-3 py-1.5"
                    >
                      Open
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <RemixAttribution remixedFrom={item.remixedFrom} remixedFromId={item.remixedFromId} />
                  <div className="text-xs text-teacher-inkLight">
                    Created {new Date(item.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
                );
              })}
            </div>
          )
        )}

        {activeTab === 'likes' && (
          loadingLikes ? (
            <div className="teacher-card p-10 text-center text-teacher-inkLight">
              Loading liked content…
            </div>
          ) : likes.length === 0 ? (
            <div className="teacher-card p-10 text-center">
              <p className="font-semibold text-teacher-ink">No likes yet</p>
              <p className="text-sm text-teacher-inkLight mt-1">
                Like content in Discover to save it here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {likes.map((item) => (
                  <ContentCard key={item.id} content={item} showActions={false} />
                ))}
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setLikesPage((p) => Math.max(1, p - 1))}
                  disabled={likesPage <= 1}
                  className="teacher-btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <div className="text-sm text-teacher-inkLight">
                  Page {likesPage} of {Math.max(1, likesPages)}
                </div>
                <button
                  type="button"
                  onClick={() => setLikesPage((p) => Math.min(likesPages, p + 1))}
                  disabled={likesPage >= likesPages}
                  className="teacher-btn-secondary inline-flex items-center gap-2 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        )}
      </motion.div>
    </TeacherLayout>
  );
}
