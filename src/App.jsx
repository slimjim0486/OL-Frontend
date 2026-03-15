import { createBrowserRouter, RouterProvider, Navigate, Outlet, ScrollRestoration, useParams, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { isNativeApp } from './utils/platform';
import { TEACHER_AGENT_ENABLED, TEACHER_DEFAULT_ONBOARDING_PATH } from './constants/featureFlags';
import { LessonProvider } from './context/LessonContext';
import { GamificationProvider } from './context/GamificationContext';
import { FlashcardProvider } from './context/FlashcardContext';
import { ChatProvider } from './context/ChatContext';
import { AuthProvider } from './context/AuthContext';
import { TeacherAuthProvider } from './context/TeacherAuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { ModeProvider } from './context/ModeContext';
import { SelectionProvider } from './context/SelectionContext';
import { NotebookProvider } from './context/NotebookContext';
import { VoiceProvider } from './context/VoiceContext';
import { EncouragementProvider } from './context/EncouragementContext';
import { RevenueCatProvider } from './context/RevenueCatContext';

// Components that are needed immediately (keep static imports)
import { RewardPopup } from './components/Gamification';
import { EncouragementOverlay } from './components/Encouragement';
import RotateDevicePrompt from './components/UI/RotateDevicePrompt';
import ProtectedRoute from './components/Routing/ProtectedRoute';
import ProtectedTeacherRoute from './components/Routing/ProtectedTeacherRoute';
import { ProtectedAdminRoute, PublicAdminRoute } from './components/Routing/ProtectedAdminRoute';
import ModeRoute from './components/Routing/ModeRoute';
import { ParentLayout } from './components/Layouts';
import { AdminLayout } from './components/admin';
import ProtectedChildLayout from './components/Layouts/ProtectedChildLayout';
import ParentPinVerification from './components/Parent/ParentPinVerification';
import { NotebookModal } from './components/Notebook';
import { useAuth } from './context/AuthContext';

// ============================================
// LAZY-LOADED PAGES (Code-Splitting)
// ============================================

// Helper to handle chunk loading failures (happens when users have stale cached HTML after deployment)
const lazyWithRetry = (importFn) => {
    return lazy(() =>
        importFn().catch((error) => {
            // Check if this is a chunk loading error
            if (error.message.includes('Failed to fetch dynamically imported module') ||
                error.message.includes('Loading chunk') ||
                error.message.includes('Loading CSS chunk')) {
                console.warn('[ChunkLoadError] Reloading page to get fresh assets...', error.message);
                // Reload the page to get fresh HTML with correct chunk references
                window.location.reload();
                // Return a never-resolving promise to prevent rendering while reloading
                return new Promise(() => {});
            }
            throw error;
        })
    );
};

// Loading fallback component
const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600"></div>
            <span className="text-sm text-gray-500">Loading...</span>
        </div>
    </div>
);

// Splash screen for native apps (not lazy - needs to load immediately)
import SplashScreen from './components/SplashScreen';

// Public Pages (Landing, About, etc.) - using lazyWithRetry for critical user-facing pages
const HomePage = lazyWithRetry(() => import(/* webpackChunkName: "home" */ './pages/HomePage'));
const LoginPage = lazyWithRetry(() => import(/* webpackChunkName: "auth" */ './pages/LoginPage'));
const OnboardingPage = lazyWithRetry(() => import(/* webpackChunkName: "onboarding" */ './pages/OnboardingPage'));
const AboutPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/AboutPage'));
const HowItWorksPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/HowItWorksPage'));
const ContactPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/ContactPage'));
const BlogPage = lazyWithRetry(() => import(/* webpackChunkName: "blog" */ './pages/BlogPage'));
const BlogPostPage = lazyWithRetry(() => import(/* webpackChunkName: "blog" */ './pages/BlogPostPage'));
const PublicResourcePage = lazyWithRetry(() => import(/* webpackChunkName: "public-resource" */ './pages/PublicResourcePage'));
const FAQPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/FAQPage'));
const GlossaryPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/GlossaryPage'));
const NotFoundPage = lazyWithRetry(() => import(/* webpackChunkName: "static" */ './pages/NotFoundPage'));

// Legal Pages (using lazyWithRetry for critical pages)
const PrivacyPolicyPage = lazyWithRetry(() => import(/* webpackChunkName: "legal" */ './pages/legal/PrivacyPolicyPage'));
const TermsOfServicePage = lazyWithRetry(() => import(/* webpackChunkName: "legal" */ './pages/legal/TermsOfServicePage'));
const CoppaCompliancePage = lazyWithRetry(() => import(/* webpackChunkName: "legal" */ './pages/legal/CoppaCompliancePage'));

