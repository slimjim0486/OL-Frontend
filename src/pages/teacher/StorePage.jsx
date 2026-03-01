import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  Loader2, ShieldCheck, Sparkles, ArrowRight, Check, Star,
  Calendar, Zap, Repeat, BookOpen, Package, Crown,
  Users, ChevronRight, AlertCircle, ShoppingBag,
  Lock, CreditCard, Mail, HelpCircle, User,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import ProductCard from '../../components/teacher/store/ProductCard';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';
import { useTeacherAuth } from '../../context/TeacherAuthContext';
import { trackViewItemList } from '../../utils/dtcAnalytics';

// ─── Core tier configuration ────────────────────────────────────────────────
const CORE_TIER_ORDER = ['STARTER', 'SEMESTER', 'YEAR_ROUND', 'FOUNDING_TEACHER'];

const CORE_CONFIG = {
  STARTER: {
    badge: 'Try It Out',
    icon: Package,
    scope: '3 weeks · 1 topic',
    ctaStyle: 'chalk',
  },
  SEMESTER: {
    badge: 'One Subject',
    icon: BookOpen,
    scope: '17 weeks · 1 subject',
    ctaStyle: 'chalk',
  },
  YEAR_ROUND: {
    badge: 'Best Value',
    icon: Star,
    scope: '36 weeks · All subjects',
    ctaStyle: 'gold',
  },
  FOUNDING_TEACHER: {
    badge: 'Premium',
    icon: Crown,
    scope: '36 weeks · All subjects',
    ctaStyle: 'chalk',
  },
};

// ─── How It Works steps ─────────────────────────────────────────────────────
const STEPS = [
  { num: 1, label: 'Pick Your Plan', desc: 'Choose how much of your year you want covered.' },
  { num: 2, label: 'Tell Ollie Your Classroom', desc: 'Grade, subjects, standards, and student groups.' },
  { num: 3, label: 'Review & Teach', desc: 'Differentiated materials, ready to download.' },
];

// ─── Animation variants ─────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' },
  }),
};

