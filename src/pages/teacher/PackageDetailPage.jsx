import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Loader2, Eye, Zap, Lock,
  Calendar, Package, Sparkles, Check, Shield,
  BookOpen, Sun, FileText, CheckSquare, ClipboardCheck, Layers, Puzzle, Home,
  Target, MessageSquare, FileBarChart, Repeat, GraduationCap, Brain, TrendingUp,
  Users, ArrowRight, Star, Crown, ShieldCheck,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import { agentAPI } from '../../services/api/agentAPI';
import PackageConfigModal from '../../components/teacher/store/PackageConfigModal';
import { trackViewItem, trackBeginCheckout } from '../../utils/dtcAnalytics';

// ─── Resource types with descriptions ────────────────────────────────────────
const ALL_RESOURCE_TYPES = {
  'Lesson Plans': { icon: BookOpen, desc: 'Full-length, scaffolded lessons aligned to your standards', color: '#2D5A4A' },
  'Warm-Ups': { icon: Sun, desc: '5-minute bell ringer activities to start class', color: '#D4A853' },
  'Worksheets': { icon: FileText, desc: 'Practice & reinforcement exercises', color: '#3B82F6' },
  'Exit Tickets': { icon: CheckSquare, desc: 'Quick formative assessments to check understanding', color: '#7B5EA7' },
  'Quizzes': { icon: ClipboardCheck, desc: 'Standards-aligned assessments with answer keys', color: '#C75B39' },
  'Flashcards': { icon: Layers, desc: 'Study & review card sets', color: '#7BAE7F' },
  'Activities': { icon: Puzzle, desc: 'Hands-on engagement activities', color: '#E07B6B' },
  'Homework': { icon: Home, desc: 'Take-home practice assignments', color: '#1E2A3A' },
  'Sub Plans': { icon: Shield, desc: 'Complete substitute teacher plans with step-by-step instructions', color: '#2D5A4A' },
  'IEP Goals': { icon: Target, desc: 'Measurable IEP goals with progress monitoring tools', color: '#7B5EA7' },
  'Assessments': { icon: ClipboardCheck, desc: 'Pre-tests, unit tests, and cumulative exams with keys', color: '#C75B39' },
  'Communications': { icon: MessageSquare, desc: 'Newsletters, conference materials, and report comments', color: '#D4A853' },
  'Study Guides': { icon: FileBarChart, desc: 'Comprehensive review and study materials', color: '#3B82F6' },
  'Reviews': { icon: FileText, desc: 'Year-end review and reflection materials', color: '#7BAE7F' },
  'Practice Tests': { icon: ClipboardCheck, desc: 'Full-length practice exams mimicking real tests', color: '#C75B39' },
  'Ice-Breakers': { icon: Puzzle, desc: 'Getting-to-know-you activities for the first weeks', color: '#E07B6B' },
  'Summer Packets': { icon: Home, desc: 'Take-home packets to keep students learning over summer', color: '#1E2A3A' },
  'Report Comments': { icon: MessageSquare, desc: 'Report card comment templates for every subject', color: '#D4A853' },
  'Conference Materials': { icon: Users, desc: 'Parent-teacher conference preparation materials', color: '#2D5A4A' },
  'Progress Monitoring': { icon: TrendingUp, desc: 'Data sheets and tracking tools for student progress', color: '#7BAE7F' },
};

