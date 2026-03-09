import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  Package, Clock, Star, Sparkles,
  ArrowRight, CheckCircle2, Zap,
} from 'lucide-react';

const PRODUCTS = [
  {
    id: 'starter',
    name: 'Starter Kit',
    price: '$29',
    description: '2-3 weeks of personalized resources for one topic',
    resources: '~40-50 resources',
    icon: Package,
    features: [
      'Standards-aligned to your curriculum',
      'Differentiated for your students',
      'Warm-ups, lessons, worksheets, exit tickets',
    ],
    highlight: false,
  },
  {
    id: 'semester',
    name: 'Semester Saver',
    price: '$89',
    description: 'One subject for a full semester — 16-18 weeks',
    resources: '~300-400 resources',
    icon: Clock,
    features: [
      'Phased delivery across the term',
      'Complete pacing guide included',
      'Full standards coverage map',
    ],
    highlight: false,
  },
  {
    id: 'year-round',
    name: 'Year-Round Classroom',
    price: '$199',
    description: 'All subjects for the entire school year',
    resources: '~1,500-2,000 resources',
    icon: Star,
    features: [
      'All subjects, ~36 weeks',
      'Progressive delivery across the school year',
      'Standards alignment across everything',
    ],
    highlight: true,
  },
  {
    id: 'founding-teacher',
    name: 'Founding Teacher',
    price: '$299',
    description: 'Everything + priority queue, audio, sharing',
    resources: '~1,500-2,000+ resources',
    icon: Sparkles,
    features: [
      'Everything in Year-Round',
      'Priority generation (2x faster)',
      'Share with 2 colleagues',
    ],
    highlight: false,
  },
];

export default function TeacherProductShowcase() {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-teacher-cream to-white">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-teacher-ink mb-4">
            Teaching Resource Packages
          </h2>
          <p className="text-lg text-teacher-ink-light max-w-2xl mx-auto">
            Personalized, standards-aligned content created by Ollie — your AI teaching assistant.
            Every resource is customized to your classroom.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRODUCTS.map((product) => {
            const Icon = product.icon;
            return (
              <div
                key={product.id}
                className={`
                  relative flex flex-col bg-white rounded-2xl border-2 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1
                  ${product.highlight
                    ? 'border-teacher-gold ring-2 ring-teacher-gold/20'
                    : 'border-teacher-ink/8'
                  }
                `}
              >
                {product.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-teacher-gold text-teacher-ink">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="p-6 flex flex-col flex-1">
                  <div className="w-10 h-10 rounded-xl bg-teacher-chalk/8 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-teacher-chalk" />
                  </div>

                  <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1">
                    {product.name}
                  </h3>

                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-2xl font-bold text-teacher-chalk">{product.price}</span>
                    <span className="text-sm text-teacher-ink-light">one-time</span>
                  </div>

                  <p className="text-sm text-teacher-ink-light mb-3">
                    {product.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-sm text-teacher-gold font-semibold mb-4">
                    <Zap className="w-4 h-4" />
                    {product.resources}
                  </div>

                  <ul className="space-y-2 mb-6 flex-1">
                    {product.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-teacher-ink-light">
                        <CheckCircle2 className="w-4 h-4 text-teacher-chalk mt-0.5 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => navigate(buildPath('/teacher/agent/chat'))}
                    className={`
                      w-full flex items-center justify-center gap-2 py-3 px-4 font-semibold rounded-xl border-2 transition-all text-sm
                      ${product.highlight
                        ? 'bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px]'
                        : 'bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white border-teacher-chalk-dark shadow-[0_4px_0_#1E4035] hover:shadow-[0_2px_0_#1E4035] hover:translate-y-[2px]'
                      }
                    `}
                  >
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Additional Products Teaser */}
        <div className="mt-12 text-center">
          <p className="text-teacher-ink-light mb-4">
            Also available: Weekly Classroom Box ($29/mo), Seasonal Packs, and Specialty Packs
          </p>
          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="inline-flex items-center gap-2 text-teacher-chalk font-semibold hover:underline"
          >
            Browse All Products
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