// Child/Student Pages
const ChildDashboard = lazyWithRetry(() => import(/* webpackChunkName: "child" */ './pages/ChildDashboard'));
const StudyPage = lazyWithRetry(() => import(/* webpackChunkName: "study" */ './pages/StudyPage'));
const AchievementsPage = lazyWithRetry(() => import(/* webpackChunkName: "child" */ './pages/AchievementsPage'));
const FlashcardsPage = lazyWithRetry(() => import(/* webpackChunkName: "child" */ './pages/FlashcardsPage'));
const NotebookView = lazyWithRetry(() => import(/* webpackChunkName: "child" */ './pages/NotebookView'));

// Parent Pages
const ParentDashboard = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/ParentDashboard'));
const MyChildrenPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/MyChildrenPage'));
const ChildDetailsPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/ChildDetailsPage'));
const BillingPage = lazyWithRetry(() => import(/* webpackChunkName: "billing" */ './pages/BillingPage'));
const ParentNotebookView = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/ParentNotebookView'));
const SafetyLogsPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/SafetyLogsPage'));
const SettingsPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/SettingsPage'));
const PrivacyControlsPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/PrivacyControlsPage'));
const ProgressReportsPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/ProgressReportsPage'));
const SupportPage = lazyWithRetry(() => import(/* webpackChunkName: "parent" */ './pages/SupportPage'));

// Teacher Pages - Public
const TeacherLandingPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-public" */ './pages/teacher/TeacherLandingPage'));
const TeacherLoginPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-auth" */ './pages/teacher/TeacherLoginPage'));
const TeacherSignupPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-auth" */ './pages/teacher/TeacherSignupPage'));
const TeacherEmailVerificationPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-auth" */ './pages/teacher/TeacherEmailVerificationPage'));
const TeacherVerifyEmailLinkPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-auth" */ './pages/teacher/TeacherVerifyEmailLinkPage'));

// Teacher Pages - Dashboard & Content
const TeacherDashboardPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-dashboard" */ './pages/teacher/TeacherDashboardPage'));
const ContentListPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/ContentListPage'));
const CreateContentPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/CreateContentPage'));
const ContentEditorPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/ContentEditorPage'));
const TeacherContentCreatePage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/TeacherContentCreatePage'));
const TemplatesPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/TemplatesPage'));
const DiscoverPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-sharing" */ './pages/teacher/DiscoverPage'));
const SharedContentViewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-sharing" */ './pages/teacher/SharedContentViewPage'));
const MySharedPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-sharing" */ './pages/teacher/MySharedPage'));

// Teacher Pages - Tools
const GenerateQuizPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/GenerateQuizPage'));
const GenerateFlashcardsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/GenerateFlashcardsPage'));
const FlashcardViewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/FlashcardViewPage'));
const QuizViewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/QuizViewPage'));
const AudioUpdatesPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/AudioUpdatesPage'));
const SubPlansPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/SubPlansPage'));
const SubPlanDetailPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/SubPlanDetailPage'));
const IEPGoalsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/IEPGoalsPage'));
const IEPGoalDetailPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/IEPGoalDetailPage'));
const BrainstormPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/BrainstormPageRedesign'));
const BrainstormHistoryPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/BrainstormHistoryPage'));
const GamesPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/GamesPage'));
const WeeklyPrepPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/WeeklyPrepPage'));
const WeeklyPrepReviewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/WeeklyPrepReviewPage'));

// Teacher Pages - AI Agent
const AgentSetupPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/AgentSetupPage'));
const AgentChatPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/AgentChatPage'));
const CommunicationsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/CommunicationsPage'));
const StandardsCoveragePage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/StandardsCoveragePage'));
const ReviewSummariesPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-agent" */ './pages/teacher/ReviewSummariesPage'));

// Teacher Pages - Grading (commented out pending UX review)
const RubricsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-grading" */ './pages/teacher/RubricsPage'));
const RubricBuilderPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-grading" */ './pages/teacher/RubricBuilderPage'));
const GradingPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-grading" */ './pages/teacher/GradingPage'));
const SubmissionReviewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-grading" */ './pages/teacher/SubmissionReviewPage'));
const GradingJobPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-grading" */ './pages/teacher/GradingJobPage'));

// Teacher Pages - Settings & Billing
const TeacherUsagePage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-settings" */ './pages/teacher/TeacherUsagePage'));
const TeacherBillingPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-billing" */ './pages/teacher/TeacherBillingPage'));
const TeacherSettingsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-settings" */ './pages/teacher/TeacherSettingsPage'));
const TeacherHelpPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-settings" */ './pages/teacher/TeacherHelpPage'));
// Note: legacy "coming soon" grading landing page retained but not routed.
// const TeacherGradingPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/TeacherGradingPage'));
const GoogleDriveCallbackPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-tools" */ './pages/teacher/GoogleDriveCallbackPage'));
const GoogleAuthCallbackPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-auth" */ './pages/teacher/GoogleAuthCallbackPage'));
const SamplePreviewPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-content" */ './pages/teacher/SamplePreviewPage'));
const DownloadsPage = lazyWithRetry(() => import(/* webpackChunkName: "teacher-settings" */ './pages/teacher/DownloadsPage'));
const DownloadNotificationDemo = lazyWithRetry(() => import(/* webpackChunkName: "teacher-demo" */ './components/teacher/downloads/DownloadNotificationDemo'));