const StorePage = () => {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const { teacher } = useTeacherAuth();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await storeAPI.getProducts();
      const data = res?.data ?? res;
      const loadedProducts = data.products || [];
      setProducts(loadedProducts);
      trackViewItemList(loadedProducts);
    } catch (err) {
      console.error('Failed to load products', err);
      setError('Could not load products. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Derived product groups ───────────────────────────────────────────────
  const corePlans = useMemo(
    () => CORE_TIER_ORDER.map(tier => products.find(p => p.tier === tier)).filter(Boolean),
    [products],
  );

  const weeklyBox = useMemo(() => products.find(p => p.tier === 'WEEKLY_BOX'), [products]);

  const seasonalPacks = useMemo(
    () => products.filter(p => p.category === 'SEASONAL'),
    [products],
  );

  const specialtyPacks = useMemo(
    () => products.filter(p => p.category === 'SPECIALTY'),
    [products],
  );
  const planHelpPath = TEACHER_AGENT_ENABLED ? '/teacher/agent/chat' : '/teacher/help';
  const teacherInitials = `${teacher?.firstName?.[0] || ''}${teacher?.lastName?.[0] || ''}`.toUpperCase()
    || (teacher?.email?.[0] || '').toUpperCase();

  // ─── Loading state ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-teacher-ink/10 bg-white/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="flex items-center gap-2.5 text-teacher-ink hover:text-teacher-chalk transition-colors"
          >
            <img
              src="/assets/rebranding-jeffrey-2024/orbit-learn-logo-icon 2.png"
              alt="Orbit Learn"
              className="w-9 h-9 rounded-lg"
            />
            <span className="font-heading text-base sm:text-lg font-bold">Store</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate(buildPath('/teacher/my-packages'))}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 border-teacher-ink/10 bg-white text-sm font-semibold text-teacher-ink hover:border-teacher-chalk/30 hover:text-teacher-chalk transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">My Packages</span>
            </button>

            <button
              onClick={() => navigate(buildPath('/teacher/settings'))}
              className="inline-flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl border-2 border-teacher-ink/10 bg-white hover:border-teacher-chalk/30 transition-all"
              aria-label="Open account settings"
              title="Account settings"
            >
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-teacher-terracotta to-teacher-terracottaLight text-white text-xs font-bold flex items-center justify-center">
                {teacherInitials || <User className="w-4 h-4" />}
              </span>
              <span className="hidden md:inline text-sm font-medium text-teacher-ink max-w-[140px] truncate">
                {teacher?.firstName || 'Account'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO — Warm, Ollie-centric intro
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-teacher-cream">
        {/* Decorative background shapes */}
        <div className="absolute top-[-200px] right-[-100px] w-[500px] h-[500px] rounded-full bg-teacher-chalk/[0.03]" />
        <div className="absolute bottom-[-150px] left-[-80px] w-[350px] h-[350px] rounded-full bg-teacher-gold/[0.04]" />

        {/* Subtle dot pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: 'radial-gradient(circle, #1E2A3A 0.5px, transparent 0.5px)',
            backgroundSize: '20px 20px',
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
            {/* Left — Text content */}
            <motion.div
              className="flex-1 text-center lg:text-left"
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-teacher-ink leading-[1.15]">
                Your Classroom Year,
                <br className="hidden sm:block" />
                <span className="relative inline-block">
                  <span className="relative z-10 text-teacher-chalk">Planned by Ollie</span>
                  <span className="absolute bottom-1 left-0 right-0 h-3 bg-teacher-gold/15 -rotate-[0.5deg] z-0 rounded-sm" />
                </span>
              </h1>

              <p className="mt-4 text-lg sm:text-xl text-teacher-ink-light max-w-lg mx-auto lg:mx-0 leading-relaxed">
                Standards-aligned, differentiated teaching materials — personalized for your students, your curriculum, your style.
              </p>

              {/* Trust signals */}
              <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2.5">
                {[
                  { icon: Check, text: 'Standards-Aligned' },
                  { icon: Users, text: 'Auto-Differentiated' },
                  { icon: ShieldCheck, text: '30-Day Guarantee' },
                ].map((item, i) => {
                  const TIcon = item.icon;
                  return (
                    <span
                      key={i}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-teacher-ink/8 text-sm font-medium text-teacher-ink"
                    >
                      <TIcon className="w-4 h-4 text-teacher-chalk" />
                      {item.text}
                    </span>
                  );
                })}
              </div>

              {/* My Packages link */}
              <div className="mt-5">
                <button
                  onClick={() => navigate(buildPath('/teacher/my-packages'))}
                  className="inline-flex items-center gap-1.5 text-base font-medium text-teacher-chalk hover:text-teacher-chalk-light transition-colors"
                >
                  <ShoppingBag className="w-5 h-5" />
                  View My Packages
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* Right — Ollie avatar with orbital decoration */}
            <motion.div
              className="relative shrink-0"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6, ease: 'easeOut' }}
            >
              <div className="relative w-44 h-44 sm:w-56 sm:h-56">
                {/* Outer orbital ring */}
                <div
                  className="absolute inset-[-20px] rounded-full border-[1.5px] border-dashed border-teacher-chalk/10"
                  style={{ animation: 'spin 40s linear infinite' }}
                />
                {/* Inner orbital ring */}
                <div
                  className="absolute inset-[-8px] rounded-full border border-teacher-gold/10"
                  style={{ animation: 'spin 25s linear infinite reverse' }}
                />

                {/* Floating orbital badges */}
                <div
                  className="absolute -top-3 right-2 w-9 h-9 rounded-full bg-teacher-gold/15 flex items-center justify-center"
                  style={{ animation: 'store-float 4s ease-in-out infinite' }}
                >
                  <Sparkles className="w-4 h-4 text-teacher-gold" />
                </div>
                <div
                  className="absolute -bottom-1 -left-2 w-8 h-8 rounded-full bg-teacher-chalk/10 flex items-center justify-center"
                  style={{ animation: 'store-float 5s ease-in-out infinite 1s' }}
                >
                  <BookOpen className="w-3.5 h-3.5 text-teacher-chalk" />
                </div>
                <div
                  className="absolute top-1/2 -right-4 w-7 h-7 rounded-full bg-teacher-sage/15 flex items-center justify-center"
                  style={{ animation: 'store-float 3.5s ease-in-out infinite 0.5s' }}
                >
                  <Star className="w-3 h-3 text-teacher-sage" />
                </div>

                {/* Avatar */}
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie — your AI teaching assistant"
                  className="w-full h-full rounded-full object-cover border-4 border-white shadow-[0_8px_30px_rgba(30,42,58,0.12)]"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          CORE PLANS — Pricing comparison
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
              How much should Ollie plan?
            </h2>
            <p className="mt-3 text-base sm:text-lg text-teacher-ink-light max-w-lg mx-auto">
              Choose the coverage that fits your needs. Every plan includes differentiated materials for all student levels.
            </p>
          </motion.div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-base text-red-700 mb-8 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* Core plan cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {corePlans.map((plan, i) => {
              const config = CORE_CONFIG[plan.tier] || CORE_CONFIG.STARTER;
              const PlanIcon = config.icon;
              const isPopular = plan.tier === 'YEAR_ROUND';
              const isPremium = plan.tier === 'FOUNDING_TEACHER';
              const price = `$${(plan.priceCents / 100).toFixed(0)}`;

              return (
                <motion.div
                  key={plan.tier}
                  className={`
                    relative bg-white rounded-2xl border-2 p-6
                    hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer
                    flex flex-col
                    ${isPopular
                      ? 'border-teacher-gold shadow-[0_4px_20px_rgba(212,168,83,0.15)] ring-2 ring-teacher-gold ring-offset-2'
                      : isPremium
                        ? 'border-teacher-plum/30 ring-2 ring-teacher-plum/20 ring-offset-2'
                        : 'border-teacher-ink/8'
                    }
                  `}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                  onClick={() => navigate(buildPath(`/teacher/store/${plan.id}`))}
                >
                  {/* Badge */}
                  <div className="mb-4">
                    <span
                      className={`
                        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold
                        ${isPopular
                          ? 'bg-teacher-gold/15 text-teacher-gold-dark'
                          : isPremium
                            ? 'bg-teacher-plum/10 text-teacher-plum'
                            : 'bg-teacher-chalk/8 text-teacher-chalk'
                        }
                      `}
                    >
                      <PlanIcon className="w-3.5 h-3.5" />
                      {config.badge}
                    </span>
                  </div>

                  {/* Name */}
                  <h3 className="font-heading text-xl font-bold text-teacher-ink mb-1">
                    {plan.name}
                  </h3>

                  {/* Price */}
                  <div className="mb-3">
                    <span className={`text-4xl font-bold ${isPopular ? 'text-teacher-gold-dark' : 'text-teacher-chalk'}`}>
                      {price}
                    </span>
                    <span className="text-base text-teacher-ink-light ml-1.5">one-time</span>
                  </div>

                  {/* Scope line */}
                  <div className="flex items-center gap-2 text-base text-teacher-ink-light mb-4 pb-4 border-b border-teacher-ink/5">
                    <Calendar className="w-5 h-5 text-teacher-chalk/60 shrink-0" />
                    <span>{config.scope}</span>
                  </div>

                  {/* Resource estimate */}
                  <div className="flex items-center gap-2 text-base font-medium text-teacher-ink mb-4">
                    <Zap className="w-5 h-5 text-teacher-gold shrink-0" />
                    {plan.resourceEstimate}
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.slice(0, isPopular || isPremium ? 4 : 3).map((f, j) => (
                      <li key={j} className="flex items-start gap-2 text-[0.938rem] text-teacher-ink-light leading-snug">
                        <Check className={`w-5 h-5 mt-0.5 shrink-0 ${isPopular ? 'text-teacher-gold' : 'text-teacher-sage'}`} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  {config.ctaStyle === 'gold' ? (
                    <button className="w-full py-3.5 px-4 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base">
                      Get Started
                    </button>
                  ) : (
                    <button className="w-full py-3.5 px-4 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-semibold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_4px_0_#1E4035] hover:shadow-[0_2px_0_#1E4035] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base">
                      View Details
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          WEEKLY BOX — Standalone callout
      ═══════════════════════════════════════════════════════════════════════ */}
      {weeklyBox && (
        <section className="bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            <motion.div
              className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Repeat className="w-8 h-8 text-white" />
              </div>

              {/* Text */}
              <div className="flex-1">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-white mb-1">
                  Prefer Fresh Materials Weekly?
                </h3>
                <p className="text-white/80 text-base sm:text-lg">
                  {weeklyBox.resourceEstimate} delivered every Sunday — adapts to your curriculum progress. Cancel anytime.
                </p>
              </div>

              {/* Price + CTA */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <div className="text-center">
                  <span className="text-4xl font-bold text-white">
                    ${(weeklyBox.priceCents / 100).toFixed(0)}
                  </span>
                  <span className="text-white/70 text-base">/mo</span>
                </div>
                <button
                  onClick={() => navigate(buildPath(`/teacher/store/${weeklyBox.id}`))}
                  className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base whitespace-nowrap"
                >
                  Learn More
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          ADD-ON PACKS — Seasonal + Specialty
      ═══════════════════════════════════════════════════════════════════════ */}
      {(seasonalPacks.length > 0 || specialtyPacks.length > 0) && (
        <section className="bg-teacher-cream py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <motion.div
              className="text-center mb-10"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
                Need Something Specific?
              </h2>
              <p className="mt-3 text-base sm:text-lg text-teacher-ink-light max-w-lg mx-auto">
                Targeted packs for specific times of year or classroom needs.
              </p>
            </motion.div>

            {/* Seasonal Packs */}
            {seasonalPacks.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-teacher-terracotta" />
                  <h3 className="text-base font-bold text-teacher-ink uppercase tracking-wider">
                    Seasonal Packs
                  </h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {seasonalPacks.map((pack, i) => (
                    <ProductCard key={pack.tier} product={pack} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Specialty Packs */}
            {specialtyPacks.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-teacher-plum" />
                  <h3 className="text-base font-bold text-teacher-ink uppercase tracking-wider">
                    Specialty Packs
                  </h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {specialtyPacks.map((pack, i) => (
                    <ProductCard key={pack.tier} product={pack} index={i} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          HOW IT WORKS
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
              Here's How It Works
            </h2>
          </motion.div>

          <div className="relative">
            {/* Connecting line (desktop) */}
            <div className="hidden sm:block absolute top-6 left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-[2px] bg-teacher-chalk/10" />

            <div className="grid sm:grid-cols-3 gap-8 sm:gap-6">
              {STEPS.map((step, i) => (
                <motion.div
                  key={i}
                  className="flex flex-col items-center text-center"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                >
                  <div className="relative z-10 w-14 h-14 rounded-full bg-teacher-chalk text-white flex items-center justify-center text-xl font-bold mb-4 border-2 border-teacher-chalk-dark shadow-[0_3px_0_#1E4035]">
                    {step.num}
                  </div>
                  <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1.5">
                    {step.label}
                  </h3>
                  <p className="text-base text-teacher-ink-light leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Ask Ollie CTA */}
          <motion.div
            className="text-center mt-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <p className="text-base text-teacher-ink-light mb-3">
              Not sure which plan is right for you?
            </p>
            <button
              onClick={() => navigate(buildPath(planHelpPath))}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-teacher-chalk font-semibold rounded-xl border-2 border-teacher-ink/10 hover:border-teacher-chalk/30 hover:shadow-sm transition-all text-base"
            >
              <img
                src="/assets/images/ollie-avatar.png"
                alt=""
                className="w-6 h-6 rounded-full"
              />
              {TEACHER_AGENT_ENABLED ? 'Ask Ollie' : 'Get Help Choosing'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          FOOTER — Trust & support
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-teacher-ink py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Trust bar */}
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 mb-8 pb-8 border-b border-white/10">
            {[
              { icon: ShieldCheck, text: '30-Day Money-Back Guarantee' },
              { icon: Lock, text: 'Secure Checkout via Stripe' },
              { icon: CreditCard, text: 'One-Time Purchase — No Hidden Fees' },
            ].map((item, i) => {
              const TIcon = item.icon;
              return (
                <span key={i} className="flex items-center gap-2 text-base text-white/70">
                  <TIcon className="w-5 h-5 text-teacher-gold shrink-0" />
                  {item.text}
                </span>
              );
            })}
          </div>

          {/* Links + branding */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Left — Brand */}
            <div className="flex items-center gap-3">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie"
                className="w-8 h-8 rounded-full border-2 border-white/20"
              />
              <span className="font-heading text-base font-bold text-white">
                Orbit Learn
              </span>
            </div>

            {/* Center — Links */}
            <div className="flex items-center gap-6 text-base">
              <button
                onClick={() => navigate(buildPath('/teacher/help'))}
                className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
                Help Center
              </button>
              <button
                onClick={() => navigate(buildPath('/teacher/help'))}
                className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                Contact Support
              </button>
              <button
                onClick={() => navigate(buildPath('/teacher/billing'))}
                className="flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
              >
                <CreditCard className="w-4 h-4" />
                Billing
              </button>
            </div>

            {/* Right — Copyright */}
            <p className="text-sm text-white/40">
              &copy; {new Date().getFullYear()} Orbit Learn. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Float animation keyframes */}
      <style>{`
        @keyframes store-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
};

export default StorePage;
