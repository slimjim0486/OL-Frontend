import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { enterpriseAPI } from '../services/api/enterpriseAPI';
import { useTeacherAuth } from './TeacherAuthContext';

const EnterpriseContext = createContext(null);

export function EnterpriseProvider({ children }) {
  const { teacher } = useTeacherAuth();
  const [school, setSchool] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const isEnterprise = !!teacher?.schoolId;
  const enterpriseRole = teacher?.enterpriseRole || 'TEACHER';
  const isSchoolAdmin = enterpriseRole === 'SCHOOL_ADMIN';
  const isCurriculumCoord = enterpriseRole === 'CURRICULUM_COORD';
  const isDeptHead = enterpriseRole === 'DEPT_HEAD';
  const canManageSchool = isSchoolAdmin;
  const canManageStandards = isSchoolAdmin || isCurriculumCoord;

  const loadDashboard = useCallback(async () => {
    if (!isEnterprise) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await enterpriseAPI.getDashboard();
      setSchool(data.school);
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load enterprise dashboard:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [isEnterprise]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const refreshDashboard = useCallback(() => {
    return loadDashboard();
  }, [loadDashboard]);

  const value = {
    // State
    school,
    dashboardData,
    isLoading,
    error,

    // Computed
    isEnterprise,
    enterpriseRole,
    isSchoolAdmin,
    isCurriculumCoord,
    isDeptHead,
    canManageSchool,
    canManageStandards,

    // Actions
    refreshDashboard,
  };

  return (
    <EnterpriseContext.Provider value={value}>
      {children}
    </EnterpriseContext.Provider>
  );
}

export function useEnterprise() {
  const context = useContext(EnterpriseContext);
  if (!context) {
    throw new Error('useEnterprise must be used within an EnterpriseProvider');
  }
  return context;
}

export default EnterpriseContext;
