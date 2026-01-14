import { createBrowserRouter, RouterProvider, Navigate, Outlet, ScrollRestoration, useParams, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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

// Pages
import HomePage from './pages/HomePage';
import ChildDashboard from './pages/ChildDashboard';
import StudyPage from './pages/StudyPage';
import AchievementsPage from './pages/AchievementsPage';
import FlashcardsPage from './pages/FlashcardsPage';
import NotebookView from './pages/NotebookView';
import OnboardingPage from './pages/OnboardingPage';
import ParentDashboard from './pages/ParentDashboard';
import MyChildrenPage from './pages/MyChildrenPage';
import ChildDetailsPage from './pages/ChildDetailsPage';
import BillingPage from './pages/BillingPage';
import LoginPage from './pages/LoginPage';
import ParentNotebookView from './pages/ParentNotebookView';
import SafetyLogsPage from './pages/SafetyLogsPage';
import SettingsPage from './pages/SettingsPage';
import PrivacyControlsPage from './pages/PrivacyControlsPage';
import ProgressReportsPage from './pages/ProgressReportsPage';
import SupportPage from './pages/SupportPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import FAQPage from './pages/FAQPage';
import { PrivacyPolicyPage, TermsOfServicePage, CoppaCompliancePage } from './pages/legal';

// Teacher Pages
import {
  TeacherLandingPage,
  TeacherLoginPage,
  TeacherSignupPage,
  TeacherEmailVerificationPage,
  TeacherVerifyEmailLinkPage,
  TeacherDashboardPage,
  ContentListPage,
  CreateContentPage,
  ContentEditorPage,
  TeacherUsagePage,
  TeacherBillingPage,
  TeacherGradingPage,
  GenerateQuizPage,
  GenerateFlashcardsPage,
  TeacherSettingsPage,
  TeacherHelpPage,
  AudioUpdatesPage,
  SubPlansPage,
  SubPlanDetailPage,
  IEPGoalsPage,
  IEPGoalDetailPage,
  GoogleDriveCallbackPage,
  SamplePreviewPage,
} from './pages/teacher';

// Admin Pages
import { AdminLoginPage, AnalyticsDashboard } from './pages/admin';

// Components
import { RewardPopup } from './components/Gamification';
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
function LanguageWrapper({ children }) {
    const { lang } = useParams();
    const { i18n } = useTranslation();

    useEffect(() => {
        const supportedLangs = ['en', 'ar'];
        const effectiveLang = lang && supportedLangs.includes(lang) ? lang : 'en';

        // Update i18n if needed
        if (i18n.language !== effectiveLang) {
            i18n.changeLanguage(effectiveLang);
        }

        // Update document direction and lang
        document.documentElement.dir = effectiveLang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = effectiveLang;

        // Store preference
        localStorage.setItem('i18nextLng', effectiveLang);
    }, [lang, i18n]);

    return children;
}

// Redirect root to language-prefixed route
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

        // Redirect to language-prefixed path
        navigate(`/${targetLang}${location.search}${location.hash}`, { replace: true });
    }, [navigate, location, i18n]);

    return null;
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

// Redirect legacy routes (without language prefix) to /:lang/path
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

function RootLayout() {
    return (
        <AuthProvider>
            <LessonProvider>
                <GamificationProvider>
                    <NotebookProvider>
                        <SelectionProvider>
                            <FlashcardProvider>
                                <ChatProvider>
                                    <ScrollRestoration getKey={(location) => location.pathname} />
                                    <ModeProvider>
                                        <Outlet />
                                    </ModeProvider>
                                    <RewardPopup />
                                    <NotebookModal />
                                    <AuthenticatedRotatePrompt />
                                </ChatProvider>
                            </FlashcardProvider>
                        </SelectionProvider>
                    </NotebookProvider>
                </GamificationProvider>
            </LessonProvider>
        </AuthProvider>
    );
}

// Teacher root layout - separate auth context from parent/child
function TeacherRootLayout() {
    return (
        <TeacherAuthProvider>
            <ScrollRestoration getKey={(location) => location.pathname} />
            <Outlet />
        </TeacherAuthProvider>
    );
}

// Admin root layout - separate auth context for admin analytics
function AdminRootLayout() {
    return (
        <AdminAuthProvider>
            <ScrollRestoration getKey={(location) => location.pathname} />
            <Outlet />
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

// Define teacher routes (used under /:lang/teacher)
const teacherRoutes = [
    // Public landing page at /teacher (handles auth redirect internally)
    { index: true, element: <TeacherLandingPage /> },

    // Public teacher routes
    { path: 'login', element: <TeacherLoginPage /> },
    { path: 'signup', element: <TeacherSignupPage /> },
    { path: 'verify-email', element: <TeacherEmailVerificationPage /> },
    { path: 'verify-email-link', element: <TeacherVerifyEmailLinkPage /> },

    // Protected teacher routes
    {
        path: 'dashboard',
        element: (
            <ProtectedTeacherRoute>
                <TeacherDashboardPage />
            </ProtectedTeacherRoute>
        ),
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

    // Grading Center - redirects to dashboard until feature is complete
    {
        path: 'grading',
        element: <Navigate to="dashboard" replace />,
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

    // Google Drive OAuth callback (public - handles redirect)
    {
        path: 'google-drive/callback',
        element: <GoogleDriveCallbackPage />,
    },

    // 404 Page for unmatched teacher routes
    { path: '*', element: <NotFoundPage /> },
];

// Define main app routes (used for both / and /:lang)
const mainRoutes = [
    // Home page
    { index: true, element: <HomePage /> },

    // Public routes
    { path: 'login', element: <LoginPage /> },
    { path: 'onboarding', element: <OnboardingPage /> },

    // Public informational pages
    { path: 'about', element: <AboutPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: 'blog', element: <BlogPage /> },
    { path: 'blog/:slug', element: <BlogPostPage /> },
    { path: 'faq', element: <FAQPage /> },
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
    // Root redirect - sends to /:lang based on preference
    {
        path: '/',
        element: <LanguageRedirect />,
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
    // Legacy teacher routes at /teacher - redirect to language-prefixed version
    {
        path: '/teacher',
        element: <TeacherLanguageRedirect />,
    },
    {
        path: '/teacher/*',
        element: <TeacherLanguageRedirect />,
    },
    // Legacy routes without language prefix - redirect to /:lang/path
    { path: '/blog', element: <LegacyRouteRedirect /> },
    { path: '/blog/*', element: <LegacyRouteRedirect /> },
    { path: '/login', element: <LegacyRouteRedirect /> },
    { path: '/onboarding', element: <LegacyRouteRedirect /> },
    { path: '/about', element: <LegacyRouteRedirect /> },
    { path: '/contact', element: <LegacyRouteRedirect /> },
    { path: '/privacy-policy', element: <LegacyRouteRedirect /> },
    { path: '/terms', element: <LegacyRouteRedirect /> },
    { path: '/coppa', element: <LegacyRouteRedirect /> },
    { path: '/faq', element: <LegacyRouteRedirect /> },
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
