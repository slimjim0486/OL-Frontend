import { useState, useEffect } from 'react';
import { agentAPI } from '../services/api/agentAPI';

const STORAGE_KEY = 'orbit_teacher_defaults';

/**
 * Reads saved defaults from localStorage.
 */
function loadStoredDefaults() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persists defaults to localStorage so they survive page refreshes
 * and work even before agent setup.
 */
export function saveTeacherDefaults(values) {
  try {
    const prev = loadStoredDefaults();
    const next = { ...prev };
    if (values.gradeLevel) next.gradeLevel = values.gradeLevel;
    if (values.curriculum) next.curriculum = values.curriculum;
    if (values.subject) next.subject = values.subject;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage not available
  }
}

/**
 * Hook that returns pre-fill defaults for tool forms.
 *
 * Priority: agent profile → localStorage (last used values)
 *
 * Returns { gradeLevel, curriculum, subject, loaded }
 */
export function useTeacherDefaults() {
  const [defaults, setDefaults] = useState(() => {
    const stored = loadStoredDefaults();
    return {
      gradeLevel: stored.gradeLevel || '',
      curriculum: stored.curriculum || '',
      subject: stored.subject || '',
      loaded: false,
    };
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await agentAPI.getAgent();
        const agent = res?.data?.agent || res?.agent;
        if (cancelled) return;

        if (agent) {
          const grade = agent.gradesTaught?.[0] || '';
          const curriculum = agent.curriculumType || '';
          const subject = agent.subjectsTaught?.[0] || '';

          setDefaults((prev) => ({
            gradeLevel: grade || prev.gradeLevel,
            curriculum: curriculum || prev.curriculum,
            subject: subject || prev.subject,
            loaded: true,
          }));

          // Sync agent data to localStorage for faster loads next time
          if (grade || curriculum || subject) {
            saveTeacherDefaults({ gradeLevel: grade, curriculum, subject });
          }
          return;
        }
      } catch {
        // No agent — fall through to stored defaults
      }

      if (!cancelled) {
        setDefaults((prev) => ({ ...prev, loaded: true }));
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return defaults;
}
