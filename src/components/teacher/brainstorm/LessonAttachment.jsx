import React from 'react';
import { BookOpen, Paperclip, X } from 'lucide-react';

const LessonAttachment = ({
  lessons,
  selectedLessonId,
  onSelectLesson,
  onClear,
  loading,
  disabled,
}) => {
  const selectedLesson = lessons.find((lesson) => lesson.id === selectedLessonId);

  return (
    <div className="bg-white/80 border border-dashed border-teacher-ink/15 rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teacher-gold/10 flex items-center justify-center">
            <Paperclip className="w-5 h-5 text-teacher-gold" />
          </div>
          <div>
            <p className="text-sm font-semibold text-teacher-ink">Attach Lesson (optional)</p>
            <p className="text-xs text-teacher-inkLight">
              Give Ollie more context from an existing lesson.
            </p>
          </div>
        </div>
        {selectedLesson && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-xs text-teacher-inkLight hover:text-teacher-ink"
          >
            <X className="w-4 h-4" />
            Clear
          </button>
        )}
      </div>

      <div className="mt-4">
        <div className="relative">
          <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
          <select
            value={selectedLessonId || ''}
            onChange={(event) => onSelectLesson(event.target.value || null)}
            disabled={loading || disabled}
            className="w-full appearance-none pl-9 pr-3 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30 disabled:opacity-60"
          >
            <option value="">Select a lesson</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
        </div>
        {loading && (
          <p className="mt-2 text-xs text-teacher-inkLight">Loading lessons...</p>
        )}
        {selectedLesson && (
          <div className="mt-3 text-xs text-teacher-inkLight">
            <span className="font-medium text-teacher-ink">{selectedLesson.title}</span>
            {selectedLesson.subject ? ` | ${selectedLesson.subject}` : ''}
            {selectedLesson.gradeLevel ? ` | ${selectedLesson.gradeLevel}` : ''}
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonAttachment;
