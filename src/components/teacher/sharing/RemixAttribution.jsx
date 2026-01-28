import { useEffect, useMemo, useState } from 'react';
import { GitBranch } from 'lucide-react';
import { teacherAPI } from '../../../services/api/teacherAPI';
import TeacherAttribution from './TeacherAttribution';

function getTeacherName(teacher) {
  const first = teacher?.firstName || '';
  const last = teacher?.lastName || '';
  const fullName = `${first} ${last}`.trim();
  return fullName || null;
}

export default function RemixAttribution({ remixedFrom, remixedFromId }) {
  const [source, setSource] = useState(remixedFrom || null);
  const [loading, setLoading] = useState(false);

  const effectiveId = remixedFrom?.id || remixedFromId || null;

  useEffect(() => {
    let cancelled = false;
    async function loadSource() {
      if (!effectiveId || source?.id === effectiveId) return;
      try {
        setLoading(true);
        const response = await teacherAPI.getSharedContent(effectiveId);
        if (!cancelled && response) {
          setSource(response);
        }
      } catch {
        if (!cancelled) {
          setSource(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadSource();
    return () => {
      cancelled = true;
    };
  }, [effectiveId, source?.id]);

  const teacherName = useMemo(() => getTeacherName(source?.teacher), [source?.teacher]);

  if (!effectiveId && !source) return null;

  return (
    <div className="teacher-card p-4 border border-teacher-chalk/10 bg-teacher-chalk/5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teacher-chalk to-teacher-sage text-white flex items-center justify-center flex-shrink-0">
          <GitBranch className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-teacher-ink">
            Remix Attribution
          </p>
          {loading && !source ? (
            <p className="text-xs text-teacher-inkLight mt-1">Loading original content…</p>
          ) : source ? (
            <>
              <p className="text-xs text-teacher-inkLight mt-1">
                {teacherName
                  ? `Based on “${source.title}” by ${teacherName}.`
                  : `Based on “${source.title}”.`}
              </p>
              <div className="mt-2">
                <TeacherAttribution teacher={source.teacher} compact />
              </div>
            </>
          ) : (
            <p className="text-xs text-teacher-inkLight mt-1">
              This content was remixed from shared content that is no longer public.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
