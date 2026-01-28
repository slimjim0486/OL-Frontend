import { User, MapPin, BookOpen } from 'lucide-react';

export default function TeacherAttribution({ teacher, compact = false }) {
  if (!teacher) return null;

  const subject = teacher.primarySubject?.replaceAll('_', ' ') || null;
  const hasMeta = Boolean(subject || teacher.country);

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-teacher-inkLight">
        <User className="w-3.5 h-3.5" />
        <span className="font-medium text-teacher-ink">Teacher</span>
        {subject && (
          <>
            <span className="text-teacher-inkLight/60">•</span>
            <span>{subject}</span>
          </>
        )}
      </div>
    );
  }

  if (!hasMeta) {
    return (
      <div className="flex items-center gap-2 text-sm text-teacher-ink">
        <User className="w-4 h-4 text-teacher-chalk" />
        <span className="font-semibold">Teacher</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div className="flex items-center gap-2 text-teacher-ink">
        <User className="w-4 h-4 text-teacher-chalk" />
        <span className="font-semibold">Teacher</span>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-teacher-inkLight">
        {subject && (
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            {subject}
          </span>
        )}
        {teacher.country && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {teacher.country}
          </span>
        )}
      </div>
    </div>
  );
}
