import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    ns: ['common', 'landing', 'auth', 'parent', 'child', 'teacher'],
    defaultNS: 'common',

    detection: {
      // Detect language from URL path first (/ar/...), then localStorage
      order: ['path', 'localStorage', 'navigator'],
      lookupFromPathIndex: 0,
      caches: ['localStorage'],
    },

    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },

    interpolation: {
      escapeValue: false, // React already escapes values
    },

    react: {
      useSuspense: true,
    },
  });

// Helper to get current language direction
export const getDirection = (lang) => {
  return lang === 'ar' ? 'rtl' : 'ltr';
};

// Helper to check if language is RTL
export const isRTL = (lang) => {
  return lang === 'ar';
};

export default i18n;