// Admin Pages
const AdminLoginPage = lazyWithRetry(() => import(/* webpackChunkName: "admin" */ './pages/admin/AdminLoginPage'));
const AnalyticsDashboard = lazyWithRetry(() => import(/* webpackChunkName: "admin" */ './pages/admin/AnalyticsDashboard'));
const ReportsPage = lazyWithRetry(() => import(/* webpackChunkName: "admin" */ './pages/admin/ReportsPage'));

// ============================================
// HELPER COMPONENTS
// ============================================

// Wrapper to show rotate prompt only when authenticated
function AuthenticatedRotatePrompt() {
    try {
        const { user } = useAuth();
        // Only show when user is logged in
        if (!user) return null;
        return <RotateDevicePrompt />;
    } catch {
        // AuthContext not available
        return null;
    }
}

// Language wrapper - syncs URL lang param with i18n and document direction
// Waits for translations to load before rendering children
function LanguageWrapper({ children }) {
    const { lang } = useParams();
    const { i18n } = useTranslation();
    const [isLanguageReady, setIsLanguageReady] = useState(false);
    const [currentLang, setCurrentLang] = useState(null);
    const allNamespaces = ['common', 'parent', 'child', 'auth', 'landing', 'teacher'];

    useEffect(() => {
        const supportedLangs = ['en', 'ar'];
        const effectiveLang = lang && supportedLangs.includes(lang) ? lang : 'en';

        // Update document direction and lang immediately
        document.documentElement.dir = effectiveLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = effectiveLang;

        // Store preference
        localStorage.setItem('i18nextLng', effectiveLang);

        // Always ensure language is set and all namespaces are loaded
        const loadTranslations = async () => {
            setIsLanguageReady(false);
            try {
                // First, load all namespaces for the target language
                await i18n.loadLanguages(effectiveLang);
                await i18n.loadNamespaces(allNamespaces);

                // Then change the language (this will use the loaded resources)
                await i18n.changeLanguage(effectiveLang);

                // Update current language state to force re-render with key
                setCurrentLang(effectiveLang);
                setIsLanguageReady(true);
            } catch (err) {
                console.error('Error loading translations:', err);
                setCurrentLang(effectiveLang);
                setIsLanguageReady(true); // Continue even on error
            }
        };

        loadTranslations();
    }, [lang, i18n]);

    // Wait for language to be fully loaded
    if (!isLanguageReady || !currentLang) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-violet-600"></div>
                </div>
            </div>
        );
    }

    // Use key to force re-mount children when language changes
    return <div key={currentLang}>{children}</div>;
}

// Redirect root to language-prefixed route
// For native apps (Capacitor), skip the landing page and go to login
function LanguageRedirect() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();

    useEffect(() => {
        // Get stored language or default to English
        const storedLang = localStorage.getItem('i18nextLng');
        let targetLang = storedLang || i18n.language || 'en';

        // Ensure it's a supported language
        if (!['en', 'ar'].includes(targetLang)) {
            targetLang = 'en';
        }

        // Check if native app (delay slightly to ensure Capacitor is ready)
        const checkAndNavigate = () => {
            const native = isNativeApp();
            if (native) {
                // Native app users see splash screen first, then login
                navigate(`/${targetLang}/splash${location.search}${location.hash}`, { replace: true });
            } else {
                // Web users get redirected to teacher portal
                navigate(`/${targetLang}/teacher${location.search}${location.hash}`, { replace: true });
            }
        };

        // Small delay to ensure Capacitor bridge is ready
        const timer = setTimeout(checkAndNavigate, 50);
        return () => clearTimeout(timer);
    }, [navigate, location, i18n]);

    return <PageLoader />;
}

// Root "/" handler: serve teacher landing directly for web (no redirect for SEO),
// but redirect native app users to the splash screen.
function NativeOrTeacherLanding() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();
    const [isNative, setIsNative] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsNative(isNativeApp());
        }, 50);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (isNative === true) {
            const storedLang = localStorage.getItem('i18nextLng');
            let targetLang = storedLang || i18n.language || 'en';
            if (!['en', 'ar'].includes(targetLang)) targetLang = 'en';
            navigate(`/${targetLang}/splash${location.search}${location.hash}`, { replace: true });
        }
    }, [isNative, navigate, location, i18n]);

    if (isNative === null || isNative === true) {
        return <PageLoader />;
    }

    // Web users: render teacher landing page directly at "/" (no redirect for SEO)
    return (
        <TeacherAuthProvider>
            <Suspense fallback={<PageLoader />}>
                <TeacherLandingPage />
            </Suspense>
        </TeacherAuthProvider>
    );
}

