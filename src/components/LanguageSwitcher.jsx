import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { Globe } from 'lucide-react';

// Temporarily hidden for US/Canada advertising campaign
const SHOW_LANGUAGE_SWITCHER = false;

/**
 * Language switcher component that toggles between English and Arabic.
 * Updates the URL to reflect the language change (e.g., /en/... ↔ /ar/...).
 */
function LanguageSwitcher({ variant = 'default', className = '' }) {
  // Hide for US/Canada market focus
  if (!SHOW_LANGUAGE_SWITCHER) return null;
  const { i18n, t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang } = useParams();

  const currentLang = lang || i18n.language || 'en';
  const isArabic = currentLang === 'ar';

  const switchLanguage = () => {
    const newLang = isArabic ? 'en' : 'ar';

    // Replace the language prefix in the current path
    let newPath = location.pathname;

    // Check if path starts with a language prefix
    if (newPath.startsWith('/ar/') || newPath.startsWith('/ar')) {
      newPath = newPath.replace(/^\/ar/, `/${newLang}`);
    } else if (newPath.startsWith('/en/') || newPath.startsWith('/en')) {
      newPath = newPath.replace(/^\/en/, `/${newLang}`);
    } else {
      // No language prefix, add one
      newPath = `/${newLang}${newPath}`;
    }

    // Preserve query string and hash
    const queryString = location.search;
    const hash = location.hash;

    // Change language in i18n
    i18n.changeLanguage(newLang);

    // Store preference
    localStorage.setItem('i18nextLng', newLang);

    // Navigate to new path
    navigate(newPath + queryString + hash, { replace: true });
  };

  // Button variants
  if (variant === 'icon') {
    return (
      <button
        onClick={switchLanguage}
        className={`flex items-center justify-center p-2 rounded-lg hover:bg-gray-100 transition-colors ${className}`}
        aria-label={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
        title={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
      >
        <Globe className="w-5 h-5" />
        <span className="ml-1 rtl:mr-1 rtl:ml-0 text-sm font-medium">
          {isArabic ? 'EN' : 'AR'}
        </span>
      </button>
    );
  }

  if (variant === 'text') {
    return (
      <button
        onClick={switchLanguage}
        className={`text-sm font-medium hover:underline transition-colors ${className}`}
        aria-label={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
      >
        {t('language.switchTo')}
      </button>
    );
  }

  // Default variant - full button
  return (
    <button
      onClick={switchLanguage}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors ${className}`}
      aria-label={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
    >
      <Globe className="w-4 h-4" />
      <span className="text-sm font-medium">
        {t('language.switchTo')}
      </span>
    </button>
  );
}

export default LanguageSwitcher;
