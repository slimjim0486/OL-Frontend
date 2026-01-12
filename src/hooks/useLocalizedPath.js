import { useParams } from 'react-router-dom';
import { useCallback } from 'react';

/**
 * Hook to build language-aware paths.
 * Automatically prepends the current language prefix to paths.
 *
 * Usage:
 *   const { buildPath } = useLocalizedPath();
 *   <Link to={buildPath('/learn/achievements')}>Achievements</Link>
 *   // When on /ar/learn, this produces /ar/learn/achievements
 *   // When on /en/learn, this produces /en/learn/achievements
 */
export function useLocalizedPath() {
  const { lang } = useParams();

  const buildPath = useCallback((path) => {
    // If no language param in URL, return path as-is
    if (!lang) return path;

    // Ensure path starts with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;

    // Prepend language prefix
    return `/${lang}${normalizedPath}`;
  }, [lang]);

  return { buildPath, lang };
}

export default useLocalizedPath;