// Redirect /teacher/* to /:lang/teacher/*
function TeacherLanguageRedirect() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();

    useEffect(() => {
        // Get stored language or default to English
        const storedLang = localStorage.getItem('i18nextLng');
        let targetLang = storedLang || i18n.language || 'en';

        // Ensure it's a supported language
        if (!['en', 'ar'].includes(targetLang)) {
            targetLang = 'en';
        }

        // Get the path after /teacher
        const teacherPath = location.pathname.replace(/^\/teacher\/?/, '');

        // Redirect to language-prefixed teacher path
        const newPath = `/${targetLang}/teacher${teacherPath ? '/' + teacherPath : ''}`;
        navigate(`${newPath}${location.search}${location.hash}`, { replace: true });
    }, [navigate, location, i18n]);

    return null;
}

// Redirect legacy teacher onboarding path to agent setup onboarding
function TeacherOnboardingRedirect() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();

    useEffect(() => {
        const storedLang = localStorage.getItem('i18nextLng');
        let targetLang = storedLang || i18n.language || 'en';

        if (!['en', 'ar'].includes(targetLang)) {
            targetLang = 'en';
        }

        navigate(`/${targetLang}${TEACHER_DEFAULT_ONBOARDING_PATH}${location.search}${location.hash}`, { replace: true });
    }, [navigate, location, i18n]);

    return null;
}

function TeacherAgentChatRedirect() {
    const { lang } = useParams();
    return <Navigate to={`/${lang || 'en'}/teacher/agent/chat`} replace />;
}

function TeacherWeeklyPrepRedirect() {
    const { lang, id } = useParams();
    const base = `/${lang || 'en'}/teacher/weekly-prep`;
    return <Navigate to={id ? `${base}/${id}` : base} replace />;
}

// Redirect legacy routes (without language prefix) to /:lang/path
// Only used for authenticated routes (login, onboarding, learn, parent, dashboard)
function LegacyRouteRedirect() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();

    useEffect(() => {
        // Get stored language or default to English
        const storedLang = localStorage.getItem('i18nextLng');
        let targetLang = storedLang || i18n.language || 'en';

        // Ensure it's a supported language
        if (!['en', 'ar'].includes(targetLang)) {
            targetLang = 'en';
        }

        // Redirect to language-prefixed path
        const newPath = `/${targetLang}${location.pathname}`;
        navigate(`${newPath}${location.search}${location.hash}`, { replace: true });
    }, [navigate, location, i18n]);

    return null;
}

// Static English layout - serves content at non-prefixed URLs (e.g., /about, /faq)
// without redirecting. This allows Google to crawl and index these canonical URLs directly.
// Each page component sets its own <link rel="canonical"> via React Helmet.
function StaticEnglishLayout() {
    const { i18n } = useTranslation();
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        document.documentElement.dir = 'ltr';
        document.documentElement.lang = 'en';

        const load = async () => {
            try {
                await i18n.loadLanguages('en');
                await i18n.loadNamespaces(['common', 'landing', 'auth', 'parent', 'child', 'teacher']);
                await i18n.changeLanguage('en');
            } catch (err) {
                console.error('Error loading translations:', err);
            }
            setIsReady(true);
        };
        load();
    }, [i18n]);

    if (!isReady) return <PageLoader />;

    return (
        <Suspense fallback={<PageLoader />}>
            <ScrollRestoration getKey={(location) => location.pathname} />
            <Outlet />
        </Suspense>
    );
}

// ============================================
// LAYOUT COMPONENTS
// ============================================

function RootLayout() {
    return (
        <AuthProvider>
            <RevenueCatProvider>
                <LessonProvider>
                    <GamificationProvider>
                        <NotebookProvider>
                            <SelectionProvider>
                                <FlashcardProvider>
                                    <ChatProvider>
                                        <VoiceProvider>
                                            <EncouragementProvider>
                                                <ScrollRestoration getKey={(location) => location.pathname} />
                                                <ModeProvider>
                                                    <Suspense fallback={<PageLoader />}>
                                                        <Outlet />
                                                    </Suspense>
                                                </ModeProvider>
                                                <RewardPopup />
                                                <NotebookModal />
                                                <EncouragementOverlay />
                                                <AuthenticatedRotatePrompt />
                                            </EncouragementProvider>
                                        </VoiceProvider>
                                    </ChatProvider>
                                </FlashcardProvider>
                            </SelectionProvider>
                        </NotebookProvider>
                    </GamificationProvider>
                </LessonProvider>
            </RevenueCatProvider>
        </AuthProvider>
    );
}

