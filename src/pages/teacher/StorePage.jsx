import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  Loader2, ShieldCheck, Sparkles, ArrowRight, Check, Star,
  Calendar, Zap, Repeat, BookOpen, Package, Crown,
  Users, ChevronRight, AlertCircle, ShoppingBag,
  Lock, CreditCard, Mail, HelpCircle, User,
  ChevronDown, FileText, CheckSquare, Layers,
  ClipboardList, PenTool, Home, X, Eye, MessageCircle,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import ProductCard from '../../components/teacher/store/ProductCard';
import { TEACHER_AGENT_ENABLED } from '../../constants/featureFlags';
import { useTeacherAuth } from '../../context/TeacherAuthContext';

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

// ─── How It Works steps (rewritten) ─────────────────────────────────────────
const STEPS = [
  { num: 1, label: 'Share Your Classroom Details', desc: 'Your grade level, subjects, curriculum, and student groups.' },
  { num: 2, label: 'Ollie Plans Your Materials', desc: 'Standards-aligned, differentiated for every student group. Preview the plan before committing.' },
  { num: 3, label: 'Review, Approve, Download', desc: 'Browse materials, generate on demand, download what you need. Always in control.' },
];

// ─── Resource types for "What's Inside" ─────────────────────────────────────
const RESOURCE_TYPES = [
  { icon: BookOpen, label: 'Lesson Plans', desc: 'Full structured lessons with objectives and activities' },
  { icon: ClipboardList, label: 'Warm-Ups', desc: '3-5 review questions to start each class' },
  { icon: FileText, label: 'Worksheets', desc: '8-12 practice problems with answer keys' },
  { icon: CheckSquare, label: 'Exit Tickets', desc: 'Quick 3-question end-of-class checks' },
  { icon: Star, label: 'Quizzes', desc: 'Standards-aligned formative assessments' },
  { icon: Layers, label: 'Flashcards', desc: 'Key vocabulary and concept review cards' },
  { icon: PenTool, label: 'Activities', desc: 'Hands-on group and individual tasks' },
  { icon: Home, label: 'Homework', desc: 'Independent practice with solution guides' },
];

