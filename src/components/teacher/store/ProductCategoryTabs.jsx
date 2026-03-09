import { LayoutGrid, Package, Sun, Wrench } from 'lucide-react';

const TABS = [
  { key: 'ALL', label: 'All', icon: LayoutGrid },
  { key: 'CORE', label: 'Core Tiers', icon: Package },
  { key: 'SEASONAL', label: 'Seasonal', icon: Sun },
  { key: 'SPECIALTY', label: 'Specialty', icon: Wrench },
];

export default function ProductCategoryTabs({ activeTab, onChange, counts = {} }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = activeTab === key;
        const count = counts[key];
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`
              flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border-2
              ${isActive
                ? 'bg-teacher-chalk text-white border-teacher-chalk-dark shadow-[0_2px_0_#1E4035]'
                : 'bg-white text-teacher-ink-light border-teacher-ink/8 hover:border-teacher-chalk/30 hover:text-teacher-chalk'
              }
            `}
          >
            <Icon className="w-4 h-4" />
            {label}
            {count != null && (
              <span className={`
                px-1.5 py-0.5 rounded-full text-xs font-bold min-w-[20px] text-center
                ${isActive ? 'bg-white/20 text-white' : 'bg-teacher-ink/5 text-teacher-ink-light'}
              `}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
