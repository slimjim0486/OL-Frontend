import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  Package, Clock, Star, Sparkles, ArrowRight, CheckCircle2, Zap,
  CalendarDays, GraduationCap, BookCheck, FileText, ClipboardList,
  MessageSquareText, ShoppingBag,
} from 'lucide-react';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'core', label: 'Core Packages' },
  { key: 'weekly', label: 'Weekly Box' },
  { key: 'seasonal', label: 'Seasonal' },
  { key: 'specialty', label: 'Specialty' },
];

const ALL_PRODUCTS = [
  // Core
  {
    id: 'starter', category: 'core', name: 'Starter Kit', price: '$29', priceLabel: 'one-time',
    description: '2-3 weeks of personalized resources for one topic',
    resources: '~40-50 resources', icon: Package,
    features: ['Standards-aligned to your curriculum', 'Differentiated for your students', 'Warm-ups, lessons, worksheets, exit tickets'],
  },
  {
    id: 'semester', category: 'core', name: 'Semester Saver', price: '$89', priceLabel: 'one-time',
    description: 'One subject for a full semester — 16-18 weeks',
    resources: '~300-400 resources', icon: Clock,
    features: ['Progressive weekly delivery', 'Complete pacing guide included', 'Full standards coverage map'],
  },
  {
    id: 'year-round', category: 'core', name: 'Year-Round Classroom', price: '$199', priceLabel: 'one-time',
    description: 'All subjects for the entire school year',
    resources: '~1,500-2,000 resources', icon: Star, featured: true,
    features: ['All subjects, ~36 weeks', 'Progressive delivery with weekly drops', 'Standards alignment across everything'],
  },
  {
    id: 'founding-teacher', category: 'core', name: 'Founding Teacher', price: '$299', priceLabel: 'one-time',
    description: 'Everything + priority queue, audio updates, sharing',
    resources: '~1,500-2,000+ resources', icon: Sparkles, accent: 'plum',
    features: ['Everything in Year-Round', 'Priority generation (2x faster)', 'Share with 2 colleagues'],
  },
  // Weekly Box
  {
    id: 'weekly-box', category: 'weekly', name: 'Weekly Classroom Box', price: '$29', priceLabel: '/month',
    description: 'Fresh batch of resources delivered every week, adapting to your curriculum progress',
    resources: '~20-30 resources/week', icon: CalendarDays,
    features: ['Adapts to your pacing', 'Cancel anytime', 'New content every Monday'],
  },
  // Seasonal
  {
    id: 'back-to-school', category: 'seasonal', name: 'Back-to-School Pack', price: '$49', priceLabel: 'one-time',
    description: 'First 4 weeks across all subjects — start strong',
    resources: '~80-120 resources', icon: GraduationCap,
    features: ['Icebreakers & routines', 'Diagnostic assessments', 'All subjects covered'],
  },
  {
    id: 'test-prep', category: 'seasonal', name: 'Test Prep Intensive', price: '$69', priceLabel: 'one-time',
    description: '4-6 weeks of intensive review and practice',
    resources: '~100-150 resources', icon: BookCheck,
    features: ['Standards-mapped review', 'Practice tests & drills', 'Gap-targeting materials'],
  },
  {
    id: 'end-of-year', category: 'seasonal', name: 'End-of-Year Pack', price: '$39', priceLabel: 'one-time',
    description: 'Final reviews, celebrations, and summer packets',
    resources: '~50-80 resources', icon: Star,
    features: ['Cumulative reviews', 'Summer learning packets', 'Year-end celebrations'],
  },
  // Specialty
  {
    id: 'sub-plan-vault', category: 'specialty', name: 'Sub Plan Vault', price: '$39', priceLabel: 'one-time',
    description: '10 complete substitute teacher plans ready when you need them',
    resources: '10 complete sub plans', icon: FileText,
    features: ['No-prep for substitutes', 'Multiple subjects covered', 'Emergency-ready binder'],
  },
  {
    id: 'iep-goal-bank', category: 'specialty', name: 'IEP Goal Bank', price: '$49', priceLabel: 'one-time',
    description: '100+ measurable IEP goals across all domains',
    resources: '100+ IEP goals', icon: ClipboardList,
    features: ['SMART goal format', 'All disability categories', 'Progress monitoring tools'],
  },
  {
    id: 'assessment-arsenal', category: 'specialty', name: 'Assessment Arsenal', price: '$49', priceLabel: 'one-time',
    description: 'Complete assessment suite with rubrics',
    resources: '~50-80 assessments', icon: BookCheck,
    features: ['Formative & summative', 'Built-in rubrics', 'Standards-aligned questions'],
  },
  {
    id: 'parent-comm-kit', category: 'specialty', name: 'Parent Comm Kit', price: '$39', priceLabel: 'one-time',
    description: '36+ newsletter templates & conference materials',
    resources: '36+ templates', icon: MessageSquareText,
    features: ['Monthly newsletters', 'Conference prep sheets', 'Progress update templates'],
  },
];

