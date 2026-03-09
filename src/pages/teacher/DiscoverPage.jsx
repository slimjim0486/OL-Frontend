import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  Filter,
  TrendingUp,
  Clock,
  Heart,
  Compass,
  Globe2,
  BookOpen,
  GraduationCap,
  Layers,
  Share2,
} from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { getTeacherContentDetailPath } from '../../utils/teacherContentRouting';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import DiscoverContentCard from '../../components/teacher/sharing/DiscoverContentCard';

const CONTENT_TYPES = [
  { value: 'LESSON', label: 'Lessons', icon: BookOpen },
  { value: 'QUIZ', label: 'Quizzes', icon: GraduationCap },
  { value: 'FLASHCARD_DECK', label: 'Flashcards', icon: Layers },
  { value: 'INFOGRAPHIC', label: 'Infographics', icon: Sparkles },
  { value: 'WORKSHEET', label: 'Worksheets', icon: BookOpen },
  { value: 'STUDY_GUIDE', label: 'Study Guides', icon: BookOpen },
];

const SUBJECTS = [
  { value: 'MATH', label: 'Math', color: 'plum' },
  { value: 'SCIENCE', label: 'Science', color: 'sage' },
  { value: 'ENGLISH', label: 'English', color: 'gold' },
  { value: 'ARABIC', label: 'Arabic', color: 'terracotta' },
  { value: 'HISTORY', label: 'History', color: 'chalk' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies', color: 'plum' },
  { value: 'COMPUTER_SCIENCE', label: 'Computer Science', color: 'chalk' },
  { value: 'ART', label: 'Art', color: 'gold' },
  { value: 'MUSIC', label: 'Music', color: 'terracotta' },
  { value: 'OTHER', label: 'Other', color: 'sage' },
];

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent', icon: Clock },
  { value: 'popular', label: 'Most Remixed', icon: TrendingUp },
  { value: 'mostLiked', label: 'Most Liked', icon: Heart },
];

const SHARE_CATEGORIES = [
  { value: 'CURRICULUM_ALIGNED', label: 'Curriculum Aligned' },
  { value: 'PROJECT_BASED', label: 'Project Based' },
  { value: 'DIFFERENTIATED', label: 'Differentiated' },
  { value: 'ASSESSMENT', label: 'Assessment' },
  { value: 'ENRICHMENT', label: 'Enrichment' },
  { value: 'STEM', label: 'STEM' },
  { value: 'LITERACY', label: 'Literacy' },
];