// Teacher root layout - separate auth context from parent/child
function TeacherRootLayout() {
    return (
        <TeacherAuthProvider>
            <ScrollRestoration getKey={(location) => location.pathname} />
            <Suspense fallback={<PageLoader />}>
                <Outlet />
            </Suspense>
        </TeacherAuthProvider>
    );
}

// Admin root layout - separate auth context for admin analytics
function AdminRootLayout() {
    return (
        <AdminAuthProvider>
            <ScrollRestoration getKey={(location) => location.pathname} />
            <Suspense fallback={<PageLoader />}>
                <Outlet />
            </Suspense>
        </AdminAuthProvider>
    );
}

// Placeholder component for pages not yet implemented
function PlaceholderPage({ title }) {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            textAlign: 'center',
            padding: '40px'
        }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '16px', color: '#333' }}>
                {title}
            </h1>
            <p style={{ color: '#666', fontSize: '1rem' }}>
                This page is coming soon.
            </p>
        </div>
    );
}

// Wrapper for HomePage that redirects native app users to login
// Native app users should never see the marketing landing page
function NativeAwareHomePage() {
    const { lang } = useParams();
    const [isNative, setIsNative] = useState(null);

    useEffect(() => {
        // Check platform after mount to avoid SSR issues
        const native = isNativeApp();
        setIsNative(native);
    }, []);

    // Still determining platform
    if (isNative === null) {
        return <PageLoader />;
    }

    // Native app users get redirected to splash screen
    if (isNative) {
        return <Navigate to={`/${lang || 'en'}/splash`} replace />;
    }

    // Web users see the normal landing page
    return (
        <Suspense fallback={<PageLoader />}>
            <HomePage />
        </Suspense>
    );
}

// ============================================
// ROUTE DEFINITIONS
// ============================================

