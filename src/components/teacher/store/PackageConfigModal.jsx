import { useState } from 'react';
import { X, Loader2, ShoppingBag, Eye, ArrowLeft, ChevronDown, ChevronRight, BookOpen, FileText, ClipboardList, PenTool, Sparkles } from 'lucide-react';
import { storeAPI } from '../../../services/api/storeAPI';
import GenerationLoadingModal from '../GenerationLoadingModal';

const GRADE_LEVELS = [
  'Kindergarten', '1st Grade', '2nd Grade', '3rd Grade',
  '4th Grade', '5th Grade', '6th Grade', '7th Grade', '8th Grade',
];

const SUBJECTS = [
  'MATH', 'SCIENCE', 'ENGLISH', 'SOCIAL_STUDIES', 'READING',
  'HISTORY', 'ART', 'MUSIC', 'PHYSICAL_EDUCATION',
];

const CURRICULA = [
  { value: 'AMERICAN', label: 'American Common Core' },
  { value: 'BRITISH', label: 'British National Curriculum' },
  { value: 'IB', label: 'IB PYP' },
  { value: 'INDIAN_CBSE', label: 'Indian CBSE' },
  { value: 'INDIAN_ICSE', label: 'Indian ICSE' },
  { value: 'ARABIC', label: 'Arabic Curriculum' },
];

const MATERIAL_TYPE_ICONS = {
  WARM_UP: Sparkles,
  LESSON: BookOpen,
  WORKSHEET: FileText,
  EXIT_TICKET: ClipboardList,
  QUIZ: ClipboardList,
  FLASHCARDS: PenTool,
  ACTIVITY: Sparkles,
  HOMEWORK: FileText,
};

