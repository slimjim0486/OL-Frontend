import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Loader2, ShoppingBag, Eye, Zap, Lock,
  Clock, Calendar, Package, Sparkles, Check, Shield,
  BookOpen, Sun, FileText, CheckSquare, ClipboardCheck, Layers, Puzzle, Home,
  Target, MessageSquare, FileBarChart, Repeat, GraduationCap, Brain, TrendingUp,
  Users, ArrowRight,
} from 'lucide-react';
import { storeAPI } from '../../services/api/storeAPI';
import PackageConfigModal from '../../components/teacher/store/PackageConfigModal';

// ─── Resource types with full descriptions ─────────────────────────────────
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

// ─── Resource types per package tier ───────────────────────────────────────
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

// ─── Differentiation levels ────────────────────────────────────────────────
const DIFF_LEVELS = [
  { label: 'Above Grade', color: '#7B5EA7', bg: '#7B5EA715' },
  { label: 'On Level', color: '#2D5A4A', bg: '#2D5A4A15' },
  { label: 'Below Grade', color: '#D4A853', bg: '#D4A85315' },
  { label: 'ELL Scaffolded', color: '#C75B39', bg: '#C75B3915' },
];

// ─── Category badge styling ────────────────────────────────────────────────
const CATEGORY_LABELS = {
  CORE: { label: 'Core', color: 'bg-teacher-chalk/10 text-teacher-chalk' },
  WEEKLY_BOX: { label: 'Recurring', color: 'bg-purple-50 text-purple-700' },
  SEASONAL: { label: 'Seasonal', color: 'bg-orange-50 text-orange-700' },
  SPECIALTY: { label: 'Specialty', color: 'bg-blue-50 text-blue-700' },
};

const DELIVERY_BADGES = {
  INSTANT: { label: 'Instant', color: 'bg-teacher-gold/10 text-teacher-gold' },
  PROGRESSIVE: { label: 'Progressive', color: 'bg-teacher-chalk/10 text-teacher-chalk' },
  RECURRING: { label: 'Weekly', color: 'bg-purple-50 text-purple-700' },
};

