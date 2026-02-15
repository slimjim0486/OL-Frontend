import { LayoutGrid, List } from 'lucide-react';

const DEFAULT_STORAGE_KEY = 'weeklyPrepViewMode';

const ViewModeToggle = ({ value, onChange, storageKey = DEFAULT_STORAGE_KEY }) => {
  const setMode = (next) => {
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // ignore storage failures (private mode, etc.)
    }
    onChange?.(next);
  };

  return (
    <div className="flex items-center rounded-xl bg-gray-100 p-1">
      <button
        type="button"
        onClick={() => setMode('calendar')}
        className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
          value === 'calendar'
            ? 'bg-white text-gray-800 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
        aria-pressed={value === 'calendar'}
        aria-label="Calendar"
      >
        <LayoutGrid className="w-4 h-4" />
        <span>Calendar</span>
      </button>
      <button
        type="button"
        onClick={() => setMode('list')}
        className={`flex items-center gap-2 px-2.5 sm:px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
          value === 'list'
            ? 'bg-white text-gray-800 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        }`}
        aria-pressed={value === 'list'}
        aria-label="List"
      >
        <List className="w-4 h-4" />
        <span>List</span>
      </button>
    </div>
  );
};

export default ViewModeToggle;
