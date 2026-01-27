import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import teacherAPI from '../../services/api/teacherAPI';
import { ContentCard } from '../../components/teacher/sharing';
import {
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  TrendingUp,
  BookOpen,
  FileQuestion,
  Layers,
  Image,
  FileText,
  BookMarked,
  Calculator,
  Beaker,
  Globe,
  Languages,
  GraduationCap,
  SlidersHorizontal,
  Loader2,
  RefreshCw,
  Compass,
} from 'lucide-react';

// Content type filter options
const CONTENT_TYPES = [
  { value: '', label: 'All Types', icon: BookOpen },
  { value: 'LESSON', label: 'Lessons', icon: BookOpen },
  { value: 'QUIZ', label: 'Quizzes', icon: FileQuestion },
  { value: 'FLASHCARD_DECK', label: 'Flashcards', icon: Layers },
  { value: 'INFOGRAPHIC', label: 'Infographics', icon: Image },
  { value: 'WORKSHEET', label: 'Worksheets', icon: FileText },
  { value: 'STUDY_GUIDE', label: 'Study Guides', icon: BookMarked },
];

// Subject filter options
const SUBJECTS = [
  { value: '', label: 'All Subjects', icon: BookOpen },
  { value: 'MATH', label: 'Math', icon: Calculator },
  { value: 'SCIENCE', label: 'Science', icon: Beaker },
  { value: 'ENGLISH', label: 'English', icon: BookOpen },
  { value: 'ARABIC', label: 'Arabic', icon: Languages },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies', icon: Globe },
];

// Grade level filter options
const GRADE_LEVELS = [
  { value: '', label: 'All Grades' },
  { value: 'K', label: 'Kindergarten' },
  { value: '1', label: 'Grade 1' },
  { value: '2', label: 'Grade 2' },
  { value: '3', label: 'Grade 3' },
  { value: '4', label: 'Grade 4' },
  { value: '5', label: 'Grade 5' },
  { value: '6', label: 'Grade 6' },
  { value: '7', label: 'Grade 7' },
  { value: '8', label: 'Grade 8' },
  { value: '9', label: 'Grade 9' },
  { value: '10', label: 'Grade 10' },
  { value: '11', label: 'Grade 11' },
  { value: '12', label: 'Grade 12' },
];

// Share category filter options
const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'CURRICULUM_ALIGNED', label: 'Curriculum Aligned' },
  { value: 'PROJECT_BASED', label: 'Project Based' },
  { value: 'DIFFERENTIATED', label: 'Differentiated' },
  { value: 'ASSESSMENT', label: 'Assessment' },
  { value: 'ENRICHMENT', label: 'Enrichment' },
  { value: 'INTERVENTION', label: 'Intervention' },
  { value: 'SEASONAL', label: 'Seasonal' },
  { value: 'STEM', label: 'STEM' },
  { value: 'LITERACY', label: 'Literacy' },
  { value: 'OTHER', label: 'Other' },
];

// Sort options
const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'mostLiked', label: 'Most Liked' },
];

/**
 * DiscoverPage - Browse shared content from other teachers
 */
