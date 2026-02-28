import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  Sparkles, ArrowRight, BookOpen, FileText, ClipboardCheck, Puzzle, Users, Calendar,
} from 'lucide-react';

const resourcePills = [
  { icon: BookOpen, label: 'Lesson Plans' },
  { icon: FileText, label: 'Worksheets' },
  { icon: ClipboardCheck, label: 'Quizzes' },
];

export default function FeaturedProductBanner({ product }) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  if (!product) return null;

  const priceLabel = product.isRecurring
    ? `$${(product.priceCents / 100).toFixed(0)}/mo`
    : `$${(product.priceCents / 100).toFixed(0)}`;

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-teacher-chalk/15 bg-gradient-to-br from-teacher-chalk/5 via-teacher-cream to-teacher-gold/5 p-6 sm:p-8">
      {/* Decorative blobs */}
      <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-teacher-chalk/5 blur-3xl" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-teacher-gold/8 blur-2xl" />

      <div className="relative flex flex-col lg:flex-row items-start lg:items-center gap-6">
        <div className="flex-1 space-y-4">
          {/* Badge */}
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teacher-gold" />
            <span className="text-sm font-semibold text-teacher-gold uppercase tracking-wide">
              Most Popular
            </span>
          </div>

          {/* Title + description */}
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-teacher-ink mb-2">
              {product.name}
            </h2>
            <p className="text-teacher-ink-light max-w-lg">
              {product.description}
            </p>
          </div>

          {/* Resource type pills */}
          <div className="flex flex-wrap items-center gap-2">
            {resourcePills.map(r => {
              const Icon = r.icon;
              return (
                <span key={r.label} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-teacher-ink/8 text-xs font-semibold text-teacher-ink">
                  <Icon className="w-3.5 h-3.5 text-teacher-chalk" />
                  {r.label}
                </span>
              );
            })}
            <span className="px-3 py-1.5 rounded-full bg-white border border-teacher-ink/8 text-xs font-semibold text-teacher-ink-light">
              + 5 more types
            </span>
          </div>

          {/* Info chips */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-teacher-ink-light">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teacher-plum" />
              Auto-differentiated for 3-4 student levels
            </span>
            <span className="hidden sm:inline text-teacher-ink/20">|</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teacher-chalk" />
              6 weeks instant, then weekly drops
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 text-sm text-teacher-ink-light">
            <span className="font-semibold text-teacher-chalk">{product.resourceEstimate}</span>
            <span className="text-teacher-ink/20">|</span>
            <span>{product.totalWeeks} weeks of content</span>
          </div>
        </div>

        {/* Right side — Price + CTA */}
        <div className="flex flex-col items-center gap-4 shrink-0">
          <div className="text-center">
            <span className="text-4xl font-bold text-teacher-ink">{priceLabel}</span>
            <p className="text-sm text-teacher-ink-light mt-1">one-time purchase</p>
          </div>
          <button
            onClick={() => navigate(buildPath(`/teacher/store/${product.id}`))}
            className="flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-2xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base"
          >
            Get Started
            <ArrowRight className="w-5 h-5" />
          </button>
          <p className="text-xs text-teacher-ink-light">30-day satisfaction guarantee</p>
        </div>
      </div>
    </div>
  );
}
