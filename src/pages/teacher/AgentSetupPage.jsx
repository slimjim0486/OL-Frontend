import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import TeacherLayout from '../../components/teacher/TeacherLayout';
import OnboardingChat from '../../components/teacher/agent/OnboardingChat';
import { agentAPI } from '../../services/api/agentAPI';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';

const AgentSetupPage = () => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    const checkSetup = async () => {
      try {
        const res = await agentAPI.getAgent();
        const agent = res?.agent || null;
        if (agent?.setupStatus === 'FULLY_SETUP') {
          navigate(buildPath('/teacher/agent/chat'), { replace: true });
          return;
        }
      } catch {
        // Agent not set up yet, continue with onboarding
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
      <TeacherLayout hideBreadcrumbs noPadding>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout hideBreadcrumbs noPadding>
      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* Main onboarding area */}
        <div className="flex-1 max-w-2xl mx-auto w-full">
          <OnboardingChat onComplete={handleComplete} />
        </div>

        {/* Skip link */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="text-center py-4"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/agent/chat'))}
            className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
          >
            {t('agent.setup.skip', 'Skip for now')}
          </button>
        </motion.div>
      </div>
    </TeacherLayout>
  );
};

export default AgentSetupPage;
