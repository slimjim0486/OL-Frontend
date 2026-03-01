import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../../hooks/useLocalizedPath';
import {
  X, Loader2, ShoppingBag, Eye, ArrowLeft, ChevronDown, ChevronRight,
  BookOpen, FileText, ClipboardList, PenTool, Sparkles, GraduationCap, AlertCircle,
} from 'lucide-react';
import { storeAPI } from '../../../services/api/storeAPI';
import GenerationLoadingModal from '../GenerationLoadingModal';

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

const TIER_PLACEHOLDERS = {
  STARTER: 'e.g., "Fractions" or "I need 3 weeks on the Solar System with hands-on activities"',
  SEMESTER: 'e.g., "Focus on geometry and measurement" or leave blank for full coverage',
  YEAR_ROUND: 'e.g., "Extra focus on writing skills" or leave blank for balanced coverage',
  FOUNDING_TEACHER: 'Any special focus areas or preferences?',
  WEEKLY_BOX: 'What should this week focus on? (optional)',
  BACK_TO_SCHOOL: 'Any specific themes for the first weeks?',
  TEST_PREP: 'Which topics or standards need the most review?',
};

function formatSubject(s) {
  return (s || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function formatMaterialType(type) {
  return (type || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function getNextMonday() {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 1 : 8 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split('T')[0];
}

export default function PackageConfigModal({ product, agentData, onClose, onConfirm, isLoading }) {
  const navigate = useNavigate();
  const { buildPath } = useLocalizedPath();

  const [step, setStep] = useState('config'); // 'config' | 'loading' | 'preview'
  const [config, setConfig] = useState({
    teacherRequest: '',
    weekStartDate: getNextMonday(),
    selectedGrade: null,
    selectedSubjects: [],
  });
  const [previewData, setPreviewData] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [expandedWeeks, setExpandedWeeks] = useState({});

  // Derive agent context — GET /agent returns { agent: {...}, setupRequired }
  const agent = agentData?.agent || agentData;
  const isOnboarded = agent?.setupStatus === 'FULLY_SETUP';
  const agentGrades = useMemo(() => (agent?.gradesTaught || []).filter(Boolean), [agent]);
  const agentSubjects = useMemo(() => (agent?.subjectsTaught || []).filter(Boolean), [agent]);
  const agentCurriculum = agent?.curriculumType || 'AMERICAN';

  // Determine if pickers are needed
  const needsGradePicker = agentGrades.length > 1;
  const needsSubjectPicker = product.requiresSubject && agentSubjects.length > 1;

  // Auto-select single values
  const effectiveGrade = config.selectedGrade || (agentGrades.length === 1 ? agentGrades[0] : null);
  const effectiveSubjects = config.selectedSubjects.length > 0
    ? config.selectedSubjects
    : (agentSubjects.length === 1 && product.requiresSubject ? [agentSubjects[0]] : []);

  const isPreviewDisabled =
    !isOnboarded ||
    (product.requiresSubject && effectiveSubjects.length === 0) ||
    (product.requiresTopic && !config.teacherRequest.trim());

  const toggleSubject = (subject) => {
    setConfig(prev => ({
      ...prev,
      selectedSubjects: prev.selectedSubjects.includes(subject)
        ? prev.selectedSubjects.filter(s => s !== subject)
        : [...prev.selectedSubjects, subject],
    }));
  };

  const handlePreview = async () => {
    if (isPreviewDisabled) return;
    setStep('loading');
    setPreviewError('');
    try {
      const res = await storeAPI.previewPlan({
        tier: product.tier,
        config: {
          teacherRequest: config.teacherRequest.trim(),
          weekStartDate: config.weekStartDate,
          selectedGrade: effectiveGrade,
          selectedSubjects: effectiveSubjects,
        },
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
    onConfirm({
      teacherRequest: config.teacherRequest.trim(),
      weekStartDate: config.weekStartDate,
      selectedGrade: effectiveGrade,
      selectedSubjects: effectiveSubjects,
    });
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

  const resolvedGrade = previewData?.resolvedConfig?.gradeLevel || effectiveGrade;
  const resolvedCurriculum = previewData?.resolvedConfig?.curriculum || agentCurriculum;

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
              {/* Not onboarded — CTA to set up */}
              {!isOnboarded && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-800 mb-1">
                        Complete onboarding first
                      </p>
                      <p className="text-sm text-amber-700 mb-3">
                        Ollie needs to know your grade level, subjects, and curriculum to create personalized materials.
                      </p>
                      <button
                        onClick={() => {
                          onClose();
                          navigate(buildPath('/teacher/agent/setup'));
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white text-sm font-semibold rounded-lg hover:bg-amber-700 transition-colors"
                      >
                        <GraduationCap className="w-4 h-4" />
                        Set Up Ollie
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Onboarding context card */}
              {isOnboarded && (
                <div className="bg-teacher-chalk/5 border border-teacher-chalk/15 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <GraduationCap className="w-4 h-4 text-teacher-chalk" />
                    <span className="text-xs font-semibold text-teacher-chalk uppercase tracking-wide">
                      Your Classroom
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {agentGrades.map(g => (
                      <span key={g} className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-teacher-ink/10 text-teacher-ink">
                        {g}
                      </span>
                    ))}
                    {agentSubjects.map(s => (
                      <span key={s} className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-teacher-ink/10 text-teacher-ink-light">
                        {formatSubject(s)}
                      </span>
                    ))}
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-teacher-ink/10 text-teacher-ink-light">
                      {agentCurriculum.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              )}

              {/* Grade picker — only if teacher has multiple grades */}
              {isOnboarded && needsGradePicker && (
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Which grade is this package for?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {agentGrades.map(g => {
                      const isSelected = config.selectedGrade === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setConfig(prev => ({ ...prev, selectedGrade: g }))}
                          className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                            isSelected
                              ? 'bg-teacher-chalk text-white border-teacher-chalk-dark'
                              : 'bg-white text-teacher-ink-light border-teacher-ink/10 hover:border-teacher-chalk/30'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subject picker — only if needed and teacher has multiple subjects */}
              {isOnboarded && needsSubjectPicker && (
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Which subject{product.tier === 'SEMESTER' ? '' : 's'}?
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {agentSubjects.map(s => {
                      const isSelected = config.selectedSubjects.includes(s);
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
                          {formatSubject(s)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tell Ollie what you need */}
              {isOnboarded && (
                <div>
                  <label className="block text-sm font-semibold text-teacher-ink mb-2">
                    Tell Ollie what you need {product.requiresTopic ? '' : '(optional)'}
                  </label>
                  <textarea
                    value={config.teacherRequest}
                    onChange={e => setConfig(prev => ({ ...prev, teacherRequest: e.target.value }))}
                    placeholder={TIER_PLACEHOLDERS[product.tier] || 'Describe what you need...'}
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl border-2 border-teacher-ink/10 focus:border-teacher-chalk focus:ring-0 text-sm resize-none"
                  />
                </div>
              )}

              {/* Week Start Date */}
              {isOnboarded && (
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
              )}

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
                  {resolvedGrade && (
                    <div className="text-xs text-teacher-ink-light bg-white px-2 py-1 rounded-lg border border-teacher-ink/8">
                      {resolvedGrade} · {(resolvedCurriculum || '').replace(/_/g, ' ')}
                    </div>
                  )}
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
