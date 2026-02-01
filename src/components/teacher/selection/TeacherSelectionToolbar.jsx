import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown, RefreshCw, ArrowUp, Languages, Mic, Copy, X, Loader2 } from 'lucide-react';
import { useTeacherSelectionContext } from '../../../context/TeacherSelectionContext';
import TeacherLanguageSelector from './TeacherLanguageSelector';

const TeacherSelectionToolbar = ({
  onVoiceClick,
  onApplyReplace = () => {},
  onApplyInsert = () => {},
  isApplying = false,
  canApply = false,
  applyHint = '',
}) => {
  const {
    currentSelection,
    actionSelection,
    handleAction,
    isProcessing,
    result,
    clearResult,
    error,
    clearError,
  } = useTeacherSelectionContext();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const actions = [
    { type: 'simplify', icon: ArrowDown, label: 'Simplify', color: '#10B981' },
    { type: 'redraft', icon: RefreshCw, label: 'Redraft', color: '#6366F1' },
    { type: 'expand', icon: ArrowUp, label: 'Expand', color: '#F59E0B' },
    { type: 'translate', icon: Languages, label: 'Translate', color: '#3B82F6' },
    { type: 'voice', icon: Mic, label: 'Voice', color: '#EF4444', isExternal: true },
  ];

  const hasSelection = !!currentSelection;
  const previewSelection = currentSelection || actionSelection;
  const selectionPreview = previewSelection
    ? `${previewSelection.text.substring(0, 28)}${previewSelection.text.length > 28 ? '...' : ''}`
    : '';

  const handleToolbarAction = (action) => {
    if (action.type === 'voice') {
      onVoiceClick?.();
      return;
    }
    if (!hasSelection) return;
    if (action.type === 'translate') {
      setShowLanguageSelector(true);
      return;
    }
    handleAction({ type: action.type });
  };

  const handleLanguageSelect = (language) => {
    handleAction({ type: 'translate', targetLanguage: language });
    setShowLanguageSelector(false);
  };

  const resultText = useMemo(() => {
    const content = result?.content;
    if (!content) return '';
    if (typeof content === 'string') return content;
    return content.resultText || content.translatedText || '';
  }, [result]);

  const resultMeta = useMemo(() => {
    if (!result?.content || typeof result.content === 'string') return null;
    const { targetLanguage, pronunciation } = result.content;
    if (!targetLanguage && !pronunciation) return null;
    return { targetLanguage, pronunciation };
  }, [result]);

  const handleCopy = async () => {
    if (!resultText) return;
    try {
      await navigator.clipboard.writeText(resultText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch (error) {
      console.warn('Failed to copy text', error);
    }
  };

  return (
    <>
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(980px,95vw)]">
        <AnimatePresence>
          {isProcessing && !result && !error && (
            <motion.div
              key="selection-processing"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              className="mb-3 bg-white border border-gray-200 rounded-2xl shadow-xl p-4"
            >
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                Working on your request...
              </div>
            </motion.div>
          )}
          {error && (
            <motion.div
              key="selection-error"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              className="mb-3 bg-red-50 border border-red-200 rounded-2xl shadow-sm p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm text-red-700">
                  {error}
                </div>
                <button
                  onClick={clearError}
                  className="p-2 rounded-lg hover:bg-red-100"
                  aria-label="Dismiss error"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
          {result && (
            <motion.div
              key="selection-result"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              className="mb-3 bg-white border border-gray-200 rounded-2xl shadow-xl p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                    {result.type?.replace('-', ' ') || 'Result'}
                  </div>
                  <div className="text-sm text-gray-800 whitespace-pre-wrap">
                    {resultText || 'No result returned.'}
                  </div>
                  {resultMeta?.targetLanguage && (
                    <div className="text-xs text-gray-500 mt-2">
                      Language: {resultMeta.targetLanguage}
                    </div>
                  )}
                  {resultMeta?.pronunciation && (
                    <div className="text-xs text-gray-500 mt-1">
                      Pronunciation: {resultMeta.pronunciation}
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={onApplyReplace}
                      disabled={!canApply || isApplying}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
                      title={canApply ? 'Replace the selected text' : 'Select text inside a lesson section to apply'}
                    >
                      {isApplying ? <Loader2 size={16} className="animate-spin" /> : null}
                      Replace selection
                    </button>
                    <button
                      onClick={onApplyInsert}
                      disabled={!canApply || isApplying}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-50"
                      title={canApply ? 'Insert after the selected text' : 'Select text inside a lesson section to apply'}
                    >
                      {isApplying ? <Loader2 size={16} className="animate-spin" /> : null}
                      Add to content
                    </button>
                    {!canApply && applyHint ? (
                      <span className="text-xs text-gray-500">{applyHint}</span>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Copy size={16} />
                    {copySuccess ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    onClick={clearResult}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                    aria-label="Close result"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="flex items-center gap-2 px-4 py-3 bg-white rounded-2xl border-2 border-gray-200 shadow-xl"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          {previewSelection && (
            <div className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-700 max-w-[180px] truncate">
              &quot;{selectionPreview}&quot;
            </div>
          )}

          {isProcessing && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-blue-700">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Processing...
            </div>
          )}

          <div className="flex gap-1 flex-1 justify-between sm:justify-start">
            {actions.map((action) => {
              const Icon = action.icon;
              const isDisabled = !hasSelection && action.type !== 'voice';

              return (
                <button
                  key={action.type}
                  onClick={() => handleToolbarAction(action)}
                  disabled={isDisabled || isProcessing}
                  className={`
                    flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all
                    ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-100'}
                  `}
                  title={isDisabled ? 'Select text first' : action.label}
                >
                  {isProcessing && !action.isExternal ? (
                    <Loader2 size={20} className="animate-spin text-blue-500" />
                  ) : (
                    <Icon
                      size={20}
                      style={{ color: isDisabled ? '#9CA3AF' : action.color }}
                    />
                  )}
                  <span className="text-xs font-medium text-gray-600">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      <TeacherLanguageSelector
        isOpen={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
        onSelect={handleLanguageSelect}
        isProcessing={isProcessing}
      />
    </>
  );
};

export default TeacherSelectionToolbar;
