const TRUE_VALUES = new Set(['1', 'true', 'yes', 'on']);
const FALSE_VALUES = new Set(['0', 'false', 'no', 'off']);

const parseBooleanFlag = (rawValue, defaultValue = false) => {
  if (rawValue == null || rawValue === '') return defaultValue;
  const normalized = String(rawValue).trim().toLowerCase();
  if (TRUE_VALUES.has(normalized)) return true;
  if (FALSE_VALUES.has(normalized)) return false;
  return defaultValue;
};

// Keep disabled by default until we intentionally re-enable via env.
export const TEACHER_AGENT_ENABLED = parseBooleanFlag(
  import.meta.env.VITE_TEACHER_AGENT_ENABLED,
  false
);

export const TEACHER_DEFAULT_AUTH_PATH = TEACHER_AGENT_ENABLED
  ? '/teacher/agent/chat'
  : '/teacher/dashboard';

export const TEACHER_DEFAULT_ONBOARDING_PATH = TEACHER_AGENT_ENABLED
  ? '/teacher/agent/setup'
  : '/teacher/dashboard';