// ─── Resource types per package tier ─────────────────────────────────────────
const PACKAGE_RESOURCE_TYPES = {
  STARTER: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Exit Tickets', 'Quizzes', 'Flashcards', 'Activities', 'Homework'],
  SEMESTER: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Exit Tickets', 'Quizzes', 'Flashcards', 'Activities', 'Homework'],
  YEAR_ROUND: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Exit Tickets', 'Quizzes', 'Flashcards', 'Activities', 'Homework'],
  FOUNDING_TEACHER: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Exit Tickets', 'Quizzes', 'Flashcards', 'Activities', 'Homework'],
  WEEKLY_BOX: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Exit Tickets', 'Quizzes', 'Flashcards', 'Activities', 'Homework'],
  BACK_TO_SCHOOL: ['Lesson Plans', 'Warm-Ups', 'Worksheets', 'Activities', 'Ice-Breakers'],
  TEST_PREP: ['Quizzes', 'Practice Tests', 'Study Guides', 'Worksheets'],
  END_OF_YEAR: ['Reviews', 'Report Comments', 'Summer Packets', 'Worksheets'],
  SUB_PLAN_VAULT: ['Sub Plans'],
  IEP_GOAL_BANK: ['IEP Goals', 'Progress Monitoring'],
  ASSESSMENT_ARSENAL: ['Quizzes', 'Assessments'],
  PARENT_COMM_KIT: ['Communications', 'Conference Materials', 'Report Comments'],
};

// ─── Differentiation levels ──────────────────────────────────────────────────
const DIFF_LEVELS = [
  { label: 'Above Grade', color: '#7B5EA7', bg: '#7B5EA715' },
  { label: 'On Level', color: '#2D5A4A', bg: '#2D5A4A15' },
  { label: 'Below Grade', color: '#D4A853', bg: '#D4A85315' },
  { label: 'ELL Scaffolded', color: '#C75B39', bg: '#C75B3915' },
];

// ─── Tier hero config ────────────────────────────────────────────────────────
const TIER_HERO = {
  STARTER: { accent: '#2D5A4A', icon: Package },
  SEMESTER: { accent: '#3D7A6A', icon: BookOpen },
  YEAR_ROUND: { accent: '#D4A853', icon: Star },
  FOUNDING_TEACHER: { accent: '#7B5EA7', icon: Crown },
  WEEKLY_BOX: { accent: '#C75B39', icon: Repeat },
  BACK_TO_SCHOOL: { accent: '#D4A853', icon: Sun },
  TEST_PREP: { accent: '#C75B39', icon: ClipboardCheck },
  END_OF_YEAR: { accent: '#7BAE7F', icon: Calendar },
  SUB_PLAN_VAULT: { accent: '#2D5A4A', icon: Shield },
  IEP_GOAL_BANK: { accent: '#7B5EA7', icon: Target },
  ASSESSMENT_ARSENAL: { accent: '#C75B39', icon: FileBarChart },
  PARENT_COMM_KIT: { accent: '#D4A853', icon: MessageSquare },
};

// ─── Category & delivery labels ──────────────────────────────────────────────
const CATEGORY_LABELS = {
  CORE: { label: 'Core', color: 'bg-teacher-chalk/10 text-teacher-chalk' },
  WEEKLY_BOX: { label: 'Recurring', color: 'bg-teacher-terracotta/10 text-teacher-terracotta' },
  SEASONAL: { label: 'Seasonal', color: 'bg-teacher-gold/10 text-teacher-gold' },
  SPECIALTY: { label: 'Specialty', color: 'bg-teacher-plum/10 text-teacher-plum' },
};

const DELIVERY_LABELS = {
  INSTANT: 'Instant Delivery',
  PROGRESSIVE: 'Progressive Delivery',
  RECURRING: 'Weekly Delivery',
};

// ─── Animation ───────────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: 'easeOut' },
  }),
};