const TeacherPackageShowcase = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const filtered = activeCategory === 'all'
    ? ALL_PRODUCTS
    : ALL_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section id="packages" className="py-16 lg:py-24 bg-gradient-to-b from-teacher-cream to-white relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-teacher-chalk/5 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="inline-flex items-center gap-2 bg-teacher-gold/15 text-teacher-gold px-4 py-2 rounded-full font-bold text-sm border border-teacher-gold/25 mb-6">
            <ShoppingBag className="w-4 h-4" />
            Resource Packages
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-display mb-4">
            <span className="text-teacher-ink">Teaching Resource </span>
            <span className="text-teacher-chalk">Packages</span>
          </h2>
          <p className="text-base md:text-lg text-teacher-inkLight max-w-2xl mx-auto">
            Personalized, standards-aligned content created by Ollie for your classroom.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide justify-center flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-4 py-2 rounded-xl text-sm font-bold border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all whitespace-nowrap ${
                activeCategory === cat.key
                  ? 'bg-teacher-chalk text-white -translate-y-0.5'
                  : 'bg-white text-teacher-ink hover:bg-gray-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((product, idx) => {
              const Icon = product.icon;
              const isPlum = product.accent === 'plum';
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className={`relative flex flex-col bg-white rounded-2xl border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all overflow-hidden ${
                    product.featured ? 'ring-3 ring-teacher-gold/40' : ''
                  } ${isPlum ? 'ring-3 ring-[#7B5EA7]/30' : ''}`}
                >
                  {product.featured && (
                    <div className="bg-teacher-gold text-teacher-ink text-xs font-black text-center py-1 border-b-2 border-black">
                      Most Popular
                    </div>
                  )}
                  {isPlum && (
                    <div className="bg-[#7B5EA7] text-white text-xs font-black text-center py-1 border-b-2 border-black">
                      Limited
                    </div>
                  )}

                  <div className="p-6 flex flex-col flex-1">
                    {/* Category badge */}
                    <span className="inline-block self-start text-[10px] font-bold uppercase tracking-wider text-teacher-inkLight bg-teacher-cream px-2 py-0.5 rounded-md mb-3">
                      {CATEGORIES.find((c) => c.key === product.category)?.label || product.category}
                    </span>

                    <div className="w-10 h-10 rounded-xl bg-teacher-chalk/8 flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5 text-teacher-chalk" />
                    </div>

                    <h3 className="font-display font-black text-teacher-ink text-lg mb-1">{product.name}</h3>

                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-2xl font-black text-teacher-chalk">{product.price}</span>
                      <span className="text-sm text-teacher-inkLight">{product.priceLabel}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-teacher-gold font-semibold mb-3">
                      <Zap className="w-4 h-4" />
                      {product.resources}
                    </div>

                    <p className="text-sm text-teacher-inkLight mb-4">{product.description}</p>

                    <ul className="space-y-2 mb-6 flex-1">
                      {product.features.map((f, fi) => (
                        <li key={fi} className="flex items-start gap-2 text-sm text-teacher-inkLight">
                          <CheckCircle2 className="w-4 h-4 text-teacher-sage mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => navigate(buildPath(`/teacher/store/${product.id}`))}
                      className={`w-full flex items-center justify-center gap-2 py-3 px-4 font-bold rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 transition-all text-sm ${
                        product.featured
                          ? 'bg-gradient-to-r from-teacher-gold to-teacher-goldLight text-teacher-ink'
                          : 'bg-gradient-to-r from-teacher-chalk to-teacher-chalkLight text-white'
                      }`}
                    >
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Bottom link */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="inline-flex items-center gap-2 text-teacher-chalk font-bold hover:underline text-base"
          >
            Visit the full store for samples and details
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default TeacherPackageShowcase;