export default function DiscoverPage() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [filters, setFilters] = useState({
    search: '',
    contentType: '',
    subject: '',
    gradeLevel: '',
    category: '',
    sortBy: 'recent',
  });
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const limit = 12;

  const [content, setContent] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [likeLoadingId, setLikeLoadingId] = useState(null);
  const [remixLoadingId, setRemixLoadingId] = useState(null);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.contentType) count++;
    if (filters.subject) count++;
    if (filters.gradeLevel) count++;
    if (filters.category) count++;
    return count;
  }, [filters]);

  const requestParams = useMemo(() => {
    const params = {
      page,
      limit,
      sortBy: filters.sortBy,
      search: filters.search.trim(),
      contentType: filters.contentType || undefined,
      subject: filters.subject || undefined,
      gradeLevel: filters.gradeLevel.trim() || undefined,
      category: filters.category || undefined,
    };
    return params;
  }, [filters, page]);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherAPI.discoverSharedContent(requestParams);
      const items = response?.content || [];
      setContent(items);
      setTotal(response?.total || 0);
      setPages(response?.pages || 1);
    } catch (err) {
      setError(err.message || 'Failed to load shared content.');
    } finally {
      setLoading(false);
    }
  }, [requestParams]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      contentType: '',
      subject: '',
      gradeLevel: '',
      category: '',
      sortBy: 'recent',
    });
    setPage(1);
  };

  const handleToggleLike = async (item) => {
    if (!item?.id) return;
    setLikeLoadingId(item.id);

    const wasLiked = !!item.isLikedByMe;
    setContent((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              isLikedByMe: !wasLiked,
              likeCount: Math.max(0, (c.likeCount || 0) + (wasLiked ? -1 : 1)),
            }
          : c
      )
    );

    try {
      if (wasLiked) {
        await teacherAPI.unlikeSharedContent(item.id);
      } else {
        await teacherAPI.likeSharedContent(item.id);
      }
    } catch (err) {
      setContent((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
                ...c,
                isLikedByMe: wasLiked,
                likeCount: Math.max(0, (c.likeCount || 0) + (wasLiked ? 1 : -1)),
              }
            : c
        )
      );
      setError(err.message || 'Failed to update like.');
    } finally {
      setLikeLoadingId(null);
    }
  };

  const handleRemix = async (item) => {
    if (!item?.id || remixLoadingId) return;
    setRemixLoadingId(item.id);
    try {
      const response = await teacherAPI.remixSharedContent(item.id);
      const remixId = response?.id || response?.data?.id;
      if (remixId) {
        navigate(getTeacherContentDetailPath(buildPath, {
          id: remixId,
          contentType: item.contentType,
        }));
        return;
      }
      throw new Error('Remix created but no ID was returned.');
    } catch (err) {
      setError(err.message || 'Failed to remix content.');
    } finally {
      setRemixLoadingId(null);
    }
  };

  const headerActions = (
    <Link
      to={buildPath('/teacher/my-shared')}
      className="teacher-btn-secondary flex items-center gap-2"
    >
      <Share2 className="w-4 h-4" />
      <span className="hidden sm:inline">My Shared</span>
    </Link>
  );

  return (
    <TeacherLayout
      title="Discover"
      subtitle="Browse shared content from other teachers"
      headerActions={headerActions}
      backTo="/teacher/dashboard"
      backLabel="Back to Dashboard"
    >
      <div className="space-y-6">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teacher-chalk via-teacher-chalkLight to-teacher-chalk p-6 lg:p-8"
        >
          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-teacher-gold/20 blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
              className="absolute top-10 right-20 opacity-20"
            >
              <Compass className="w-24 h-24 text-teacher-gold" />
            </motion.div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                <Globe2 className="w-7 h-7 text-teacher-gold" />
              </div>
              <div>
                <h2 className="font-display text-2xl lg:text-3xl font-semibold !text-white">
                  Explore Teacher Resources
                </h2>
                <p className="text-white/80 text-sm lg:text-base mt-1">
                  {total.toLocaleString()} shared resources from educators worldwide
                </p>
              </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-teacher-inkLight" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search lessons, quizzes, flashcards..."
                className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/95 backdrop-blur-sm text-teacher-ink placeholder:text-teacher-inkLight/60 focus:outline-none focus:ring-2 focus:ring-teacher-gold/50 shadow-teacher-lg text-base"
              />
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap gap-4 mt-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                <Sparkles className="w-4 h-4 text-teacher-gold" />
                <span className="text-white text-sm font-medium">{total} Resources</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm">
                <TrendingUp className="w-4 h-4 text-teacher-gold" />
                <span className="text-white text-sm font-medium">Community Driven</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl border border-teacher-ink/5 shadow-teacher-sm p-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            {/* Sort Options */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
              {SORT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = filters.sortBy === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => handleFilterChange('sortBy', option.value)}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all
                      ${isActive
                        ? 'bg-teacher-chalk text-white shadow-teacher-sm'
                        : 'bg-teacher-paper text-teacher-ink hover:bg-teacher-chalk/10'
                      }
                    `}
                  >
                    <Icon className="w-4 h-4" />
                    {option.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block w-px h-8 bg-teacher-ink/10" />

            {/* Filter Toggle & Quick Filters */}
            <div className="flex items-center gap-2 flex-1">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${showFilters || activeFilterCount > 0
                    ? 'bg-teacher-gold/10 text-teacher-gold border border-teacher-gold/20'
                    : 'bg-teacher-paper text-teacher-ink hover:bg-teacher-chalk/10'
                  }
                `}
              >
                <Filter className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-teacher-gold text-white text-xs">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Active Filters Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-1">
                {filters.contentType && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-plum/10 text-teacher-plum text-xs font-medium whitespace-nowrap">
                    {CONTENT_TYPES.find(t => t.value === filters.contentType)?.label || filters.contentType}
                    <button onClick={() => handleFilterChange('contentType', '')} className="hover:bg-teacher-plum/20 rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.subject && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-sage/10 text-teacher-sage text-xs font-medium whitespace-nowrap">
                    {SUBJECTS.find(s => s.value === filters.subject)?.label || filters.subject}
                    <button onClick={() => handleFilterChange('subject', '')} className="hover:bg-teacher-sage/20 rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.category && (
                  <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-terracotta/10 text-teacher-terracotta text-xs font-medium whitespace-nowrap">
                    {SHARE_CATEGORIES.find(c => c.value === filters.category)?.label || filters.category}
                    <button onClick={() => handleFilterChange('category', '')} className="hover:bg-teacher-terracotta/20 rounded-full p-0.5">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              {/* Refresh */}
              <button
                onClick={loadContent}
                className="p-2 rounded-xl text-teacher-inkLight hover:text-teacher-chalk hover:bg-teacher-chalk/10 transition-all"
              >
                <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Expanded Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="pt-4 mt-4 border-t border-teacher-ink/5 space-y-4">
                  {/* Content Types */}
                  <div>
                    <label className="text-xs font-semibold text-teacher-inkLight uppercase tracking-wider mb-2 block">
                      Content Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CONTENT_TYPES.map((type) => {
                        const Icon = type.icon;
                        const isActive = filters.contentType === type.value;
                        return (
                          <button
                            key={type.value}
                            onClick={() => handleFilterChange('contentType', isActive ? '' : type.value)}
                            className={`
                              flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
                              ${isActive
                                ? 'bg-teacher-plum text-white'
                                : 'bg-teacher-plum/5 text-teacher-plum hover:bg-teacher-plum/10 border border-teacher-plum/10'
                              }
                            `}
                          >
                            <Icon className="w-4 h-4" />
                            {type.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subjects */}
                  <div>
                    <label className="text-xs font-semibold text-teacher-inkLight uppercase tracking-wider mb-2 block">
                      Subject
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SUBJECTS.map((subject) => {
                        const isActive = filters.subject === subject.value;
                        const colorClasses = {
                          plum: isActive ? 'bg-teacher-plum text-white' : 'bg-teacher-plum/5 text-teacher-plum hover:bg-teacher-plum/10 border-teacher-plum/10',
                          sage: isActive ? 'bg-teacher-sage text-white' : 'bg-teacher-sage/5 text-teacher-sage hover:bg-teacher-sage/10 border-teacher-sage/10',
                          gold: isActive ? 'bg-teacher-gold text-white' : 'bg-teacher-gold/5 text-teacher-gold hover:bg-teacher-gold/10 border-teacher-gold/10',
                          terracotta: isActive ? 'bg-teacher-terracotta text-white' : 'bg-teacher-terracotta/5 text-teacher-terracotta hover:bg-teacher-terracotta/10 border-teacher-terracotta/10',
                          chalk: isActive ? 'bg-teacher-chalk text-white' : 'bg-teacher-chalk/5 text-teacher-chalk hover:bg-teacher-chalk/10 border-teacher-chalk/10',
                        };
                        return (
                          <button
                            key={subject.value}
                            onClick={() => handleFilterChange('subject', isActive ? '' : subject.value)}
                            className={`
                              px-3 py-2 rounded-lg text-sm font-medium transition-all border
                              ${colorClasses[subject.color]}
                            `}
                          >
                            {subject.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="text-xs font-semibold text-teacher-inkLight uppercase tracking-wider mb-2 block">
                      Category
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SHARE_CATEGORIES.map((cat) => {
                        const isActive = filters.category === cat.value;
                        return (
                          <button
                            key={cat.value}
                            onClick={() => handleFilterChange('category', isActive ? '' : cat.value)}
                            className={`
                              px-3 py-2 rounded-lg text-sm font-medium transition-all
                              ${isActive
                                ? 'bg-teacher-terracotta text-white'
                                : 'bg-teacher-terracotta/5 text-teacher-terracotta hover:bg-teacher-terracotta/10 border border-teacher-terracotta/10'
                              }
                            `}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Grade Level Input */}
                  <div>
                    <label className="text-xs font-semibold text-teacher-inkLight uppercase tracking-wider mb-2 block">
                      Grade Level
                    </label>
                    <input
                      type="text"
                      value={filters.gradeLevel}
                      onChange={(e) => handleFilterChange('gradeLevel', e.target.value)}
                      placeholder="e.g., K-2, 3rd Grade, High School"
                      className="w-full max-w-xs px-4 py-2.5 border border-teacher-ink/10 rounded-xl bg-white text-sm text-teacher-ink placeholder:text-teacher-inkLight/60 focus:outline-none focus:border-teacher-chalk focus:ring-2 focus:ring-teacher-chalk/10 transition-all"
                    />
                  </div>

                  {/* Reset */}
                  {activeFilterCount > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="text-sm text-teacher-coral hover:text-teacher-coral/80 font-medium"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-teacher-coral/10 border border-teacher-coral/20 text-teacher-coral px-4 py-3 rounded-xl text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-teacher-ink/5 p-5 h-72"
              >
                <div className="animate-pulse space-y-4">
                  <div className="flex gap-2">
                    <div className="h-6 w-24 bg-teacher-ink/5 rounded-full" />
                    <div className="h-6 w-16 bg-teacher-ink/5 rounded-full" />
                  </div>
                  <div className="h-6 w-3/4 bg-teacher-ink/10 rounded-lg" />
                  <div className="h-4 w-full bg-teacher-ink/5 rounded-lg" />
                  <div className="h-4 w-2/3 bg-teacher-ink/5 rounded-lg" />
                  <div className="flex-1" />
                  <div className="flex gap-2 pt-4 border-t border-teacher-ink/5">
                    <div className="h-10 flex-1 bg-teacher-ink/5 rounded-xl" />
                    <div className="h-10 flex-1 bg-teacher-ink/5 rounded-xl" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : content.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-teacher-chalk/10 flex items-center justify-center">
              <Compass className="w-10 h-10 text-teacher-chalk" />
            </div>
            <h3 className="font-display text-xl font-semibold text-teacher-ink mb-2">
              No content found
            </h3>
            <p className="text-teacher-inkLight max-w-md mx-auto">
              Try adjusting your filters or search terms to discover more resources from the community.
            </p>
            {activeFilterCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="mt-4 text-teacher-chalk hover:text-teacher-chalkLight font-medium"
              >
                Clear all filters
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
            >
              {content.map((item, index) => (
                <DiscoverContentCard
                  key={item.id}
                  content={item}
                  onToggleLike={handleToggleLike}
                  onRemix={handleRemix}
                  likeLoading={likeLoadingId === item.id}
                  remixLoading={remixLoadingId === item.id}
                  delay={index * 0.05}
                />
              ))}
            </motion.div>

            {/* Pagination */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-between pt-4"
            >
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="teacher-btn-secondary inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="flex items-center gap-2">
                {[...Array(Math.min(5, pages))].map((_, i) => {
                  let pageNum;
                  if (pages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= pages - 2) {
                    pageNum = pages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => setPage(pageNum)}
                      className={`
                        w-10 h-10 rounded-xl text-sm font-medium transition-all
                        ${page === pageNum
                          ? 'bg-teacher-chalk text-white'
                          : 'bg-teacher-paper text-teacher-ink hover:bg-teacher-chalk/10'
                        }
                      `}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page >= pages}
                className="teacher-btn-secondary inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </motion.div>
          </>
        )}
      </div>
    </TeacherLayout>
  );
}
