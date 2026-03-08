/**
 * TeacherHeaderBento Component
 *
 * Header for the bento dashboard with:
 * - Logo and brand name
 * - Plan/status pill
 * - Help icon
 * - Notifications bell
 * - Avatar dropdown with Settings, Profile, Billing, Help, and Logout
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  HelpCircle,
  Menu,
  Settings,
  User,
  CreditCard,
  LogOut,
  ChevronDown,
  Calendar,
} from 'lucide-react';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import CreditsPill from './CreditsPill';
import ActivityDropdown from './ActivityDropdown';
import LanguageSwitcher from '../LanguageSwitcher';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';

const TeacherHeaderBento = ({ onMenuToggle }) => {
  const { t } = useTranslation('teacher');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher, quota, signOut } = useTeacherAuth();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate(buildPath('/teacher/login'));
  };

  // Get credit values (used for legacy credit pricing model)
  const creditsUsed = quota?.credits?.used ?? 0;
  const creditsTotal = quota?.credits?.total ?? 30;
  const pricingModel = quota?.pricingModel || null;
  const primaryHeaderPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/weekly-prep';
  const primaryHeaderState = TEACHER_AGENT_ENABLED
    ? { initialMessage: 'Create a classroom-ready resource for my class. Start with the most useful artifact.' }
    : undefined;
  const PrimaryHeaderIcon = TEACHER_AGENT_ENABLED ? Bot : Calendar;
  const primaryHeaderLabel = TEACHER_AGENT_ENABLED ? 'Ask Ollie' : 'Plan My Week';

  return (
    <header className="sticky top-0 z-30 bg-teacher-cream/80 backdrop-blur-xl border-b border-teacher-ink/5">
      <div className="px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Mobile menu + Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onMenuToggle}
              className="lg:hidden p-2 -ml-2 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-white transition-all"
              aria-label={t('common:nav.menu', 'Menu')}
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link
              to={buildPath('/teacher/dashboard')}
              className="flex items-center gap-3 group min-w-0"
            >
              <img
                src="/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png"
                alt="Orbit Learn"
                className="w-10 h-10 flex-shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="hidden sm:block min-w-0">
                <h1 className="font-display font-semibold text-lg text-teacher-ink leading-tight truncate">
                  Orbit Learn
                </h1>
                <span className="text-xs font-medium text-teacher-chalk">
                  {t('sidebar.teacherPortal', 'for Teachers')}
                </span>
              </div>
            </Link>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={buildPath(primaryHeaderPath)}
              state={primaryHeaderState}
              className="hidden lg:inline-flex items-center gap-2 rounded-xl bg-teacher-chalk px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teacher-chalk/90"
            >
              <PrimaryHeaderIcon className="w-4 h-4" />
              {primaryHeaderLabel}
            </Link>

            {/* Credits Pill */}
            <CreditsPill
              creditsUsed={creditsUsed}
              creditsTotal={creditsTotal}
              tier={teacher?.subscriptionTier}
              compact={false}
              trial={quota?.trial}
              pricingModel={pricingModel}
            />

            {/* Help */}
            <button
              onClick={() => navigate(buildPath('/teacher/help'))}
              className="hidden sm:flex p-2.5 rounded-xl text-teacher-inkLight hover:text-teacher-ink hover:bg-white transition-all"
              aria-label={t('header.help', 'Help')}
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <ActivityDropdown />

            {/* Language Switcher - compact */}
            <div className="hidden md:block">
              <LanguageSwitcher variant="icon" className="p-2 hover:bg-white rounded-xl" />
            </div>

            {/* Avatar Dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="
                  flex items-center gap-2
                  p-1.5 pr-3
                  rounded-xl
                  hover:bg-white
                  transition-all
                  group
                "
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teacher-terracotta to-teacher-terracottaLight flex items-center justify-center text-white font-bold text-sm flex-shrink-0 border-2 border-teacher-ink/10">
                  {teacher?.firstName?.[0]}{teacher?.lastName?.[0]}
                </div>

                {/* Name - hidden on mobile */}
                <span className="hidden lg:block text-sm font-medium text-teacher-ink max-w-[120px] truncate">
                  {teacher?.firstName}
                </span>

                {/* Chevron */}
                <ChevronDown className={`
                  w-4 h-4 text-teacher-inkLight transition-transform
                  ${showUserMenu ? 'rotate-180' : ''}
                `} />
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="
                      absolute top-full right-0 mt-2
                      w-64
                      bg-white rounded-xl
                      shadow-teacher-lg
                      border border-teacher-ink/5
                      overflow-hidden
                      z-50
                    "
                  >
                    {/* User info header */}
                    <div className="px-4 py-3 bg-teacher-paper/50 border-b border-teacher-ink/5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teacher-terracotta to-teacher-terracottaLight flex items-center justify-center text-white font-bold text-sm">
                          {teacher?.firstName?.[0]}{teacher?.lastName?.[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-teacher-ink text-sm truncate">
                            {teacher?.firstName} {teacher?.lastName}
                          </p>
                          <p className="text-xs text-teacher-inkLight truncate">
                            {teacher?.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Menu items */}
                    <div className="py-1">
                      <Link
                        to={buildPath('/teacher/settings')}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                      >
                        <Settings className="w-4 h-4 text-teacher-inkLight" />
                        {t('nav.settings', 'Settings')}
                      </Link>

                      <Link
                        to={buildPath('/teacher/billing')}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors"
                      >
                        <CreditCard className="w-4 h-4 text-teacher-inkLight" />
                        {t('nav.billing', 'Billing')}
                      </Link>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-teacher-ink/5" />

                    {/* Help & Sign out */}
                    <div className="py-1">
                      <Link
                        to={buildPath('/teacher/help')}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-teacher-ink hover:bg-teacher-paper transition-colors sm:hidden"
                      >
                        <HelpCircle className="w-4 h-4 text-teacher-inkLight" />
                        {t('nav.help', 'Help & Support')}
                      </Link>

                      <button
                        onClick={() => {
                          setShowUserMenu(false);
                          handleSignOut();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-teacher-coral hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {t('nav.signOut', 'Sign Out')}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Colorful accent line at bottom */}
      <div className="h-0.5 bg-gradient-to-r from-teacher-terracotta via-teacher-gold via-teacher-sage to-teacher-plum opacity-30" />
    </header>
  );
};

export default TeacherHeaderBento;
