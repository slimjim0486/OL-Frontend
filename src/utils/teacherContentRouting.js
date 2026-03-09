const CONTENT_TYPE_ALIASES = {
  lesson: 'LESSON',
  LESSON: 'LESSON',
  worksheet: 'WORKSHEET',
  WORKSHEET: 'WORKSHEET',
  quiz: 'QUIZ',
  QUIZ: 'QUIZ',
  flashcards: 'FLASHCARD_DECK',
  FLASHCARDS: 'FLASHCARD_DECK',
  FLASHCARD_DECK: 'FLASHCARD_DECK',
  flashcard_deck: 'FLASHCARD_DECK',
  sub_plan: 'SUB_PLAN',
  SUB_PLAN: 'SUB_PLAN',
  iep: 'IEP_GOALS',
  IEP: 'IEP_GOALS',
  IEP_GOALS: 'IEP_GOALS',
};

export function normalizeTeacherContentType(contentType) {
  if (!contentType) return null;
  return CONTENT_TYPE_ALIASES[contentType] || contentType;
}

export function getTeacherContentDetailPath(buildPath, { id, contentType }) {
  const normalizedType = normalizeTeacherContentType(contentType);

  if (!id) {
    return buildPath('/teacher/content');
  }

  switch (normalizedType) {
    case 'QUIZ':
      return buildPath(`/teacher/quiz/${id}`);
    case 'FLASHCARD_DECK':
      return buildPath(`/teacher/flashcards/${id}`);
    case 'SUB_PLAN':
      return buildPath(`/teacher/sub-plans/${id}`);
    case 'IEP_GOALS':
      return buildPath(`/teacher/iep-goals/${id}`);
    default:
      return buildPath(`/teacher/content/${id}`);
  }
}