const PackageDetailPage = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [product, setProduct] = useState(null);
  const [samples, setSamples] = useState([]);
  const [agentData, setAgentData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProduct();
    loadAgentData();
  }, [packageId]);

  const loadProduct = async () => {
    try {
      const tier = packageId.toUpperCase().replace(/-/g, '_');
      const res = await storeAPI.getProduct(tier);
      const loadedProduct = res?.data ?? res;
      setProduct(loadedProduct);
      trackViewItem(loadedProduct);

      storeAPI.getProductSamples(tier).then(samplesRes => {
        setSamples((samplesRes?.data ?? samplesRes) || []);
      }).catch(() => {});
    } catch (err) {
      setError('Product not found');
    } finally {
      setIsLoading(false);
    }
  };

  const loadAgentData = async () => {
    try {
      const res = await agentAPI.getAgent();
      setAgentData(res?.data?.data ?? res?.data ?? res);
    } catch {
      // Agent not set up — modal will show onboarding CTA
    }
  };

  const handleBuyNow = () => {
    setShowConfigModal(true);
  };

  const handleCheckout = async (config) => {
    setIsCheckingOut(true);
    trackBeginCheckout(product);
    try {
      const res = await storeAPI.createCheckout({
        tier: product.tier,
        config,
        successUrl: `${window.location.origin}${buildPath('/teacher/store/success')}`,
        cancelUrl: window.location.href,
      });
      const data = res?.data ?? res;
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err) {
      setError(err?.message || 'Checkout failed. Please try again.');
      setIsCheckingOut(false);
    }
  };

  // ─── Loading ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
        <p className="text-base text-teacher-ink-light">Loading package details...</p>
      </div>
    );
  }

  // ─── Not Found ──────────────────────────────────────────────────────────
  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Package className="w-12 h-12 text-teacher-ink/15 mx-auto mb-4" />
        <p className="text-lg text-teacher-ink-light mb-4">{error || 'Product not found'}</p>
        <button
          onClick={() => navigate(buildPath('/teacher/store'))}
          className="inline-flex items-center gap-2 text-teacher-chalk hover:underline text-base font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </button>
      </div>
    );
  }

  const priceLabel = product.isRecurring
    ? `$${(product.priceCents / 100).toFixed(0)}/mo`
    : `$${(product.priceCents / 100).toFixed(0)}`;

  const catBadge = CATEGORY_LABELS[product.category] || CATEGORY_LABELS.CORE;
  const delLabel = DELIVERY_LABELS[product.deliveryType] || 'Instant Delivery';
  const tierHero = TIER_HERO[product.tier] || TIER_HERO.STARTER;
  const HeroIcon = tierHero.icon;
  const resourceTypes = PACKAGE_RESOURCE_TYPES[product.tier] || [];
  const resourceCount = resourceTypes.length;

  return (
    <div className="min-h-screen bg-teacher-cream">
      {/* ═══════════════════════════════════════════════════════════════════
          HERO — Tier-colored gradient with product info
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden">
        {/* Tier gradient background */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${tierHero.accent}10 0%, ${tierHero.accent}05 40%, #FDF8F3 100%)`,
          }}
        />
        {/* Decorative blob */}
        <div
          className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl opacity-[0.08]"
          style={{ backgroundColor: tierHero.accent }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-8">
          {/* Back */}
          <button
            onClick={() => navigate(buildPath('/teacher/store'))}
            className="flex items-center gap-2 text-base text-teacher-ink-light hover:text-teacher-chalk mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Store
          </button>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            {/* Badges */}
            <div className="flex items-center gap-2 mb-4">
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${catBadge.color}`}>
                {catBadge.label}
              </span>
              <span className="px-3 py-1 text-sm font-semibold rounded-full bg-teacher-ink/5 text-teacher-ink-light">
                {delLabel}
              </span>
            </div>

            {/* Title + icon */}
            <div className="flex items-start gap-4 mb-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-2"
                style={{
                  backgroundColor: `${tierHero.accent}12`,
                  borderColor: `${tierHero.accent}25`,
                }}
              >
                <HeroIcon className="w-7 h-7" style={{ color: tierHero.accent }} />
              </div>
              <div>
                <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-teacher-ink mb-2">
                  {product.name}
                </h1>
                <p className="text-lg text-teacher-ink-light leading-relaxed max-w-2xl">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="flex flex-wrap items-center gap-3 text-base">
              <span className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border-2 border-teacher-ink/5 text-teacher-chalk font-semibold">
                <Zap className="w-5 h-5 text-teacher-gold" />
                {product.resourceEstimate}
              </span>
              {product.totalWeeks > 0 && (
                <span className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border-2 border-teacher-ink/5 text-teacher-chalk font-semibold">
                  <Calendar className="w-5 h-5" />
                  {product.totalWeeks} weeks
                </span>
              )}
              <span className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border-2 border-teacher-ink/5 text-teacher-chalk font-semibold">
                <Package className="w-5 h-5" />
                {resourceCount} resource type{resourceCount !== 1 ? 's' : ''}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          BODY — Two-column layout
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid lg:grid-cols-3 gap-8 -mt-2">
          {/* ─── Left — Product Details ──────────────────────────────── */}
          <div className="lg:col-span-2 space-y-8">

            {/* A. What's Inside */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <h2 className="font-heading text-2xl font-bold text-teacher-ink mb-5">
                What's Inside This Package
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {resourceTypes.map(name => {
                  const rt = ALL_RESOURCE_TYPES[name];
                  if (!rt) return null;
                  const Icon = rt.icon;
                  return (
                    <div
                      key={name}
                      className="flex items-start gap-3 p-4 rounded-xl bg-white border-2 border-teacher-ink/5 hover:border-teacher-chalk/15 transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${rt.color}12` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: rt.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-semibold text-base text-teacher-ink">{name}</span>
                          <span className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-teacher-sage/15 text-teacher-sage">
                            Differentiated
                          </span>
                        </div>
                        <p className="text-sm text-teacher-ink-light">{rt.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* B. How Delivery Works */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={1}
              variants={fadeUp}
            >
              <h2 className="font-heading text-2xl font-bold text-teacher-ink mb-5">
                How Delivery Works
              </h2>
              <div className="bg-gradient-to-br from-teacher-gold/5 via-white to-teacher-chalk/5 border-2 border-teacher-ink/5 rounded-2xl p-6">
                {product.deliveryType === 'INSTANT' && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-teacher-gold/15 flex items-center justify-center shrink-0">
                      <Zap className="w-6 h-6 text-teacher-gold" />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1.5">Instant Delivery</h3>
                      <p className="text-base text-teacher-ink-light leading-relaxed">
                        All materials are generated within minutes of purchase. Once Ollie knows your classroom details, everything is created and ready to download right away.
                      </p>
                    </div>
                  </div>
                )}

                {product.deliveryType === 'PROGRESSIVE' && (
                  <div className="space-y-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-teacher-chalk/10 flex items-center justify-center shrink-0">
                        <Calendar className="w-6 h-6 text-teacher-chalk" />
                      </div>
                      <div>
                        <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1.5">Progressive Weekly Delivery</h3>
                        <p className="text-base text-teacher-ink-light leading-relaxed">
                          Your materials arrive in waves, keeping content fresh and aligned with your curriculum pacing.
                        </p>
                      </div>
                    </div>
                    {/* Visual timeline */}
                    <div className="flex items-start gap-3 ml-2">
                      <div className="flex flex-col items-center">
                        <div className="w-4 h-4 rounded-full bg-teacher-chalk border-2 border-teacher-chalk-dark" />
                        <div className="w-0.5 h-14 bg-gradient-to-b from-teacher-chalk/40 to-teacher-gold/40" />
                        <div className="w-4 h-4 rounded-full bg-teacher-gold border-2 border-teacher-gold-dark" />
                      </div>
                      <div className="space-y-7 pt-0">
                        <div>
                          <span className="text-base font-bold text-teacher-chalk">Week 1 — Initial Batch</span>
                          <p className="text-sm text-teacher-ink-light mt-0.5">
                            First {product.tier === 'YEAR_ROUND' || product.tier === 'FOUNDING_TEACHER' ? '6' : '4'} weeks of materials generated instantly after purchase.
                          </p>
                        </div>
                        <div>
                          <span className="text-base font-bold text-teacher-gold">Weeks {product.tier === 'YEAR_ROUND' || product.tier === 'FOUNDING_TEACHER' ? '7' : '5'}-{product.totalWeeks} — Weekly Drops</span>
                          <p className="text-sm text-teacher-ink-light mt-0.5">
                            New materials delivered every Sunday evening, adapting to your curriculum progress.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {product.deliveryType === 'RECURRING' && (
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-teacher-terracotta/10 flex items-center justify-center shrink-0">
                      <Repeat className="w-6 h-6 text-teacher-terracotta" />
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-bold text-teacher-ink mb-1.5">Fresh Content Every Week</h3>
                      <p className="text-base text-teacher-ink-light leading-relaxed">
                        New materials are delivered every Sunday evening, automatically adapting to your curriculum progress and teaching pace. Cancel anytime.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* C. Differentiation */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={2}
              variants={fadeUp}
            >
              <h2 className="font-heading text-2xl font-bold text-teacher-ink mb-5">
                Auto-Differentiated for Every Learner
              </h2>
              <div className="bg-gradient-to-r from-teacher-chalk/5 via-teacher-gold/5 to-teacher-sage/5 rounded-2xl border-2 border-teacher-ink/5 p-6">
                <p className="text-base text-teacher-ink-light mb-5 leading-relaxed">
                  Every resource comes in 3-4 versions tailored to your classroom's student groups. No extra work required — differentiation happens automatically.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {DIFF_LEVELS.map((level, i) => (
                    <div key={level.label} className="flex items-center gap-2">
                      {i > 0 && <ArrowRight className="w-4 h-4 text-teacher-ink-light/30 hidden sm:block" />}
                      <span
                        className="px-3.5 py-2 rounded-xl border-2 border-black/8 text-base font-bold"
                        style={{ backgroundColor: level.bg, color: level.color }}
                      >
                        {level.label}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-teacher-ink-light mt-4">
                  Versions are based on your classroom's student groups set up during onboarding.
                </p>
              </div>
            </motion.div>

            {/* D. Personalized by Ollie */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              custom={3}
              variants={fadeUp}
            >
              <h2 className="font-heading text-2xl font-bold text-teacher-ink mb-5">
                Personalized by Ollie
              </h2>

              {/* Ollie callout */}
              <div className="flex items-start gap-4 mb-5 p-5 rounded-2xl bg-teacher-chalk/5 border-2 border-teacher-chalk/10">
                <img
                  src="/assets/images/ollie-avatar.png"
                  alt="Ollie"
                  className="w-12 h-12 rounded-full border-2 border-teacher-chalk/20 shadow-sm shrink-0"
                />
                <div>
                  <p className="text-base text-teacher-ink leading-relaxed">
                    <span className="font-bold">"I'll personalize every resource for your classroom."</span>{' '}
                    Your grade level, subject standards, pacing guide, and student groups all shape the materials I create.
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { icon: GraduationCap, title: 'Knows Your Curriculum', desc: 'Aligned to your specific standards and pacing guide', color: '#2D5A4A' },
                  { icon: Brain, title: 'Matches Your Style', desc: 'Learns from your feedback — approve, edit, or regenerate', color: '#7B5EA7' },
                  { icon: TrendingUp, title: 'Adapts Over Time', desc: 'Materials improve with every signal you send', color: '#D4A853' },
                ].map(card => {
                  const CIcon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="p-5 rounded-xl bg-white border-2 border-teacher-ink/5 hover:border-teacher-chalk/15 transition-colors"
                    >
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center mb-3"
                        style={{ backgroundColor: `${card.color}12` }}
                      >
                        <CIcon className="w-5 h-5" style={{ color: card.color }} />
                      </div>
                      <h3 className="font-semibold text-base text-teacher-ink mb-1">{card.title}</h3>
                      <p className="text-sm text-teacher-ink-light">{card.desc}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            {/* E. Sample Materials */}
            {samples.length > 0 && (
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={4}
                variants={fadeUp}
              >
                <h2 className="font-heading text-2xl font-bold text-teacher-ink mb-2">
                  Sample Materials
                </h2>
                <p className="text-base text-teacher-ink-light mb-5">
                  These samples are personalized for YOUR classroom setup.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {samples.map((sample, i) => {
                    const sampleRT = ALL_RESOURCE_TYPES[sample.type];
                    const SIcon = sampleRT?.icon || FileText;
                    const sColor = sampleRT?.color || '#2D5A4A';
                    return (
                      <div key={i} className="p-4 rounded-xl border-2 border-teacher-ink/5 bg-white">
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${sColor}12` }}
                          >
                            <SIcon className="w-4 h-4" style={{ color: sColor }} />
                          </div>
                          <span
                            className="px-2 py-0.5 text-sm font-semibold rounded-lg"
                            style={{ backgroundColor: `${sColor}12`, color: sColor }}
                          >
                            {sample.type}
                          </span>
                          {sample.subject && (
                            <span className="text-sm text-teacher-ink-light">{sample.subject}</span>
                          )}
                        </div>
                        <h4 className="font-semibold text-base text-teacher-ink">{sample.title}</h4>
                        <p className="text-sm text-teacher-ink-light mt-1">{sample.description}</p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </div>

          {/* ─── Right — Sticky Purchase Card ──────────────────────────── */}
          <div className="lg:col-span-1">
            <motion.div
              className="sticky top-24"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <div className="bg-white rounded-2xl border-2 border-teacher-ink/8 shadow-lg overflow-hidden">
                {/* Accent top bar */}
                <div className="h-1.5" style={{ backgroundColor: tierHero.accent }} />

                <div className="p-6 space-y-5">
                  {/* Price */}
                  <div className="text-center">
                    <div className="text-5xl font-bold text-teacher-ink mb-1">{priceLabel}</div>
                    <p className="text-base text-teacher-ink-light">
                      {product.isRecurring ? 'Billed monthly, cancel anytime' : 'One-time purchase'}
                    </p>
                  </div>

                  {/* Summary stats */}
                  <div className="space-y-3 text-base">
                    <div className="flex items-center gap-3 text-teacher-ink-light">
                      <Zap className="w-5 h-5 text-teacher-gold shrink-0" />
                      {product.resourceEstimate}
                    </div>
                    {product.totalWeeks > 0 && (
                      <div className="flex items-center gap-3 text-teacher-ink-light">
                        <Calendar className="w-5 h-5 text-teacher-chalk shrink-0" />
                        {product.totalWeeks} weeks of content
                      </div>
                    )}
                    <div className="flex items-center gap-3 text-teacher-ink-light">
                      <Package className="w-5 h-5 text-teacher-chalk shrink-0" />
                      {resourceCount} resource type{resourceCount !== 1 ? 's' : ''}, differentiated
                    </div>
                  </div>

                  {/* Features */}
                  {product.features && product.features.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-teacher-ink/5">
                      {product.features.slice(0, 5).map((feat, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-sm text-teacher-ink">
                          <Check className="w-4 h-4 text-teacher-sage shrink-0 mt-0.5" />
                          {feat}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div className="text-base text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>
                  )}

                  {/* CTA */}
                  <button
                    onClick={handleBuyNow}
                    className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-2xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-lg"
                  >
                    <Eye className="w-5 h-5" />
                    Preview Materials — {priceLabel}
                  </button>

                  {/* Trust signals */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-center gap-2 text-sm text-teacher-ink-light">
                      <ShieldCheck className="w-4 h-4 text-teacher-sage" />
                      30-day satisfaction guarantee
                    </div>
                    <div className="flex items-center justify-center gap-2 text-sm text-teacher-ink-light">
                      <Lock className="w-4 h-4 text-teacher-ink-light" />
                      Secure checkout by Stripe
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Config Modal */}
      {showConfigModal && (
        <PackageConfigModal
          product={product}
          agentData={agentData}
          onClose={() => setShowConfigModal(false)}
          onConfirm={handleCheckout}
          isLoading={isCheckingOut}
        />
      )}
    </div>
  );
};

export default PackageDetailPage;