const PackageDetailPage = () => {
  const { packageId } = useParams();
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [product, setProduct] = useState(null);
  const [samples, setSamples] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadProduct();
  }, [packageId]);

  const loadProduct = async () => {
    try {
      const tier = packageId.toUpperCase().replace(/-/g, '_');
      const res = await storeAPI.getProduct(tier);
      setProduct(res?.data ?? res);

      storeAPI.getProductSamples(tier).then(samplesRes => {
        setSamples((samplesRes?.data ?? samplesRes) || []);
      }).catch(() => {});
    } catch (err) {
      setError('Product not found');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuyNow = () => {
    setShowConfigModal(true);
  };

  const handleCheckout = async (config) => {
    setIsCheckingOut(true);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-teacher-chalk animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-teacher-ink-light">{error || 'Product not found'}</p>
        <button
          onClick={() => navigate(buildPath('/teacher/store'))}
          className="mt-4 text-teacher-chalk hover:underline text-sm font-semibold"
        >
          Back to Store
        </button>
      </div>
    );
  }

  const priceLabel = product.isRecurring
    ? `$${(product.priceCents / 100).toFixed(0)}/mo`
    : `$${(product.priceCents / 100).toFixed(0)}`;

  const catBadge = CATEGORY_LABELS[product.category] || CATEGORY_LABELS.CORE;
  const delBadge = DELIVERY_BADGES[product.deliveryType] || DELIVERY_BADGES.INSTANT;

  const resourceTypes = PACKAGE_RESOURCE_TYPES[product.tier] || [];
  const resourceCount = resourceTypes.length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Back */}
      <button
        onClick={() => navigate(buildPath('/teacher/store'))}
        className="flex items-center gap-2 text-sm text-teacher-ink-light hover:text-teacher-chalk mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Store
      </button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ─── Left — Product Details ──────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-8">

          {/* A. Product Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Badges */}
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${catBadge.color}`}>
                {catBadge.label}
              </span>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${delBadge.color}`}>
                {delBadge.label} Delivery
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-teacher-ink mb-2">
              {product.name}
            </h1>
            <p className="text-lg text-teacher-ink-light mb-4">{product.description}</p>

            {/* Quick stats row */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-chalk/8 text-teacher-chalk font-semibold">
                <Zap className="w-4 h-4 text-teacher-gold" />
                {product.resourceEstimate}
              </span>
              {product.totalWeeks > 0 && (
                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-chalk/8 text-teacher-chalk font-semibold">
                  <Calendar className="w-4 h-4" />
                  {product.totalWeeks} weeks
                </span>
              )}
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teacher-chalk/8 text-teacher-chalk font-semibold">
                <Package className="w-4 h-4" />
                {resourceCount} resource type{resourceCount !== 1 ? 's' : ''}
              </span>
            </div>
          </motion.div>

          {/* B. What's Inside This Package */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-xl font-bold text-teacher-ink mb-4">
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
                    className="flex items-start gap-3 p-4 rounded-xl bg-white border-2 border-teacher-ink/5 hover:border-teacher-chalk/20 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${rt.color}12` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: rt.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-sm text-teacher-ink">{name}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teacher-sage/15 text-teacher-sage">
                          Differentiated
                        </span>
                      </div>
                      <p className="text-xs text-teacher-ink-light">{rt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* C. How Delivery Works */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-xl font-bold text-teacher-ink mb-4">
              How Delivery Works
            </h2>
            <div className="bg-teacher-gold/5 border border-teacher-gold/15 rounded-2xl p-5 sm:p-6">
              {product.deliveryType === 'INSTANT' && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-teacher-gold/15 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-teacher-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-teacher-ink mb-1">Instant Delivery</h3>
                    <p className="text-sm text-teacher-ink-light">
                      All materials are generated within minutes of purchase. Once Ollie knows your classroom details, everything is created and ready to download right away.
                    </p>
                  </div>
                </div>
              )}

              {product.deliveryType === 'PROGRESSIVE' && (
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teacher-chalk/10 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5 text-teacher-chalk" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-teacher-ink mb-1">Progressive Weekly Delivery</h3>
                      <p className="text-sm text-teacher-ink-light mb-3">
                        Your materials arrive in waves, keeping content fresh and aligned with your curriculum pacing.
                      </p>
                    </div>
                  </div>
                  {/* Timeline */}
                  <div className="flex items-start gap-3 ml-1">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 rounded-full bg-teacher-chalk border-2 border-teacher-chalk-dark" />
                      <div className="w-0.5 h-12 bg-teacher-chalk/20" />
                      <div className="w-3 h-3 rounded-full bg-teacher-gold border-2 border-teacher-gold-dark" />
                    </div>
                    <div className="space-y-6 pt-0">
                      <div>
                        <span className="text-sm font-semibold text-teacher-chalk">Week 1 — Initial Batch</span>
                        <p className="text-xs text-teacher-ink-light mt-0.5">
                          First {product.tier === 'YEAR_ROUND' || product.tier === 'FOUNDING_TEACHER' ? '6' : '4'} weeks of materials generated instantly after purchase.
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-semibold text-teacher-gold">Weeks {product.tier === 'YEAR_ROUND' || product.tier === 'FOUNDING_TEACHER' ? '7' : '5'}-{product.totalWeeks} — Weekly Drops</span>
                        <p className="text-xs text-teacher-ink-light mt-0.5">
                          New materials delivered every Sunday evening, adapting to your curriculum progress.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {product.deliveryType === 'RECURRING' && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                    <Repeat className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-teacher-ink mb-1">Fresh Content Every Week</h3>
                    <p className="text-sm text-teacher-ink-light">
                      New materials are delivered every Sunday evening, automatically adapting to your curriculum progress and teaching pace. Cancel anytime.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* D. Differentiation Explainer */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-xl font-bold text-teacher-ink mb-4">
              Auto-Differentiated for Every Learner
            </h2>
            <div className="bg-gradient-to-r from-teacher-chalk/5 via-teacher-gold/5 to-teacher-sage/5 rounded-2xl border-2 border-teacher-ink/5 p-5 sm:p-6">
              <p className="text-sm text-teacher-ink-light mb-4">
                Every resource comes in 3-4 versions tailored to your classroom's student groups. No extra work required — differentiation happens automatically.
              </p>
              <div className="flex flex-wrap gap-2">
                {DIFF_LEVELS.map((level, i) => (
                  <div key={level.label} className="flex items-center gap-1.5">
                    {i > 0 && <ArrowRight className="w-3 h-3 text-teacher-ink-light/40 hidden sm:block" />}
                    <span
                      className="px-3 py-1.5 rounded-xl border-2 border-black/8 text-sm font-bold"
                      style={{ backgroundColor: level.bg, color: level.color }}
                    >
                      {level.label}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-teacher-ink-light mt-3">
                Versions are based on your classroom's student groups set up during onboarding.
              </p>
            </div>
          </motion.div>

          {/* E. Personalized by Ollie */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-xl font-bold text-teacher-ink mb-4">
              Personalized by Ollie
            </h2>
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
                    className="p-4 rounded-xl bg-white border-2 border-teacher-ink/5 hover:border-teacher-chalk/20 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                      style={{ backgroundColor: `${card.color}12` }}
                    >
                      <CIcon className="w-5 h-5" style={{ color: card.color }} />
                    </div>
                    <h3 className="font-semibold text-sm text-teacher-ink mb-1">{card.title}</h3>
                    <p className="text-xs text-teacher-ink-light">{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* F. Sample Materials */}
          {samples.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-heading text-xl font-bold text-teacher-ink mb-2">
                Sample Materials
              </h2>
              <p className="text-sm text-teacher-ink-light mb-4">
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
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${sColor}12` }}
                        >
                          <SIcon className="w-4 h-4" style={{ color: sColor }} />
                        </div>
                        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-teacher-chalk/10 text-teacher-chalk">
                          {sample.type}
                        </span>
                        {sample.subject && (
                          <span className="text-xs text-teacher-ink-light">{sample.subject}</span>
                        )}
                      </div>
                      <h4 className="font-semibold text-sm text-teacher-ink">{sample.title}</h4>
                      <p className="text-xs text-teacher-ink-light mt-1">{sample.description}</p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>

        {/* ─── Right — Sticky Purchase Card ────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <div className="bg-white rounded-2xl border-2 border-teacher-ink/8 shadow-lg p-6 space-y-5">
              {/* Price */}
              <div className="text-center">
                <div className="text-4xl font-bold text-teacher-ink mb-1">{priceLabel}</div>
                <p className="text-sm text-teacher-ink-light">
                  {product.isRecurring ? 'Billed monthly, cancel anytime' : 'One-time purchase'}
                </p>
              </div>

              {/* What you'll get summary */}
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center gap-2 text-teacher-ink-light">
                  <Zap className="w-4 h-4 text-teacher-gold shrink-0" />
                  {product.resourceEstimate}
                </div>
                {product.totalWeeks > 0 && (
                  <div className="flex items-center gap-2 text-teacher-ink-light">
                    <Calendar className="w-4 h-4 text-teacher-chalk shrink-0" />
                    {product.totalWeeks} weeks of content
                  </div>
                )}
                <div className="flex items-center gap-2 text-teacher-ink-light">
                  <Package className="w-4 h-4 text-teacher-chalk shrink-0" />
                  {resourceCount} resource type{resourceCount !== 1 ? 's' : ''}, differentiated
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>
              )}

              {/* CTA */}
              <button
                onClick={handleBuyNow}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-2xl border-2 border-teacher-gold-dark shadow-[0_4px_0_#B8923F] hover:shadow-[0_2px_0_#B8923F] hover:translate-y-[2px] active:shadow-none active:translate-y-1 transition-all text-base"
              >
                <Eye className="w-5 h-5" />
                Preview Materials — {priceLabel}
              </button>

              {/* Trust signals */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-center gap-2 text-xs text-teacher-ink-light">
                  <Shield className="w-3.5 h-3.5 text-teacher-sage" />
                  30-day satisfaction guarantee
                </div>
                <div className="flex items-center justify-center gap-2 text-xs text-teacher-ink-light">
                  <Lock className="w-3.5 h-3.5 text-teacher-ink-light" />
                  Secure checkout by Stripe
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Config Modal */}
      {showConfigModal && (
        <PackageConfigModal
          product={product}
          onClose={() => setShowConfigModal(false)}
          onConfirm={handleCheckout}
          isLoading={isCheckingOut}
        />
      )}
    </div>
  );
};

export default PackageDetailPage;
