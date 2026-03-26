const TRUE_VALUES = new Set(['1', 'true', 'yes', 'on']);
const FALSE_VALUES = new Set(['0', 'false', 'no', 'off']);

const parseBooleanFlag = (rawValue, defaultValue = false) => {
  if (rawValue == null || rawValue === '') return defaultValue;
  const normalized = String(rawValue).trim().toLowerCase();
  if (TRUE_VALUES.has(normalized)) return true;
  if (FALSE_VALUES.has(normalized)) return false;
  return defaultValue;
};

// Agent features are available but not the default entry point.
// Teachers land on the tool-first dashboard; Ollie chat is opt-in.
export const TEACHER_AGENT_ENABLED = parseBooleanFlag(
  import.meta.env.VITE_TEACHER_AGENT_ENABLED,
  true
);

// Always land on the tool-first dashboard
export const TEACHER_DEFAULT_AUTH_PATH = '/teacher/dashboard';
export const TEACHER_DEFAULT_ONBOARDING_PATH = '/teacher/dashboard';