export default function DiscoverPage() {
  const navigate = useNavigate();
  const localizedPath = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [content, setContent] = useState([]);
  const [featuredContent, setFeaturedContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [error, setError] = useState(null);
  const [likingIds, setLikingIds] = useState(new Set());
  const [remixingIds, setRemixingIds] = useState(new Set());
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  // Filters from URL params
  const [filters, setFilters] = useState({
    contentType: searchParams.get('type') || '',
    subject: searchParams.get('subject') || '',
    gradeLevel: searchParams.get('grade') || '',
    category: searchParams.get('category') || '',
    search: searchParams.get('q') || '',
    sortBy: searchParams.get('sort') || 'recent',
  });

  // Debounced search
  const [searchInput, setSearchInput] = useState(filters.search);

  // Fetch featured content
  const fetchFeatured = useCallback(async () => {
    try {
      setFeaturedLoading(true);
      const response = await teacherAPI.getFeaturedContent();
      if (response.success && response.content) {
        setFeaturedContent(response.content);
      }
    } catch (err) {
      console.error('Failed to fetch featured content:', err);
    } finally {
      setFeaturedLoading(false);
    }
  }, []);

  // Fetch content
  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: page.toString(),
        limit: limit.toString(),
        ...(filters.contentType && { contentType: filters.contentType }),
        ...(filters.subject && { subject: filters.subject }),
        ...(filters.gradeLevel && { gradeLevel: filters.gradeLevel }),
        ...(filters.category && { category: filters.category }),
        ...(filters.search && { search: filters.search }),
        sortBy: filters.sortBy,
      };

      const response = await teacherAPI.discoverContent(params);

      if (response.content) {
        setContent(response.content);
        setTotal(response.total || 0);
        setTotalPages(response.pages || 1);
      }
    } catch (err) {
      console.error('Failed to fetch content:', err);
      setError('Failed to load content. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  // Initial load
  useEffect(() => {
    fetchFeatured();
  }, [fetchFeatured]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        setFilters((prev) => ({ ...prev, search: searchInput }));
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.contentType) params.set('type', filters.contentType);
    if (filters.subject) params.set('subject', filters.subject);
    if (filters.gradeLevel) params.set('grade', filters.gradeLevel);
    if (filters.category) params.set('category', filters.category);
    if (filters.search) params.set('q', filters.search);
    if (filters.sortBy !== 'recent') params.set('sort', filters.sortBy);
    setSearchParams(params);
  }, [filters, setSearchParams]);

  // Handle filter change
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  // Handle like
  const handleLike = async (contentId) => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    setLikingIds((prev) => new Set([...prev, contentId]));

    try {
      const item = content.find((c) => c.id === contentId);
      if (item?.isLikedByMe) {
        await teacherAPI.unlikeContent(contentId);
      } else {
        await teacherAPI.likeContent(contentId);
      }

      // Update local state
      setContent((prev) =>
        prev.map((c) =>
          c.id === contentId
            ? {
                ...c,
                isLikedByMe: !c.isLikedByMe,
                likeCount: c.isLikedByMe ? c.likeCount - 1 : c.likeCount + 1,
              }
            : c
        )
      );
    } catch (err) {
      console.error('Failed to like/unlike:', err);
    } finally {
      setLikingIds((prev) => {
        const next = new Set(prev);
        next.delete(contentId);
        return next;
      });
    }
  };

  // Handle remix
  const handleRemix = async (contentId) => {
    if (!teacher) {
      navigate(localizedPath('/teacher/login'));
      return;
    }

    setRemixingIds((prev) => new Set([...prev, contentId]));

    try {
      const response = await teacherAPI.remixContent(contentId);
      if (response.id) {
        // Navigate to the new content
        navigate(localizedPath(`/teacher/content/${response.id}`));
      }
    } catch (err) {
      console.error('Failed to remix:', err);
      alert(err.message || 'Failed to remix content');
    } finally {
      setRemixingIds((prev) => {
        const next = new Set(prev);
        next.delete(contentId);
        return next;
      });
    }
  };

  // Handle view
  const handleView = (contentId) => {
    navigate(localizedPath(`/teacher/discover/${contentId}`));
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      contentType: '',
      subject: '',
      gradeLevel: '',
      category: '',
      search: '',
      sortBy: 'recent',
    });
    setSearchInput('');
    setPage(1);
  };

  // Check if any filter is active
  const hasActiveFilters =
    filters.contentType ||
    filters.subject ||
    filters.gradeLevel ||
    filters.category ||
    filters.search;

  return (
    <div className="min-h-screen bg-teacher-background">
      {/* Header */}
      <div className="bg-white border-b border-teacher-border sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teacher-sage/10 flex items-center justify-center">
                <Compass className="w-5 h-5 text-teacher-sage" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-teacher-text">Discover</h1>
                <p className="text-sm text-teacher-text/60">
                  Browse content shared by teachers
                </p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-teacher-text/40" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search lessons, quizzes, flashcards..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teacher-border focus:border-teacher-sage focus:ring-1 focus:ring-teacher-sage outline-none bg-white text-teacher-text"
              />
              {searchInput && (
                <button
                  onClick={() => {
                    setSearchInput('');
                    handleFilterChange('search', '');
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-teacher-warmGray/50 rounded"
                >
                  <X className="w-4 h-4 text-teacher-text/40" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
                showFilters || hasActiveFilters
                  ? 'border-teacher-sage bg-teacher-sage/10 text-teacher-sage'
                  : 'border-teacher-border text-teacher-text/70 hover:bg-teacher-warmGray/30'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span className="hidden sm:inline">Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-teacher-sage" />
              )}
            </button>

            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-teacher-border text-teacher-text bg-white focus:border-teacher-sage focus:ring-1 focus:ring-teacher-sage outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-teacher-border overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-4 py-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Content Type */}
                  <div>
                    <label className="block text-xs font-medium text-teacher-text/60 mb-1.5">
                      Content Type
                    </label>
                    <select
                      value={filters.contentType}
                      onChange={(e) => handleFilterChange('contentType', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-teacher-border text-sm text-teacher-text bg-white focus:border-teacher-sage outline-none"
                    >
                      {CONTENT_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Subject */}
                  <div>
                    <label className="block text-xs font-medium text-teacher-text/60 mb-1.5">
                      Subject
                    </label>
                    <select
                      value={filters.subject}
                      onChange={(e) => handleFilterChange('subject', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-teacher-border text-sm text-teacher-text bg-white focus:border-teacher-sage outline-none"
                    >
                      {SUBJECTS.map((subj) => (
                        <option key={subj.value} value={subj.value}>
                          {subj.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Grade Level */}
                  <div>
                    <label className="block text-xs font-medium text-teacher-text/60 mb-1.5">
                      Grade Level
                    </label>
                    <select
                      value={filters.gradeLevel}
                      onChange={(e) => handleFilterChange('gradeLevel', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-teacher-border text-sm text-teacher-text bg-white focus:border-teacher-sage outline-none"
                    >
                      {GRADE_LEVELS.map((grade) => (
                        <option key={grade.value} value={grade.value}>
                          {grade.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-medium text-teacher-text/60 mb-1.5">
                      Category
                    </label>
                    <select
                      value={filters.category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-teacher-border text-sm text-teacher-text bg-white focus:border-teacher-sage outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="mt-3 inline-flex items-center gap-1.5 text-sm text-teacher-sage hover:text-teacher-sage/80"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Clear all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Featured Section (only show when no filters) */}
        {!hasActiveFilters && featuredContent.length > 0 && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-teacher-gold" />
              <h2 className="text-lg font-semibold text-teacher-text">Featured This Week</h2>
            </div>

            {featuredLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-teacher-sage" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredContent.map((item) => (
                  <ContentCard
                    key={item.id}
                    content={item}
                    onLike={handleLike}
                    onRemix={handleRemix}
                    onView={handleView}
                    isLiking={likingIds.has(item.id)}
                    compact
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* All Content Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teacher-sage" />
              <h2 className="text-lg font-semibold text-teacher-text">
                {hasActiveFilters ? 'Search Results' : 'All Shared Content'}
              </h2>
              <span className="text-sm text-teacher-text/50">
                ({total.toLocaleString()} {total === 1 ? 'resource' : 'resources'})
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-teacher-sage" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-teacher-text/60 mb-4">{error}</p>
              <button
                onClick={fetchContent}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          ) : content.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-full bg-teacher-warmGray/50 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-teacher-text/30" />
              </div>
              <h3 className="text-lg font-medium text-teacher-text mb-2">
                No content found
              </h3>
              <p className="text-teacher-text/60 mb-4">
                {hasActiveFilters
                  ? 'Try adjusting your filters or search terms'
                  : 'Be the first to share content with the community!'}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teacher-sage text-white hover:bg-teacher-sage/90 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {content.map((item) => (
                  <ContentCard
                    key={item.id}
                    content={item}
                    onLike={handleLike}
                    onRemix={handleRemix}
                    onView={handleView}
                    isLiking={likingIds.has(item.id)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-teacher-border text-teacher-text disabled:opacity-50 disabled:cursor-not-allowed hover:bg-teacher-warmGray/30 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="px-4 py-2 text-sm text-teacher-text">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-teacher-border text-teacher-text disabled:opacity-50 disabled:cursor-not-allowed hover:bg-teacher-warmGray/30 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
