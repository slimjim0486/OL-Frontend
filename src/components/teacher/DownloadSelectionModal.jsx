import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckSquare, Square } from 'lucide-react';

const DownloadSelectionModal = ({
  isOpen,
  onClose,
  title = 'Choose your downloads',
  subtitle = 'Select the files you want',
  options = [],
  defaultSelected = [],
  onConfirm,
  loading = false,
}) => {
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    if (!isOpen) return;
    const initial = Array.isArray(defaultSelected) && defaultSelected.length > 0
      ? defaultSelected
      : options.map(option => option.id);
    setSelected(new Set(initial));
  }, [isOpen, options, defaultSelected]);

  const toggleOption = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleConfirm = () => {
    const selectedList = Array.from(selected);
    if (onConfirm) {
      onConfirm(selectedList);
    }
  };

  const selectedCount = selected.size;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-teacher-ink/10 overflow-hidden"
            initial={{ scale: 0.96, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-teacher-ink/10 bg-gradient-to-r from-teacher-paper to-white">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-teacher-ink">{title}</h2>
                  <p className="text-sm text-teacher-inkLight mt-1">{subtitle}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg text-teacher-inkLight hover:text-teacher-ink hover:bg-teacher-paper transition"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-3">
              {options.length === 0 ? (
                <p className="text-sm text-teacher-inkLight">No downloads available.</p>
              ) : (
                options.map((option) => {
                  const Icon = option.icon;
                  const checked = selected.has(option.id);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => toggleOption(option.id)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${
                        checked
                          ? 'border-teacher-chalk bg-teacher-chalk/5'
                          : 'border-teacher-ink/10 hover:border-teacher-ink/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-teacher-paper flex items-center justify-center">
                          {Icon ? <Icon className="w-4 h-4 text-teacher-ink" /> : null}
                        </div>
                        <div>
                          <div className="font-semibold text-teacher-ink">{option.label}</div>
                          {option.description && (
                            <div className="text-xs text-teacher-inkLight">{option.description}</div>
                          )}
                        </div>
                      </div>
                      <div className="text-teacher-inkLight">
                        {checked ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="p-5 border-t border-teacher-ink/10 flex items-center justify-between gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-white border border-teacher-ink/10 text-teacher-ink font-semibold hover:bg-teacher-paper transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading || selectedCount === 0}
                className="px-4 py-2 rounded-xl bg-teacher-chalk text-white font-semibold hover:shadow-md transition disabled:opacity-50"
              >
                {loading
                  ? 'Starting...'
                  : `Download ${selectedCount} ${selectedCount === 1 ? 'file' : 'files'}`}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadSelectionModal;