// Define teacher routes (used under /:lang/teacher)
const teacherRoutes = [
    // Public landing page at /teacher (handles auth redirect internally)
    { index: true, element: <TeacherLandingPage /> },

    // Public teacher routes
    { path: 'login', element: <TeacherLoginPage /> },
    { path: 'signup', element: <TeacherSignupPage /> },
    { path: 'verify-email', element: <TeacherEmailVerificationPage /> },
    { path: 'verify-email-link', element: <TeacherVerifyEmailLinkPage /> },

    // Default post-auth route
    {
        path: 'dashboard',
        element: (
            <ProtectedTeacherRoute>
                <TeacherDashboardPage />
            </ProtectedTeacherRoute>
        ),
    },
    // Legacy alias: /:lang/teacher/onboarding -> default onboarding destination
    {
        path: 'onboarding',
        element: <Navigate to={TEACHER_AGENT_ENABLED ? '../agent/setup' : '../dashboard'} replace />,
    },

    // Sample content preview
    {
        path: 'samples/:sampleId',
        element: (
            <ProtectedTeacherRoute>
                <SamplePreviewPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Content management routes
    {
        path: 'content',
        element: (
            <ProtectedTeacherRoute>
                <ContentListPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'content/create',
        element: (
            <ProtectedTeacherRoute>
                <CreateContentPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'content/:id',
        element: (
            <ProtectedTeacherRoute>
                <ContentEditorPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Content sharing hub
    {
        path: 'discover',
        element: (
            <ProtectedTeacherRoute>
                <DiscoverPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'discover/:id',
        element: (
            <ProtectedTeacherRoute>
                <SharedContentViewPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'my-shared',
        element: (
            <ProtectedTeacherRoute>
                <MySharedPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Templates
    {
        path: 'templates',
        element: (
            <ProtectedTeacherRoute>
                <TemplatesPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Quiz Generation
    {
        path: 'quiz',
        element: (
            <ProtectedTeacherRoute>
                <GenerateQuizPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Flashcard Generation
    {
        path: 'flashcards',
        element: (
            <ProtectedTeacherRoute>
                <GenerateFlashcardsPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Flashcard Deck View (standalone view for flashcard decks)
    {
        path: 'flashcards/:id',
        element: (
            <ProtectedTeacherRoute>
                <FlashcardViewPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Quiz View (standalone view for quizzes)
    {
        path: 'quiz/:id',
        element: (
            <ProtectedTeacherRoute>
                <QuizViewPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Teacher Tools - Audio Updates (parent podcast summaries)
    {
        path: 'audio-updates',
        element: (
            <ProtectedTeacherRoute>
                <AudioUpdatesPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Teacher Tools - Substitute Plans
    {
        path: 'sub-plans',
        element: (
            <ProtectedTeacherRoute>
                <SubPlansPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'sub-plans/:id',
        element: (
            <ProtectedTeacherRoute>
                <SubPlanDetailPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Teacher Tools - IEP Goals
    {
        path: 'iep-goals',
        element: (
            <ProtectedTeacherRoute>
                <IEPGoalsPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'iep-goals/:id',
        element: (
            <ProtectedTeacherRoute>
                <IEPGoalDetailPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Teacher Tools - Brainstorm
    {
        path: 'brainstorm',
        element: (
            <ProtectedTeacherRoute>
                <BrainstormPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'brainstorm/history',
        element: (
            <ProtectedTeacherRoute>
                <BrainstormHistoryPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'brainstorm/:sessionId',
        element: (
            <ProtectedTeacherRoute>
                <BrainstormPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Games
    {
        path: 'games',
        element: (
            <ProtectedTeacherRoute>
                <GamesPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Weekly Prep
    {
        path: 'weekly-prep',
        element: (
            <ProtectedTeacherRoute>
                <WeeklyPrepPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'weekly-prep/:id',
        element: (
            <ProtectedTeacherRoute>
                <WeeklyPrepReviewPage />
            </ProtectedTeacherRoute>
        ),
    },

    ...(TEACHER_AGENT_ENABLED
        ? [
            // AI Agent — bare /agent redirects to /agent/chat
            {
                path: 'agent',
                element: <Navigate to="chat" replace />,
            },
            {
                path: 'agent/setup',
                element: (
                    <ProtectedTeacherRoute>
                        <AgentSetupPage />
                    </ProtectedTeacherRoute>
                ),
            },
            {
                path: 'agent/chat',
                element: (
                    <ProtectedTeacherRoute>
                        <AgentChatPage />
                    </ProtectedTeacherRoute>
                ),
            },
            {
                path: 'agent/chat/:sessionId',
                element: (
                    <ProtectedTeacherRoute>
                        <AgentChatPage />
                    </ProtectedTeacherRoute>
                ),
            },
            {
                path: 'agent/weekly-prep',
                element: (
                    <ProtectedTeacherRoute>
                        <TeacherWeeklyPrepRedirect />
                    </ProtectedTeacherRoute>
                ),
            },
            {
                path: 'agent/weekly-prep/:id',
                element: (
                    <ProtectedTeacherRoute>
                        <TeacherWeeklyPrepRedirect />
                    </ProtectedTeacherRoute>
                ),
            },
            // Standards Coverage Dashboard
            {
                path: 'agent/standards',
                element: (
                    <ProtectedTeacherRoute>
                        <StandardsCoveragePage />
                    </ProtectedTeacherRoute>
                ),
            },
            // Review Summaries
            {
                path: 'agent/reviews',
                element: (
                    <ProtectedTeacherRoute>
                        <ReviewSummariesPage />
                    </ProtectedTeacherRoute>
                ),
            },
        ]
        : [
            // Keep URLs valid while agent is hidden.
            { path: 'agent', element: <Navigate to="../dashboard" replace /> },
            { path: 'agent/*', element: <Navigate to="../dashboard" replace /> },
        ]),

    // Communications
    {
        path: 'communications',
        element: (
            <ProtectedTeacherRoute>
                <CommunicationsPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Usage Stats
    {
        path: 'usage',
        element: (
            <ProtectedTeacherRoute>
                <TeacherUsagePage />
            </ProtectedTeacherRoute>
        ),
    },

    // Billing & Subscription
    {
        path: 'billing',
        element: (
            <ProtectedTeacherRoute>
                <TeacherBillingPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Grading (Phase 5)
    {
        path: 'rubrics',
        element: (
            <ProtectedTeacherRoute>
                <RubricsPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'rubrics/new',
        element: (
            <ProtectedTeacherRoute>
                <RubricBuilderPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'rubrics/:rubricId',
        element: (
            <ProtectedTeacherRoute>
                <RubricBuilderPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'grading',
        element: (
            <ProtectedTeacherRoute>
                <GradingPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'grading/submissions/:submissionId',
        element: (
            <ProtectedTeacherRoute>
                <SubmissionReviewPage />
            </ProtectedTeacherRoute>
        ),
    },
    {
        path: 'grading/jobs/:jobId',
        element: (
            <ProtectedTeacherRoute>
                <GradingJobPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Settings
    {
        path: 'settings',
        element: (
            <ProtectedTeacherRoute>
                <TeacherSettingsPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Help & Support
    {
        path: 'help',
        element: (
            <ProtectedTeacherRoute>
                <TeacherHelpPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Downloads (exported lesson files — legacy, redirects to My Packages)
    {
        path: 'downloads',
        element: (
            <ProtectedTeacherRoute>
                <DownloadsPage />
            </ProtectedTeacherRoute>
        ),
    },

    // Google Drive OAuth callback (public - handles redirect)
    {
        path: 'google-drive/callback',
        element: <GoogleDriveCallbackPage />,
    },

    // Google Auth OAuth callback (fallback for regions where GIS doesn't load)
    {
        path: 'auth/google/callback',
        element: <GoogleAuthCallbackPage />,
    },

    // Demo page for testing download notifications (dev only - no auth required)
    {
        path: 'demo/download-notifications',
        element: <DownloadNotificationDemo />,
    },

    // 404 Page for unmatched teacher routes
    { path: '*', element: <NotFoundPage /> },
];

// Define main app routes (used for both / and /:lang)
const mainRoutes = [
    // Home page - wrapped to redirect native app users to splash
    { index: true, element: <NativeAwareHomePage /> },
    // Explicit /home route for parent portal (used when redirecting from teacher landing)
    { path: 'home', element: <NativeAwareHomePage /> },

    // Native app splash screen (redirects to login after animation)
    { path: 'splash', element: <SplashScreen /> },

    // Public routes
    { path: 'login', element: <LoginPage /> },
    { path: 'onboarding', element: <OnboardingPage /> },

    // Public informational pages
    { path: 'about', element: <AboutPage /> },
    { path: 'how-it-works', element: <HowItWorksPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: 'blog', element: <BlogPage /> },
    { path: 'blog/:slug', element: <BlogPostPage /> },
    { path: 'faq', element: <FAQPage /> },
    { path: 'glossary', element: <GlossaryPage /> },
    { path: 'privacy-policy', element: <PrivacyPolicyPage /> },
    { path: 'terms', element: <TermsOfServicePage /> },
    { path: 'coppa', element: <CoppaCompliancePage /> },

    // Child routes - using ProtectedChildLayout (auth built into layout)
    {
        path: 'learn',
        element: <ProtectedChildLayout />,
        children: [
            { index: true, element: <ChildDashboard /> },
            { path: 'study', element: <Navigate to="../learn" replace /> },
            { path: 'study/:lessonId', element: <StudyPage /> },
            { path: 'study/sample/:sampleId', element: <StudyPage /> },
            { path: 'achievements', element: <AchievementsPage /> },
            { path: 'flashcards', element: <FlashcardsPage /> },
            { path: 'flashcards/:deckId', element: <FlashcardsPage /> },
            { path: 'notebook', element: <NotebookView /> },
        ],
    },

    // Legacy routes - redirect to new structure
    { path: 'study', element: <Navigate to="learn" replace /> },
    { path: 'achievements', element: <Navigate to="learn/achievements" replace /> },
    { path: 'flashcards', element: <Navigate to="learn/flashcards" replace /> },

    // Parent PIN verification route
    {
        path: 'parent/verify-pin',
        element: (
            <ProtectedRoute requireProfile={false}>
                <ParentPinVerification />
            </ProtectedRoute>
        ),
    },

    // Parent routes - wrapped in ParentLayout
    {
        path: 'parent',
        element: (
            <ProtectedRoute requireProfile={false}>
                <ModeRoute mode="parent">
                    <ParentLayout />
                </ModeRoute>
            </ProtectedRoute>
        ),
        children: [
            { index: true, element: <Navigate to="dashboard" replace /> },
            { path: 'dashboard', element: <ParentDashboard /> },
            { path: 'children', element: <MyChildrenPage /> },
            { path: 'children/:childId', element: <ChildDetailsPage /> },
            { path: 'children/:childId/notebook', element: <ParentNotebookView /> },
            { path: 'reports', element: <ProgressReportsPage /> },
            { path: 'safety', element: <SafetyLogsPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'privacy', element: <PrivacyControlsPage /> },
            { path: 'billing', element: <BillingPage /> },
            { path: 'support', element: <SupportPage /> },
        ],
    },

    // Add child route
    {
        path: 'add-child',
        element: (
            <ProtectedRoute requireProfile={false}>
                <OnboardingPage initialStep="create_profile" />
            </ProtectedRoute>
        ),
    },

    // 404 Page for unmatched routes
    { path: '*', element: <NotFoundPage /> },
];

const router = createBrowserRouter([
    // Root "/" — serve teacher landing directly for SEO (no JS redirect).
    // Native app users still get redirected to splash screen.
    {
        path: '/',
        element: <NativeOrTeacherLanding />,
    },
    // Language-prefixed routes (primary routes)
    {
        path: '/:lang',
        element: (
            <LanguageWrapper>
                <RootLayout />
            </LanguageWrapper>
        ),
        children: mainRoutes,
    },
    // Language-prefixed teacher routes (e.g., /en/teacher, /ar/teacher)
    {
        path: '/:lang/teacher',
        element: (
            <LanguageWrapper>
                <TeacherRootLayout />
            </LanguageWrapper>
        ),
        children: teacherRoutes,
    },
    // Teacher landing page at /teacher - serve directly for SEO (canonical URL)
    {
        path: '/teacher',
        element: (
            <TeacherAuthProvider>
                <StaticEnglishLayout />
            </TeacherAuthProvider>
        ),
        children: [
            { index: true, element: <TeacherLandingPage /> },
        ],
    },
    // Specific teacher redirects (anchor sections on teacher landing page)
    // Keep explicit static routes so /teacher/* isn't parsed as /:lang/*
    { path: '/teacher/login', element: <TeacherLanguageRedirect /> },
    { path: '/teacher/signup', element: <TeacherLanguageRedirect /> },
    { path: '/teacher/verify-email', element: <TeacherLanguageRedirect /> },
    { path: '/teacher/verify-email-link', element: <TeacherLanguageRedirect /> },
    { path: '/teacher/onboarding', element: <TeacherOnboardingRedirect /> },
    { path: '/teacher/onboarding/*', element: <TeacherOnboardingRedirect /> },
    { path: '/teacher/pricing', element: <Navigate to="/teacher#pricing" replace /> },
    { path: '/teacher/features', element: <Navigate to="/teacher#features" replace /> },
    // All other /teacher/* routes redirect to /:lang/teacher/* (authenticated paths)
    {
        path: '/teacher/*',
        element: <TeacherLanguageRedirect />,
    },
    // ===== NON-PREFIXED PUBLIC PAGES (SEO canonical URLs) =====
    // These serve content directly at canonical URLs like /about, /blog, /faq
    // so Google can crawl and index them without JS redirects.
    // Each page component sets its own <link rel="canonical"> via React Helmet.
    {
        path: '/',
        element: <StaticEnglishLayout />,
        children: [
            { path: 'about', element: <AboutPage /> },
            { path: 'how-it-works', element: <HowItWorksPage /> },
            { path: 'contact', element: <ContactPage /> },
            { path: 'blog', element: <BlogPage /> },
            { path: 'blog/:slug', element: <BlogPostPage /> },
            { path: 'resources/:slug', element: <PublicResourcePage /> },
            { path: 'faq', element: <FAQPage /> },
            { path: 'glossary', element: <GlossaryPage /> },
            { path: 'privacy-policy', element: <PrivacyPolicyPage /> },
            { path: 'terms', element: <TermsOfServicePage /> },
            { path: 'coppa', element: <CoppaCompliancePage /> },
        ],
    },

    // Legacy redirects for routes that don't have standalone pages
    { path: '/privacy', element: <Navigate to="/privacy-policy" replace /> },

    // Authenticated routes - still redirect to /:lang/ prefixed versions
    { path: '/login', element: <LegacyRouteRedirect /> },
    { path: '/onboarding', element: <LegacyRouteRedirect /> },
    { path: '/learn', element: <LegacyRouteRedirect /> },
    { path: '/learn/*', element: <LegacyRouteRedirect /> },
    { path: '/study/*', element: <LegacyRouteRedirect /> },
    { path: '/parent/*', element: <LegacyRouteRedirect /> },
    { path: '/dashboard', element: <LegacyRouteRedirect /> },
    // Admin routes - separate analytics dashboard for VC presentations
    {
        path: '/admin',
        element: <AdminRootLayout />,
        children: [
            // Public admin routes
            {
                path: 'login',
                element: (
                    <PublicAdminRoute>
                        <AdminLoginPage />
                    </PublicAdminRoute>
                ),
            },

            // Protected admin routes - wrapped in AdminLayout
            // All analytics sub-routes render the same dashboard (single-page dashboard)
            {
                path: 'analytics',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'analytics/users',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'analytics/cohorts',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'analytics/revenue',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'analytics/segments',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'settings',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },
            {
                path: 'settings/admins',
                element: (
                    <ProtectedAdminRoute requireSuperAdmin>
                        <AdminLayout>
                            <AnalyticsDashboard />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },

            // Reports - User Management
            {
                path: 'reports',
                element: (
                    <ProtectedAdminRoute>
                        <AdminLayout>
                            <ReportsPage />
                        </AdminLayout>
                    </ProtectedAdminRoute>
                ),
            },

            // Default redirect to analytics
            { index: true, element: <Navigate to="/admin/analytics" replace /> },

            // 404 Page for unmatched admin routes
            { path: '*', element: <NotFoundPage /> },
        ],
    },
]);

function App() {
    return <RouterProvider router={router} />;
}


export default App;