const MATERIAL_TYPE_COLORS = {
  WARM_UP: 'bg-amber-50 text-amber-700 border-amber-200',
  LESSON: 'bg-teacher-chalk/5 text-teacher-chalk border-teacher-chalk/20',
  WORKSHEET: 'bg-blue-50 text-blue-700 border-blue-200',
  EXIT_TICKET: 'bg-purple-50 text-purple-700 border-purple-200',
  QUIZ: 'bg-rose-50 text-rose-700 border-rose-200',
  FLASHCARDS: 'bg-teal-50 text-teal-700 border-teal-200',
  ACTIVITY: 'bg-orange-50 text-orange-700 border-orange-200',
  HOMEWORK: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

function formatMaterialType(type) {
  return (type || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export default function PackageConfigModal({ product, onClose, onConfirm, isLoading }) {
  const [step, setStep] = useState('config'); // 'config' | 'loading' | 'preview'
  const [config, setConfig] = useState({
    gradeLevel: '',
    subjects: [],
    topic: '',
    curriculum: 'AMERICAN',
    weekStartDate: getNextMonday(),
  });
  const [previewData, setPreviewData] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [expandedWeeks, setExpandedWeeks] = useState({});

  function getNextMonday() {
    const d = new Date();
    const day = d.getDay();
    const diff = day === 0 ? 1 : 8 - day;
    d.setDate(d.getDate() + diff);
    return d.toISOString().split('T')[0];
  }

  const toggleSubject = (subject) => {
    setConfig(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject],
    }));
  };

  const handlePreview = async () => {
    if (isPreviewDisabled) {
      setPreviewError(missingConfigMessage || 'Please complete all required fields.');
      return;
    }
    setStep('loading');
    setPreviewError('');
    try {
      const res = await storeAPI.previewPlan({
        tier: product.tier,
        config,
      });
      const data = res?.data?.data ?? res?.data ?? res;
      setPreviewData(data);
      setExpandedWeeks({ 0: true });
      setStep('preview');
    } catch (err) {
      setPreviewError(err?.response?.data?.error || err?.message || 'Failed to generate preview. Please try again.');
      setStep('config');
    }
  };

  const handleCheckout = () => {
    onConfirm(config);
  };

  const toggleWeek = (index) => {
    setExpandedWeeks(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const priceLabel = product.isRecurring
    ? `$${(product.priceCents / 100).toFixed(0)}/mo`
    : `$${(product.priceCents / 100).toFixed(0)}`;

  const isSpecialtyPlan = previewData?.plan?.items && !previewData?.plan?.weeks;
  const previewWeeks = previewData?.previewWeeks || previewData?.totalWeeks || 0;
  const totalWeeks = previewData?.totalWeeks || previewWeeks;
  const isTruncatedPreview = Boolean(previewData?.isTruncatedPreview && previewWeeks < totalWeeks);
  const trimmedTopic = (config.topic || '').trim();
  const isPreviewDisabled =
    !config.gradeLevel ||
    !config.curriculum ||
    (product.requiresSubject && config.subjects.length === 0) ||
    (product.requiresTopic && !trimmedTopic);
  const missingConfigMessage = !config.gradeLevel
    ? 'Select a grade level to continue.'
    : !config.curriculum
      ? 'Select a curriculum to continue.'
      : product.requiresSubject && config.subjects.length === 0
        ? 'Select at least one subject to continue.'
        : product.requiresTopic && !trimmedTopic
          ? 'Enter a topic to continue.'
          : '';

  // Show the full GenerationLoadingModal while preview is generating
  if (step === 'loading') {
    return (
      <GenerationLoadingModal
        isOpen={true}
        progress={0}
        currentStep="generating_lesson"
        message="Ollie is planning your personalized materials..."
        completedSteps={[]}
        contentType="full_lesson"
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className={`bg-white rounded-2xl shadow-xl w-full overflow-hidden flex flex-col ${
        step === 'preview' ? 'max-w-2xl max-h-[92vh]' : 'max-w-lg max-h-[90vh]'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-teacher-ink/8 shrink-0">
          <div className="flex items-center gap-3">
            {step === 'preview' && (
              <button
                onClick={() => setStep('config')}
                className="p-1.5 rounded-lg hover:bg-teacher-ink/5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-teacher-ink-light" />
              </button>
            )}
            <div>
              <h3 className="font-heading text-lg font-bold text-teacher-ink">
                {step === 'config' ? 'Customize Your Package' : 'Your Material Plan'}
              </h3>
              <p className="text-sm text-teacher-ink-light">{product.name} — {priceLabel}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-teacher-ink/5 transition-colors"
          >
            <X className="w-5 h-5 text-teacher-ink-light" />
          </button>
        </div>

        {/* Step 1: Config Form */}
        {step === 'config' && (
          <>
            <div className="p-5 space-y-5 overflow-y-auto">
              {/* Grade Level */}
              <div>
                <label className="block text-sm font-semibold text-teacher-ink mb-2">
                  Grade Level
                </label>
                <select
                  value={config.gradeLevel}
                  onChange={e => setConfig(prev => ({ ...prev, gradeLevel: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 text-sm"
                >
                  <option value="">Select grade level...</option>
                  {GRADE_LEVELS.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Subject Selection (for products that require it) */}
              {product.requiresSubject && (
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Subject{product.tier === 'SEMESTER' ? '' : 's'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {SUBJECTS.map(s => {
                      const isSelected = config.subjects.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleSubject(s)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all ${
                            isSelected
                              ? 'bg-teacher-chalk text-white border-teacher-chalk-dark'
                              : 'bg-white text-teacher-ink-light border-teacher-ink/10 hover:border-teacher-chalk/30'
                          }`}
                        >
                          {s.replace(/_/g, ' ')}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Topic (for Starter Kit) */}
              {product.requiresTopic && (
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Topic / Unit Focus
                  </label>
                  <input
                    type="text"
                    value={config.topic}
                    onChange={e => setConfig(prev => ({ ...prev, topic: e.target.value }))}
                    placeholder="e.g., Fractions, Solar System, Civil War..."
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 text-sm"
                  />
                </div>
              )}

              {/* Curriculum */}
              <div>
                <label className="block text-sm font-semibold text-teacher-ink mb-2">
                  Curriculum
                </label>
                <select
                  value={config.curriculum}
                  onChange={e => setConfig(prev => ({ ...prev, curriculum: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 text-sm"
                >
                  {CURRICULA.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Week Start Date */}
              <div>
                <label className="block text-sm font-semibold text-teacher-ink mb-2">
                  Content Start Date
                </label>
                <input
                  type="date"
                  value={config.weekStartDate}
                  onChange={e => setConfig(prev => ({ ...prev, weekStartDate: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 text-sm"
                />
              </div>

              {previewError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                  {previewError}
                </div>
              )}
            </div>

            {/* Footer — Step 1 */}
            <div className="p-5 border-t border-teacher-ink/8 flex items-center gap-3 shrink-0">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl border-2 border-teacher-ink/15 text-teacher-ink font-semibold text-sm hover:bg-teacher-ink/3 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePreview}
                disabled={isPreviewDisabled}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-teacher-chalk to-teacher-chalk-light text-white font-bold rounded-xl border-2 border-teacher-chalk-dark shadow-[0_3px_0_#1E4035] hover:shadow-[0_1px_0_#1E4035] hover:translate-y-[2px] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
              >
                <Eye className="w-4 h-4" />
                Preview My Materials
              </button>
            </div>
          </>
        )}

        {/* Step 2: Plan Preview */}
        {step === 'preview' && previewData && (
          <>
            <div className="overflow-y-auto flex-1 p-5 space-y-4">
              {/* Summary */}
              <div className="bg-teacher-paper rounded-xl p-4 border border-teacher-ink/5">
                <div className="flex items-center justify-between">
                  <div>
                    {!isTruncatedPreview ? (
                      <p className="text-sm font-semibold text-teacher-ink">
                        {previewData.totalMaterials} materials across {totalWeeks} {totalWeeks === 1 ? 'week' : 'weeks'}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-teacher-ink">
                        {previewData.totalMaterials} sample materials from the first {previewWeeks} of {totalWeeks} weeks
                      </p>
                    )}
                    {previewData.plan?.summary && (
                      <p className="text-xs text-teacher-ink-light mt-1 line-clamp-2">
                        {previewData.plan.summary}
                      </p>
                    )}
                  </div>
                  <div className="text-xs text-teacher-ink-light bg-white px-2 py-1 rounded-lg border border-teacher-ink/8">
                    {config.gradeLevel} · {config.curriculum}
                  </div>
                </div>
              </div>

              {/* Specialty plan — flat item list */}
              {isSpecialtyPlan && (
                <div className="space-y-2">
                  {previewData.plan.items.map((item, idx) => {
                    const typeKey = (item.type || '').toUpperCase();
                    const Icon = MATERIAL_TYPE_ICONS[typeKey] || FileText;
                    const colorClass = MATERIAL_TYPE_COLORS[typeKey] || 'bg-gray-50 text-gray-700 border-gray-200';
                    return (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-teacher-ink/5 hover:border-teacher-ink/10 transition-colors">
                        <div className={`shrink-0 p-1.5 rounded-lg border ${colorClass}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-teacher-ink leading-tight">{item.title}</p>
                          <p className="text-xs text-teacher-ink-light mt-0.5 line-clamp-2">{item.description}</p>
                          {item.category && (
                            <span className="inline-block text-[10px] font-medium text-teacher-ink-light bg-teacher-ink/5 px-1.5 py-0.5 rounded mt-1">
                              {item.category}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Standard plan — week-by-week */}
              {!isSpecialtyPlan && previewData.plan?.weeks?.map((week, weekIdx) => {
                const isExpanded = expandedWeeks[weekIdx];
                const materialCount = week.days?.reduce(
                  (sum, day) => sum + (day.subjects?.reduce((s, subj) => s + (subj.materials?.length || 0), 0) || 0), 0
                ) || 0;

                return (
                  <div key={weekIdx} className="border border-teacher-ink/8 rounded-xl overflow-hidden">
                    {/* Week header */}
                    <button
                      onClick={() => toggleWeek(weekIdx)}
                      className="w-full flex items-center justify-between p-4 hover:bg-teacher-paper/50 transition-colors text-left"
                    >
                      <div>
                        <p className="text-sm font-bold text-teacher-ink">{week.weekLabel || `Week ${week.weekNumber}`}</p>
                        <p className="text-xs text-teacher-ink-light mt-0.5">
                          {materialCount} materials · {week.weekDate}
                        </p>
                      </div>
                      {isExpanded
                        ? <ChevronDown className="w-4 h-4 text-teacher-ink-light shrink-0" />
                        : <ChevronRight className="w-4 h-4 text-teacher-ink-light shrink-0" />
                      }
                    </button>

                    {/* Week content */}
                    {isExpanded && (
                      <div className="border-t border-teacher-ink/5 px-4 pb-4 space-y-3">
                        {week.days?.map((day, dayIdx) => {
                          const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
                          const dayName = dayNames[day.dayOfWeek] || `Day ${day.dayOfWeek + 1}`;

                          return (
                            <div key={dayIdx} className="pt-3">
                              <p className="text-xs font-bold text-teacher-ink-light uppercase tracking-wide mb-2">
                                {dayName}
                              </p>
                              <div className="space-y-1.5">
                                {day.subjects?.map((subj, subjIdx) => (
                                  subj.materials?.map((mat, matIdx) => {
                                    const typeKey = (mat.type || '').replace(/\s/g, '_').toUpperCase();
                                    const mappedKey = typeKey === 'WARM_UP' || typeKey === 'WARMUP' ? 'WARM_UP' : typeKey;
                                    const Icon = MATERIAL_TYPE_ICONS[mappedKey] || FileText;
                                    const colorClass = MATERIAL_TYPE_COLORS[mappedKey] || 'bg-gray-50 text-gray-700 border-gray-200';

                                    return (
                                      <div key={`${subjIdx}-${matIdx}`} className="flex items-start gap-2.5 py-1.5">
                                        <div className={`shrink-0 p-1 rounded-md border ${colorClass}`}>
                                          <Icon className="w-3 h-3" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-center gap-2">
                                            <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${colorClass}`}>
                                              {formatMaterialType(mat.type)}
                                            </span>
                                            <span className="text-[10px] text-teacher-ink-light">
                                              {subj.subject}
                                            </span>
                                          </div>
                                          <p className="text-sm font-medium text-teacher-ink mt-0.5 leading-tight">
                                            {mat.title}
                                          </p>
                                          <p className="text-xs text-teacher-ink-light mt-0.5 line-clamp-1">
                                            {mat.description}
                                          </p>
                                        </div>
                                      </div>
                                    );
                                  })
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Disclaimer */}
              <p className="text-[11px] text-teacher-ink-light text-center pt-2">
                {isTruncatedPreview
                  ? `This preview shows a sample of your full ${totalWeeks}-week package. All weeks will be generated after purchase.`
                  : 'This is your personalized plan. Actual materials will be generated after purchase.'}
              </p>
            </div>

            {/* Footer — Step 2 */}
            <div className="p-5 border-t border-teacher-ink/8 flex items-center gap-3 shrink-0">
              <button
                onClick={() => setStep('config')}
                className="py-3 px-4 rounded-xl border-2 border-teacher-ink/15 text-teacher-ink font-semibold text-sm hover:bg-teacher-ink/3 transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleCheckout}
                disabled={isLoading}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-teacher-gold to-teacher-gold-light text-teacher-ink font-bold rounded-xl border-2 border-teacher-gold-dark shadow-[0_3px_0_#B8923F] hover:shadow-[0_1px_0_#B8923F] hover:translate-y-[2px] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
                {isLoading ? 'Processing...' : `Looks Good — Checkout · ${priceLabel}`}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
