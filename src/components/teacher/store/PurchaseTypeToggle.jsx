import { Package, Repeat } from 'lucide-react';

const options = [
  {
    key: 'one-time',
    icon: Package,
    title: 'One-Time Packages',
    description: 'Buy once, yours forever. Starting at $29.',
    countLabel: count => `${count} packages`,
  },
  {
    key: 'subscription',
    icon: Repeat,
    title: 'Weekly Subscription',
    description: 'Fresh materials every week. $29/mo, cancel anytime.',
    countLabel: () => '1 plan',
  },
];

export default function PurchaseTypeToggle({ value, onChange, oneTimeCount = 11 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {options.map(opt => {
        const Icon = opt.icon;
        const isActive = value === opt.key;
        const count = opt.key === 'one-time' ? opt.countLabel(oneTimeCount) : opt.countLabel();

        return (
          <button
            key={opt.key}
            onClick={() => onChange(opt.key)}
            className={`
              relative text-left p-5 sm:p-6 rounded-2xl border-2 transition-all duration-200
              ${isActive
                ? 'bg-teacher-chalk text-white border-teacher-chalk-dark shadow-[0_4px_0_#1E4035]'
                : 'bg-white text-teacher-ink border-teacher-ink/8 hover:border-teacher-chalk/30 hover:shadow-sm'
              }
            `}
          >
            <div className="flex items-start gap-4">
              <div className={`
                w-12 h-12 rounded-xl flex items-center justify-center shrink-0
                ${isActive ? 'bg-white/15' : 'bg-teacher-chalk/8'}
              `}>
                <Icon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-teacher-chalk'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`font-heading text-lg font-bold mb-1 ${isActive ? 'text-white' : 'text-teacher-ink'}`}>
                  {opt.title}
                </h3>
                <p className={`text-sm mb-2 ${isActive ? 'text-white/80' : 'text-teacher-ink-light'}`}>
                  {opt.description}
                </p>
                <span className={`
                  inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold
                  ${isActive ? 'bg-white/20 text-white' : 'bg-teacher-chalk/8 text-teacher-chalk'}
                `}>
                  {count}
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