// ─── Social proof quotes ────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    quote: "I used to spend my entire Sunday afternoon planning. Now I have differentiated materials for the whole week before breakfast.",
    name: 'Sarah M.',
    detail: '3rd Grade · Texas',
  },
  {
    quote: "The AI actually learns how I teach. By week three, the materials matched my style so well I barely needed to edit anything.",
    name: 'James R.',
    detail: '5th Grade · California',
  },
  {
    quote: "For less than the cost of one TPT bundle, I got a full semester of materials personalized to my exact classroom. Best money I've spent.",
    name: 'Priya K.',
    detail: '2nd Grade · New York',
  },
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
      setProducts(data.products || []);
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

  // ─── Smooth scroll helper ───────────────────────────────────────────────
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
      {/* ═══════════════════════════════════════════════════════════════════════
          1. STICKY HEADER
      ═══════════════════════════════════════════════════════════════════════ */}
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
            <span className="font-heading text-base sm:text-lg font-bold">Teaching Packages</span>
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
          2. EMPATHY HERO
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
            {/* Left — Empathy-first text */}
            <motion.div
              className="flex-1 text-center lg:text-left"
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-teacher-ink leading-[1.15]">
                You Didn't Sign Up to
                <br className="hidden sm:block" />
                <span className="relative inline-block">
                  <span className="relative z-10 text-teacher-chalk">Spend Sundays Planning</span>
                  <span className="absolute bottom-1 left-0 right-0 h-3 bg-teacher-gold/15 -rotate-[0.5deg] z-0 rounded-sm" />
                </span>
              </h1>

              <p className="mt-4 text-lg sm:text-xl text-teacher-ink-light max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Differentiated lesson plans, warm-ups, worksheets, quizzes, exit tickets — for every student group, every subject, every week. What if it was already done for you?
              </p>

              {/* Soft CTA — scroll to How It Works */}
              <div className="mt-8">
                <button
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-semibold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_4px_0_#1E4035] hover:shadow-[0_2px_0_#1E4035] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base"
                >
                  See How It Works
                  <ChevronDown className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            {/* Right — Floating material-type icons */}
            <motion.div
              className="relative shrink-0"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6, ease: 'easeOut' }}
            >
              <div className="relative w-44 h-44 sm:w-56 sm:h-56 flex items-center justify-center">
                {/* Central glow */}
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-teacher-chalk/10 to-teacher-gold/10 blur-xl" />

                {/* Floating icons */}
                <div
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-teacher-ink/8 shadow-md flex items-center justify-center"
                  style={{ animation: 'store-float 4s ease-in-out infinite' }}
                >
                  <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-teacher-chalk" />
                </div>
                <div
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-teacher-ink/8 shadow-md flex items-center justify-center"
                  style={{ animation: 'store-float 4.5s ease-in-out infinite 0.5s' }}
                >
                  <CheckSquare className="w-6 h-6 sm:w-7 sm:h-7 text-teacher-sage" />
                </div>
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-teacher-ink/8 shadow-md flex items-center justify-center"
                  style={{ animation: 'store-float 3.5s ease-in-out infinite 1s' }}
                >
                  <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-teacher-terracotta" />
                </div>
                <div
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-teacher-ink/8 shadow-md flex items-center justify-center"
                  style={{ animation: 'store-float 5s ease-in-out infinite 1.5s' }}
                >
                  <Layers className="w-6 h-6 sm:w-7 sm:h-7 text-teacher-plum" />
                </div>

                {/* Small accent dots */}
                <div
                  className="absolute top-4 right-2 w-8 h-8 rounded-full bg-teacher-gold/15 flex items-center justify-center"
                  style={{ animation: 'store-float 3s ease-in-out infinite 0.3s' }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-teacher-gold" />
                </div>
                <div
                  className="absolute bottom-4 left-2 w-7 h-7 rounded-full bg-teacher-chalk/10 flex items-center justify-center"
                  style={{ animation: 'store-float 3.8s ease-in-out infinite 0.8s' }}
                >
                  <Star className="w-3 h-3 text-teacher-chalk" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          3. VALUE PROPOSITION — 3 stat cards
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { stat: '10+', unit: 'hours', label: 'Saved per week', detail: 'Stop building materials from scratch every Sunday' },
              { stat: '3-4', unit: 'versions', label: 'Auto-differentiated', detail: 'Above grade, on level, below grade, and ELL scaffolded' },
              { stat: '6', unit: 'curricula', label: 'Deeply supported', detail: 'Common Core, British NC, IB PYP, CBSE, ICSE, Arabic MOE' },
            ].map((item, i) => (
              <motion.div
                key={i}
                className="text-center p-6 sm:p-8 rounded-2xl border-2 border-teacher-ink/8 bg-white"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                <div className="font-heading text-4xl sm:text-5xl font-bold text-teacher-chalk">
                  {item.stat}
                </div>
                <div className="text-base font-semibold text-teacher-ink mt-1">{item.unit}</div>
                <div className="text-sm font-bold text-teacher-ink uppercase tracking-wider mt-3 mb-2">
                  {item.label}
                </div>
                <p className="text-sm text-teacher-ink-light leading-relaxed">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. WHAT'S INSIDE — 8 resource types + differentiation callout
      ═══════════════════════════════════════════════════════════════════════ */}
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
              What's Inside Every Package
            </h2>
            <p className="mt-3 text-base sm:text-lg text-teacher-ink-light max-w-lg mx-auto">
              Eight resource types, generated fresh for your classroom each week.
            </p>
          </motion.div>

          {/* Resource types grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {RESOURCE_TYPES.map((rt, i) => {
              const RIcon = rt.icon;
              return (
                <motion.div
                  key={i}
                  className="bg-white rounded-2xl border-2 border-teacher-ink/8 p-5 text-center hover:shadow-md hover:-translate-y-0.5 transition-all"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                >
                  <div className="w-12 h-12 mx-auto rounded-xl bg-teacher-chalk/8 flex items-center justify-center mb-3">
                    <RIcon className="w-6 h-6 text-teacher-chalk" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-teacher-ink mb-1">{rt.label}</h3>
                  <p className="text-sm text-teacher-ink-light leading-snug">{rt.desc}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Differentiation callout */}
          <motion.div
            className="mt-8 bg-white rounded-2xl border-2 border-teacher-chalk/15 p-6 sm:p-8"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <div className="flex flex-col sm:flex-row items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-teacher-chalk/10 flex items-center justify-center shrink-0">
                <Users className="w-7 h-7 text-teacher-chalk" />
              </div>
              <div className="text-center sm:text-left flex-1">
                <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1">
                  Every Resource, Differentiated Automatically
                </h3>
                <p className="text-base text-teacher-ink-light">
                  Each material comes in up to 4 versions matched to your student groups.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {['Above Grade', 'On Level', 'Below Grade', 'ELL Scaffolded'].map((level, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-full text-sm font-medium border border-teacher-ink/10 bg-teacher-cream text-teacher-ink"
                  >
                    {level}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. HOW IT WORKS — moved up, rewritten
      ═══════════════════════════════════════════════════════════════════════ */}
      <section id="how-it-works" className="bg-white py-12 sm:py-16 scroll-mt-16">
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

          {/* Ollie avatar contextualized */}
          <motion.div
            className="flex justify-center mt-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <div className="flex items-center gap-4 px-6 py-4 bg-teacher-cream rounded-2xl border-2 border-teacher-ink/8">
              <img
                src="/assets/images/ollie-avatar.png"
                alt="Ollie — your AI teaching assistant"
                className="w-14 h-14 rounded-full border-2 border-white shadow-md"
              />
              <div className="text-left">
                <p className="font-heading text-base font-bold text-teacher-ink">Meet Ollie</p>
                <p className="text-sm text-teacher-ink-light">
                  Your AI teaching assistant. Ollie learns your style and improves with every package.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. BEFORE / AFTER
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-teacher-cream py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
              Planning Shouldn't Feel Like a Second Job
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Before */}
            <motion.div
              className="bg-white rounded-2xl border-2 border-teacher-coral/20 p-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <h3 className="font-heading text-lg font-bold text-teacher-coral mb-4">Without Ollie</h3>
              <ul className="space-y-3">
                {[
                  'Hours searching for resources online',
                  'Same worksheet for every student level',
                  'Midnight scrambles before observation days',
                  'Starting from scratch each week',
                  'Guessing which standards you\'ve covered',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[0.938rem] text-teacher-ink-light leading-snug">
                    <X className="w-5 h-5 mt-0.5 shrink-0 text-teacher-coral" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* After */}
            <motion.div
              className="bg-white rounded-2xl border-2 border-teacher-sage/30 p-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={1}
              variants={fadeUp}
            >
              <h3 className="font-heading text-lg font-bold text-teacher-sage mb-4">With Ollie</h3>
              <ul className="space-y-3">
                {[
                  'Complete packages ready before Monday',
                  'Auto-differentiated for every student group',
                  'Personalized to your curriculum and standards',
                  'Materials that match your teaching style',
                  'Ollie improves with every package you review',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-[0.938rem] text-teacher-ink-light leading-snug">
                    <Check className="w-5 h-5 mt-0.5 shrink-0 text-teacher-sage" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. SOCIAL PROOF — 3 teacher quote cards
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-teacher-paper py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <motion.div
            className="text-center mb-10"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-teacher-ink">
              Teachers Are Loving It
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={i}
                className="bg-white rounded-2xl border-2 border-teacher-ink/8 p-6 flex flex-col"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-teacher-gold fill-teacher-gold" />
                  ))}
                </div>

                {/* Quote */}
                <p className="text-[0.938rem] text-teacher-ink-light leading-relaxed italic flex-1">
                  "{t.quote}"
                </p>

                {/* Attribution */}
                <div className="mt-4 pt-4 border-t border-teacher-ink/5">
                  <p className="text-sm font-bold text-teacher-ink">{t.name}</p>
                  <p className="text-sm text-teacher-ink-light">{t.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          8. CORE PLANS — Pricing (moved down)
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
              Choose Your Coverage
            </h2>
            <p className="mt-3 text-base sm:text-lg text-teacher-ink-light max-w-lg mx-auto">
              Every plan is a one-time purchase. No subscriptions, no hidden fees. Pick the coverage that fits your school year.
            </p>
          </motion.div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-base text-red-700 mb-8 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* Core plan cards — unchanged */}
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
          9. WEEKLY BOX — unchanged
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
          10. ADD-ON PACKS — unchanged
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
          11. GUARANTEE & TRUST — 3 trust cards
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-teacher-cream py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { icon: ShieldCheck, title: '30-Day Money-Back Guarantee', desc: 'Not happy with your materials? Full refund, no questions asked.' },
              { icon: Eye, title: 'Preview Before You Buy', desc: 'See your full material plan — titles, descriptions, and standards — before checkout.' },
              { icon: Lock, title: 'Secure Checkout', desc: 'Payments processed securely via Stripe. Your data is always protected.' },
            ].map((item, i) => {
              const TIcon = item.icon;
              return (
                <motion.div
                  key={i}
                  className="text-center bg-white rounded-2xl border-2 border-teacher-ink/8 p-6"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i}
                  variants={fadeUp}
                >
                  <div className="w-12 h-12 mx-auto rounded-xl bg-teacher-gold/10 flex items-center justify-center mb-3">
                    <TIcon className="w-6 h-6 text-teacher-gold" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-teacher-ink mb-1">{item.title}</h3>
                  <p className="text-sm text-teacher-ink-light leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          12. ASK OLLIE CTA — standalone
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <img
              src="/assets/images/ollie-avatar.png"
              alt="Ollie"
              className="w-20 h-20 rounded-full border-4 border-white shadow-lg mx-auto mb-5"
            />
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-teacher-ink mb-2">
              Not sure which package fits your classroom?
            </h2>
            <p className="text-base sm:text-lg text-teacher-ink-light mb-6 max-w-md mx-auto">
              Ask Ollie. Describe your grade, subjects, and goals — and Ollie will recommend the best plan for you.
            </p>
            <button
              onClick={() => navigate(buildPath(planHelpPath))}
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-lg"
            >
              <MessageCircle className="w-5 h-5" />
              Chat with Ollie
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          13. FOOTER — simplified (trust items moved to section 11)
      ═══════════════════════════════════════════════════════════════════════ */}
      <footer className="bg-teacher-ink py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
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
