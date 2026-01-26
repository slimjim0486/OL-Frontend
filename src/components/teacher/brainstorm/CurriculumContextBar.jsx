import React from 'react';
import { BookOpen, GraduationCap, Layers, SlidersHorizontal, Sparkles, ChevronDown } from 'lucide-react';

const CURRICULUM_OPTIONS = [
  { value: '', label: 'Select curriculum' },
  { value: 'BRITISH', label: 'British National Curriculum' },
  { value: 'AMERICAN', label: 'American Common Core' },
  { value: 'IB', label: 'IB PYP' },
  { value: 'INDIAN_CBSE', label: 'CBSE' },
  { value: 'INDIAN_ICSE', label: 'ICSE' },
  { value: 'ARABIC', label: 'Arabic Curriculum' },
];

const SUBJECT_OPTIONS = [
  { value: '', label: 'Subject (optional)' },
  { value: 'MATH', label: 'Math' },
  { value: 'SCIENCE', label: 'Science' },
  { value: 'ENGLISH', label: 'English' },
  { value: 'SOCIAL_STUDIES', label: 'Social Studies' },
  { value: 'HISTORY', label: 'History' },
  { value: 'GEOGRAPHY', label: 'Geography' },
  { value: 'ARABIC', label: 'Arabic' },
  { value: 'ISLAMIC_STUDIES', label: 'Islamic Studies' },
  { value: 'ART', label: 'Art' },
  { value: 'MUSIC', label: 'Music' },
  { value: 'OTHER', label: 'Other' },
];

const GRADE_SUGGESTIONS = [
  'K',
  '1st Grade',
  '2nd Grade',
  '3rd Grade',
  '4th Grade',
  '5th Grade',
  '6th Grade',
  '7th Grade',
  '8th Grade',
  '9th Grade',
  '10th Grade',
  '11th Grade',
  '12th Grade',
  'Year 1',
  'Year 2',
  'Year 3',
  'Year 4',
  'Year 5',
  'Year 6',
];

const CurriculumContextBar = ({
  curriculumType,
  gradeLevel,
  subject,
  onCurriculumChange,
  onGradeChange,
  onSubjectChange,
  onSaveDefaults,
  savingDefaults,
  onToggleStandards,
  disabled,
}) => {
  return (
    <div className="bg-white/90 backdrop-blur-sm border border-teacher-ink/10 rounded-2xl p-4 sm:p-5 shadow-teacher">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          <label className="flex-1">
            <span className="text-xs uppercase tracking-wide text-teacher-inkLight block mb-1">
              Curriculum
            </span>
            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
              <select
                value={curriculumType || ''}
                onChange={(event) => onCurriculumChange(event.target.value || null)}
                disabled={disabled}
                className="w-full appearance-none pl-9 pr-9 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              >
                {CURRICULUM_OPTIONS.map((option) => (
                  <option key={option.value || 'none'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
            </div>
          </label>

          <label className="flex-1">
            <span className="text-xs uppercase tracking-wide text-teacher-inkLight block mb-1">
              Grade Level
            </span>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
              <input
                list="brainstorm-grade-suggestions"
                value={gradeLevel || ''}
                onChange={(event) => onGradeChange(event.target.value)}
                disabled={disabled}
                placeholder="e.g., 3rd Grade, Year 5"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              />
              <datalist id="brainstorm-grade-suggestions">
                {GRADE_SUGGESTIONS.map((grade) => (
                  <option key={grade} value={grade} />
                ))}
              </datalist>
            </div>
          </label>

          <label className="flex-1">
            <span className="text-xs uppercase tracking-wide text-teacher-inkLight block mb-1">
              Subject
            </span>
            <div className="relative">
              <Layers className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
              <select
                value={subject || ''}
                onChange={(event) => onSubjectChange(event.target.value || null)}
                disabled={disabled}
                className="w-full appearance-none pl-9 pr-9 py-2.5 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
              >
                {SUBJECT_OPTIONS.map((option) => (
                  <option key={option.value || 'none'} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
            </div>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <button
            type="button"
            onClick={onToggleStandards}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-teacher-ink/10 text-sm font-medium text-teacher-ink hover:bg-teacher-paper transition-colors"
          >
            <Sparkles className="w-4 h-4 text-teacher-gold" />
            Standards
          </button>

          <button
            type="button"
            onClick={onSaveDefaults}
            disabled={savingDefaults}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teacher-ink text-white text-sm font-medium shadow-teacher hover:shadow-teacher-lg transition-all disabled:opacity-60"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {savingDefaults ? 'Saving...' : 'Save Defaults'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CurriculumContextBar;
