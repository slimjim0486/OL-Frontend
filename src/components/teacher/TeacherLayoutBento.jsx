/**
 * TeacherLayoutBento Component
 *
 * A simplified full-canvas layout for the bento dashboard.
 * No sidebar - navigation is handled through the bento grid itself.
 * Used specifically for the dashboard page.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import TeacherHeaderBento from './TeacherHeaderBento';
import DashboardFooter from '../common/DashboardFooter';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { LogOut } from 'lucide-react';
import TrialBanner from './TrialBanner';

const TeacherLayoutBento = ({ children }) => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { sessionExpired, clearSessionExpired } = useTeacherAuth();
  const [showSessionModal, setShowSessionModal] = useState(false);

  // Handle session expiration
  useEffect(() => {
    if (sessionExpired) {
      setShowSessionModal(true);
    }
  }, [sessionExpired]);

  const handleSessionExpiredRedirect = () => {
    clearSessionExpired();
    setShowSessionModal(false);
    navigate(buildPath('/teacher/login'));
  };

  return (
    <div className="teacher-portal min-h-screen flex flex-col">
      {/* Header */}
      <TeacherHeaderBento />

      {/* Main Content Area - Full width, no sidebar */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto">
        {/* Background decorations */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {/* Gradient mesh background */}
          <div className="absolute inset-0 bg-teacher-mesh opacity-60" />

          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                linear-gradient(rgba(30,42,58,0.02) 1px, transparent 1px),
                linear-gradient(90deg, rgba(30,42,58,0.02) 1px, transparent 1px)
              `,
              backgroundSize: '40px 40px',
            }}
          />

          {/* Decorative shapes - hidden on mobile for performance */}
          <motion.div
            animate={{
              y: [0, -20, 0],
              rotate: [0, 5, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute top-20 right-20 w-64 h-64 rounded-full bg-teacher-gold/5 blur-3xl"
          />
          <motion.div
            animate={{
              y: [0, 20, 0],
              rotate: [0, -5, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="hidden md:block absolute bottom-40 left-20 w-80 h-80 rounded-full bg-teacher-chalk/5 blur-3xl"
          />
        </div>

        {/* Content */}
        <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto w-full">
          <TrialBanner />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <DashboardFooter variant="minimal" />
      </div>

      {/* Session Expired Modal */}
      <AnimatePresence>
        {showSessionModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100]"
              onClick={handleSessionExpiredRedirect}
            />
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-[101] p-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teacher-gold/10 flex items-center justify-center">
                  <LogOut className="w-8 h-8 text-teacher-gold" />
                </div>
                <h2 className="text-xl font-semibold text-teacher-ink mb-2">
                  Session Expired
                </h2>
                <p className="text-teacher-inkLight mb-6">
                  Your session has expired for security reasons. Please sign in again to continue where you left off.
                </p>
                <button
                  onClick={handleSessionExpiredRedirect}
                  className="w-full py-3 px-6 bg-teacher-gold text-white font-semibold rounded-xl hover:bg-teacher-goldLight transition-colors"
                >
                  Sign In Again
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TeacherLayoutBento;
