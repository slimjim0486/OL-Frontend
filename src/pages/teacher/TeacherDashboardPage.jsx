/**
 * TeacherDashboardPage
 *
 * Tool-first dashboard. Teachers land here after login and see
 * direct tool cards (Quiz, Lesson, Flashcards, Sub Plans, IEP Goals).
 * Ollie chat is available via the sidebar as a secondary experience.
 */

import React from 'react';
import TeacherLayoutBento from '../../components/teacher/TeacherLayoutBento';
import { BentoDashboard } from '../../components/teacher/bento';
import { SuggestionBox } from '../../components/SuggestionBox';

const TeacherDashboardPage = () => {
  return (
    <TeacherLayoutBento>
      <BentoDashboard />
      <SuggestionBox variant="teacher" />
    </TeacherLayoutBento>
  );
};

export default TeacherDashboardPage;
