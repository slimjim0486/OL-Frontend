import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import OnboardingFlow from '../../components/teacher/agent/OnboardingFlow';
import OnboardingChat from '../../components/teacher/agent/OnboardingChat';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import { agentAPI } from '../../services/api/agentAPI';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

// Old flow statuses that indicate a partially-completed legacy onboarding
const LEGACY_PARTIAL_STATUSES = new Set([
  'IDENTITY_COMPLETE',
  'CLASSROOM_COMPLETE',
  'CURRICULUM_COMPLETE',
]);

const AgentSetupPage = () => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [useLegacyFlow, setUseLegacyFlow] = useState(false);

  useEffect(() => {
    const checkSetup = async () => {
      try {
        const res = await agentAPI.getAgent();
        const agent = res?.agent || null;
        if (agent?.setupStatus === 'FULLY_SETUP') {
          navigate(buildPath('/teacher/agent/chat'), { replace: true });
          return;
        }
        // If teacher started the old 4-step flow, let them finish it
        if (agent && LEGACY_PARTIAL_STATUSES.has(agent.setupStatus)) {
          setUseLegacyFlow(true);
        }
      } catch {
        // Agent not set up yet — show new flow
      } finally {
        setCheckingStatus(false);
      }
    };
    checkSetup();
  }, [navigate, buildPath]);

  const handleComplete = () => {
    navigate(buildPath('/teacher/agent/chat'), { replace: true });
  };

  if (checkingStatus) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-[#FDF8F3] to-white">
        <Loader2 className="w-8 h-8 text-[#2D5A4A] animate-spin" />
      </div>
    );
  }

  // Legacy flow for partially-onboarded teachers
  if (useLegacyFlow) {
    return (
      <TeacherLayout hideBreadcrumbs noPadding>
        <div className="flex flex-col h-[calc(100vh-80px)]">
          <div className="flex-1 max-w-2xl mx-auto w-full">
            <OnboardingChat onComplete={handleComplete} />
          </div>
        </div>
      </TeacherLayout>
    );
  }

  // New streamlined 2-step flow
  return <OnboardingFlow onComplete={handleComplete} />;
};

export default AgentSetupPage;
