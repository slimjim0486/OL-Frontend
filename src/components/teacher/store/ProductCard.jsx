import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import { motion } from 'framer-motion';
import {
  ArrowRight, Zap,
  Sun, Target, ClipboardCheck, Shield, MessageSquare, Calendar, FileBarChart,
} from 'lucide-react';

// ─── Icons per add-on tier ──────────────────────────────────────────────────
const TIER_ICONS = {
  BACK_TO_SCHOOL: Sun,
  TEST_PREP: ClipboardCheck,
  END_OF_YEAR: Calendar,
  SUB_PLAN_VAULT: Shield,
  IEP_GOAL_BANK: Target,
  ASSESSMENT_ARSENAL: FileBarChart,
  PARENT_COMM_KIT: MessageSquare,
};

// ─── Animation variant ──────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

/**
 * Compact product card for seasonal & specialty add-on packs.
 * Displays name, price, one-line description, resource estimate, and an arrow CTA.
 */
export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();
  const Icon = TIER_ICONS[product.tier] || Sun;
  const price = `$${(product.priceCents / 100).toFixed(0)}`;

  return (
    <motion.div
      className="group bg-white rounded-xl border-2 border-teacher-ink/6 p-5
        hover:shadow-md hover:border-teacher-chalk/20 hover:-translate-y-0.5
        transition-all duration-200 cursor-pointer flex flex-col"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      custom={index}
      variants={fadeUp}
      onClick={() => navigate(buildPath(`/teacher/store/${product.id}`))}
    >
      {/* Icon + Name + Price */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-teacher-chalk/6 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-teacher-chalk" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-heading text-base font-bold text-teacher-ink leading-tight">
            {product.name}
          </h4>
          <span className="text-lg font-bold text-teacher-chalk">{price}</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-teacher-ink-light mb-3 line-clamp-2 flex-1">
        {product.description}
      </p>

      {/* Resource estimate + arrow */}
      <div className="flex items-center justify-between pt-3 border-t border-teacher-ink/5">
        <span className="flex items-center gap-1.5 text-xs text-teacher-ink-light">
          <Zap className="w-3.5 h-3.5 text-teacher-gold" />
          {product.resourceEstimate}
        </span>
        <ArrowRight className="w-4 h-4 text-teacher-chalk/40 group-hover:text-teacher-chalk group-hover:translate-x-0.5 transition-all" />
      </div>
    </motion.div>
  );
}
