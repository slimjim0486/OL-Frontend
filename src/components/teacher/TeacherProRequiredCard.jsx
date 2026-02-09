import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, ExternalLink } from 'lucide-react';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { teacherAPI } from '../../services/api/teacherAPI';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

export default function TeacherProRequiredCard({
  title = 'Teacher Pro required',
  description = 'Upgrade to Teacher Pro to unlock this feature.',
}) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isTeacherPlanActive = useMemo(() => {
    return teacher?.subscriptionTier === 'BASIC' && teacher?.subscriptionStatus === 'ACTIVE';
  }, [teacher?.subscriptionStatus, teacher?.subscriptionTier]);

  const handleManageBilling = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await teacherAPI.createPortalSession(window.location.href);
      const url = response?.data?.url || response?.url;
      if (url) window.location.href = url;
    } catch (err) {
      setError(err?.message || 'Failed to open billing portal.');
      setLoading(false);
    }
  };

  const handleStartPro = async () => {
    setLoading(true);
    setError(null);
    try {
      const redirectUrl = window.location.href;
      const response = await teacherAPI.createTeacherProCheckout('monthly', redirectUrl, redirectUrl);
      const url = response?.data?.url || response?.url;
      if (url) window.location.href = url;
    } catch (err) {
      setError(err?.message || 'Failed to start checkout.');
      setLoading(false);
    }
  };

  return (
    <div className="teacher-card p-6 border border-teacher-gold/30 bg-gradient-to-br from-teacher-gold/10 to-white">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-teacher-gold/20 flex items-center justify-center flex-shrink-0">
          <Crown className="w-5 h-5 text-teacher-gold" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-teacher-ink">{title}</h2>
          <p className="text-sm text-teacher-inkLight mt-1">{description}</p>

          {error && (
            <div className="mt-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={() => navigate(buildPath('/teacher/billing'))}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-teacher-ink/20 text-teacher-ink font-semibold hover:bg-teacher-paper transition disabled:opacity-50"
            >
              <ExternalLink className="w-4 h-4" />
              View Plans
            </button>

            {isTeacherPlanActive ? (
              <button
                onClick={handleManageBilling}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teacher-chalk text-white font-semibold hover:shadow-md transition disabled:opacity-50"
              >
                Manage Billing
              </button>
            ) : (
              <button
                onClick={handleStartPro}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teacher-gold text-teacher-ink font-semibold hover:shadow-md transition disabled:opacity-50"
              >
                Start Teacher Pro
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

