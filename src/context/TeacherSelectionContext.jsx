import React, { createContext, useCallback, useContext, useState } from 'react';
import { teacherSelectionAPI } from '../services/api/teacherSelectionAPI';

const TeacherSelectionContext = createContext(null);

export function TeacherSelectionProvider({ children, checkCredits, onQuotaExceeded }) {
  const [currentSelection, setCurrentSelection] = useState(null);
  const [actionSelection, setActionSelection] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const setSelection = useCallback((selection) => {
    setCurrentSelection(selection);
    if (selection) {
      setResult(null);
    }
    setActionSelection(null);
    setError(null);
  }, []);

  const clearSelection = useCallback(() => {
    setCurrentSelection(null);
    setResult(null);
    setActionSelection(null);
    setError(null);
    window.getSelection?.()?.removeAllRanges?.();
  }, []);

  const shouldProceed = useCallback(() => {
    if (!checkCredits) return true;
    const ok = checkCredits('BRAINSTORM');
    if (!ok) {
      setError('You’re out of credits for this action. Upgrade or add credits to continue.');
    }
    return ok;
  }, [checkCredits]);

  const handleQuotaError = useCallback((err) => {
    setError('You’re out of credits for this action. Upgrade or add credits to continue.');
    onQuotaExceeded?.(err);
  }, [onQuotaExceeded]);

  const handleSimplify = useCallback(async (targetGrade = 'K-2') => {
    if (!currentSelection) return null;
    if (!shouldProceed()) return null;
    setActionSelection(currentSelection);
    setIsProcessing(true);
    setError(null);
    try {
      const response = await teacherSelectionAPI.simplify(currentSelection.text, targetGrade);
      const resultData = { type: 'simplify', content: response.data };
      setResult(resultData);
      return resultData;
    } catch (error) {
      if (error?.code === 'QUOTA_EXCEEDED' || error?.status === 402) {
        handleQuotaError(error);
        return null;
      }
      console.error('Error simplifying:', error);
      setError(error?.message || 'Unable to simplify right now.');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [currentSelection, handleQuotaError, shouldProceed]);

  const handleRedraft = useCallback(async (style) => {
    if (!currentSelection) return null;
    if (!shouldProceed()) return null;
    setActionSelection(currentSelection);
    setIsProcessing(true);
    setError(null);
    try {
      const response = await teacherSelectionAPI.redraft(currentSelection.text, style);
      const resultData = { type: 'redraft', content: response.data };
      setResult(resultData);
      return resultData;
    } catch (error) {
      if (error?.code === 'QUOTA_EXCEEDED' || error?.status === 402) {
        handleQuotaError(error);
        return null;
      }
      console.error('Error redrafting:', error);
      setError(error?.message || 'Unable to redraft right now.');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [currentSelection, handleQuotaError, shouldProceed]);

  const handleExpand = useCallback(async () => {
    if (!currentSelection) return null;
    if (!shouldProceed()) return null;
    setActionSelection(currentSelection);
    setIsProcessing(true);
    setError(null);
    try {
      const response = await teacherSelectionAPI.expand(currentSelection.text);
      const resultData = { type: 'expand', content: response.data };
      setResult(resultData);
      return resultData;
    } catch (error) {
      if (error?.code === 'QUOTA_EXCEEDED' || error?.status === 402) {
        handleQuotaError(error);
        return null;
      }
      console.error('Error expanding:', error);
      setError(error?.message || 'Unable to expand right now.');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [currentSelection, handleQuotaError, shouldProceed]);

  const handleTranslate = useCallback(async (targetLanguage = 'Spanish') => {
    if (!currentSelection) return null;
    if (!shouldProceed()) return null;
    setActionSelection(currentSelection);
    setIsProcessing(true);
    setError(null);
    try {
      const response = await teacherSelectionAPI.translate(currentSelection.text, targetLanguage);
      const resultData = { type: 'translate', content: response.data };
      setResult(resultData);
      return resultData;
    } catch (error) {
      if (error?.code === 'QUOTA_EXCEEDED' || error?.status === 402) {
        handleQuotaError(error);
        return null;
      }
      console.error('Error translating:', error);
      setError(error?.message || 'Unable to translate right now.');
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [currentSelection, handleQuotaError, shouldProceed]);

  const handleAction = useCallback(async (action) => {
    if (!currentSelection && action.type !== 'voice') return null;
    switch (action.type) {
      case 'simplify':
        return handleSimplify(action.targetGrade);
      case 'redraft':
        return handleRedraft(action.style);
      case 'expand':
        return handleExpand();
      case 'translate':
        return handleTranslate(action.targetLanguage);
      default:
        console.warn('Unknown action:', action.type);
        return null;
    }
  }, [currentSelection, handleSimplify, handleRedraft, handleExpand, handleTranslate]);

  const clearResult = useCallback(() => {
    setResult(null);
    setActionSelection(null);
  }, []);
  const clearError = useCallback(() => setError(null), []);
  const setErrorMessage = useCallback((message) => setError(message), []);

  const value = {
    currentSelection,
    actionSelection,
    isProcessing,
    result,
    error,
    setSelection,
    clearSelection,
    handleAction,
    handleSimplify,
    handleRedraft,
    handleExpand,
    handleTranslate,
    clearResult,
    clearError,
    setErrorMessage,
  };

  return (
    <TeacherSelectionContext.Provider value={value}>
      {children}
    </TeacherSelectionContext.Provider>
  );
}

export function useTeacherSelectionContext() {
  const context = useContext(TeacherSelectionContext);
  if (!context) {
    throw new Error('useTeacherSelectionContext must be used within a TeacherSelectionProvider');
  }
  return context;
}

export default TeacherSelectionContext;
