import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Copy, Search } from 'lucide-react';

const StandardsPanel = ({
  isOpen,
  onClose,
  standards,
  onSearch,
  searchResults,
  searching,
}) => {
  const [query, setQuery] = useState('');

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('Failed to copy standard', error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-40"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: 360 }}
            animate={{ x: 0 }}
            exit={{ x: 360 }}
            transition={{ type: 'spring', damping: 24, stiffness: 240 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            <div className="p-4 border-b border-teacher-ink/10 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-teacher-ink">Standards Referenced</p>
                <p className="text-xs text-teacher-inkLight">Keep track of standards mentioned in this session.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-teacher-paper text-teacher-inkLight"
                aria-label="Close standards panel"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto">
              <section>
                <p className="text-xs uppercase tracking-wide text-teacher-inkLight mb-2">
                  Referenced
                </p>
                {standards.length === 0 && (
                  <p className="text-sm text-teacher-inkLight">No standards referenced yet.</p>
                )}
                <div className="space-y-3">
                  {standards.map((standard) => (
                    <div
                      key={standard.id}
                      className="border border-teacher-ink/10 rounded-xl p-3 bg-teacher-paper/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-teacher-ink">
                            {standard.notation || standard.id}
                          </p>
                          <p className="text-xs text-teacher-inkLight">{standard.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(standard.notation || standard.id)}
                          className="p-1.5 rounded-lg text-teacher-inkLight hover:text-teacher-ink hover:bg-white"
                          aria-label="Copy standard code"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border-t border-teacher-ink/10 pt-4">
                <p className="text-xs uppercase tracking-wide text-teacher-inkLight mb-2">
                  Search standards
                </p>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-teacher-inkLight" />
                    <input
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search by topic or strand"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-teacher-ink/10 text-sm focus:outline-none focus:ring-2 focus:ring-teacher-chalk/30"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-teacher-ink text-white text-sm font-medium"
                  >
                    {searching ? 'Searching...' : 'Search'}
                  </button>
                </form>
                {searchResults.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {searchResults.map((standard) => (
                      <div key={standard.id} className="border border-teacher-ink/10 rounded-xl p-3">
                        <p className="text-sm font-semibold text-teacher-ink">
                          {standard.notation || standard.id}
                        </p>
                        <p className="text-xs text-teacher-inkLight">{standard.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default StandardsPanel;
