import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const languages = [
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
];

const TeacherLanguageSelector = ({ isOpen, onClose, onSelect, isProcessing }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full mx-4 border border-gray-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Translate to...
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-gray-100"
              aria-label="Close language selector"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-2">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => onSelect(lang.name)}
                disabled={isProcessing}
                className="flex items-center gap-3 w-full p-4 rounded-xl border-2 border-gray-200
                         hover:border-blue-500 hover:bg-blue-50 transition-all text-left disabled:opacity-60"
              >
                <span className="text-2xl">{lang.flag}</span>
                <span className="font-medium text-gray-900">{lang.name}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TeacherLanguageSelector;
