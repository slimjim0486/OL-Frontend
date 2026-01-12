import { useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/**
 * LanguageProvider syncs the URL language parameter with i18n
 * and updates the document direction for RTL support.
 *
 * Usage: Wrap your routes that have a :lang parameter with this component.
 */
function LanguageProvider({ children }) {
  const { lang } = useParams();
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Supported languages
    const supportedLangs = ['en', 'ar'];

    // If lang param exists and is valid, sync with i18n
    if (lang && supportedLangs.includes(lang)) {
      // Update i18n language if different
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }

      // Update document direction
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;

      // Store preference
      localStorage.setItem('i18nextLng', lang);
    } else if (lang && !supportedLangs.includes(lang)) {
      // Invalid language - redirect to default (en)
      const defaultLang = localStorage.getItem('i18nextLng') || 'en';
      const newPath = location.pathname.replace(`/${lang}`, `/${defaultLang}`);
      navigate(newPath + location.search + location.hash, { replace: true });
    }
  }, [lang, i18n, navigate, location]);

  return children;
}

/**
 * LanguageRedirect component for the root path.
 * Redirects / to /en or /ar based on stored preference or browser language.
 */
export function LanguageRedirect() {
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n } = useTranslation();

  useEffect(() => {
    // Check stored preference first
    const storedLang = localStorage.getItem('i18nextLng');

    // Use stored lang, or detect from browser, or default to 'en'
    let targetLang = storedLang || i18n.language || 'en';

    // Ensure it's a supported language
    if (!['en', 'ar'].includes(targetLang)) {
      targetLang = 'en';
    }

    // Build the redirect path
    // If we're at root (/), redirect to /{lang}
    // If we're at any other path without lang, prepend the lang
    let redirectPath = `/${targetLang}`;
    if (location.pathname !== '/') {
      redirectPath = `/${targetLang}${location.pathname}`;
    }

    navigate(redirectPath + location.search + location.hash, { replace: true });
  }, [navigate, location, i18n]);

  // Show nothing while redirecting
  return null;
}

export default LanguageProvider;
