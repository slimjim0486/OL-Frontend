import React from 'react';
import {
  Target,
  Sparkles,
  ClipboardCheck,
  Shield,
  Layers,
  Grid,
  Star,
  Search,
  TrendingUp,
  Heart,
  HelpCircle,
  Lightbulb,
  Palette,
  BookOpen,
  ClipboardList,
  ListChecks,
} from 'lucide-react';

const QUICK_PROMPTS = {
  common: [
    {
      id: 'differentiate',
      label: 'Differentiate',
      icon: Target,
      prompt: 'Help me think about how to differentiate instruction for diverse learners.',
    },
    {
      id: 'engage',
      label: 'Engage',
      icon: Sparkles,
      prompt: 'I need ideas to make my lesson more engaging and interactive.',
    },
    {
      id: 'assess',
      label: 'Assess',
      icon: ClipboardCheck,
      prompt: 'Help me brainstorm formative assessment strategies.',
    },
    {
      id: 'manage',
      label: 'Manage',
      icon: Shield,
      prompt: 'I want to think through classroom management strategies.',
    },
  ],
  BRITISH: [
    {
      id: 'mastery',
      label: 'Mastery',
      icon: Layers,
      prompt: 'How can we deepen understanding through the mastery approach? Focus on depth, not acceleration.',
    },
    {
      id: 'cpa',
      label: 'CPA',
      icon: Grid,
      prompt: 'Help me plan a concrete-pictorial-abstract progression for this concept.',
    },
    {
      id: 'greater-depth',
      label: 'Greater Depth',
      icon: Star,
      prompt: 'What challenges can I offer for students working at greater depth?',
    },
  ],
  AMERICAN: [
    {
      id: 'evidence',
      label: 'Evidence',
      icon: Search,
      prompt: 'How can I incorporate more evidence-based reasoning and "prove it" activities?',
    },
    {
      id: 'growth',
      label: 'Growth Mindset',
      icon: TrendingUp,
      prompt: 'Help me frame this lesson with growth mindset language and "not yet" thinking.',
    },
    {
      id: 'sel',
      label: 'SEL',
      icon: Heart,
      prompt: 'How can I weave social-emotional learning into this lesson?',
    },
  ],
  IB: [
    {
      id: 'inquiry',
      label: 'Inquiry',
      icon: HelpCircle,
      prompt: 'Help me design inquiry questions that spark student curiosity and ownership.',
    },
    {
      id: 'concepts',
      label: 'Concepts',
      icon: Lightbulb,
      prompt: 'What conceptual lenses could frame this learning?',
    },
    {
      id: 'agency',
      label: 'Agency',
      icon: Palette,
      prompt: 'How can I give students more voice, choice, and ownership in this lesson?',
    },
  ],
  INDIAN_CBSE: [
    {
      id: 'ncert',
      label: 'NCERT Align',
      icon: BookOpen,
      prompt: 'How does this connect to NCERT objectives? What practice problems should I include?',
    },
    {
      id: 'exam-prep',
      label: 'Exam Prep',
      icon: ClipboardList,
      prompt: 'What exam-style questions can help students prepare for assessments?',
    },
  ],
  INDIAN_ICSE: [
    {
      id: 'icse-align',
      label: 'ICSE Align',
      icon: BookOpen,
      prompt: 'How can I align this with ICSE objectives and assessment expectations?',
    },
    {
      id: 'exam-prep',
      label: 'Exam Prep',
      icon: ClipboardList,
      prompt: 'What exam-style questions can help students prepare for assessments?',
    },
  ],
  ARABIC: [
    {
      id: 'arabic-approach',
      label: 'Approach',
      icon: BookOpen,
      prompt: 'How should I align this lesson with local curriculum expectations?',
    },
  ],
  standards: {
    id: 'standards',
    label: 'Find Standards',
    icon: ListChecks,
    prompt: 'What curriculum standards does this lesson address? Show me the specific standards.',
  },
};

const QuickPrompts = ({ curriculumType, onSelectPrompt, disabled }) => {
  const curriculumPrompts = curriculumType ? QUICK_PROMPTS[curriculumType] : [];
  const prompts = [
    ...QUICK_PROMPTS.common,
    ...(Array.isArray(curriculumPrompts) ? curriculumPrompts : []),
    QUICK_PROMPTS.standards,
  ];

  return (
    <div className="bg-white/80 border border-teacher-ink/10 rounded-2xl p-4 sm:p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-semibold text-teacher-ink mb-3">
        <Sparkles className="w-4 h-4 text-teacher-gold" />
        Quick prompts
      </div>
      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt) => {
          const Icon = prompt.icon;
          return (
            <button
              key={prompt.id}
              type="button"
              onClick={() => onSelectPrompt(prompt.prompt)}
              disabled={disabled}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-teacher-ink/10 bg-white text-sm text-teacher-ink hover:bg-teacher-paper transition-colors disabled:opacity-60"
            >
              <Icon className="w-4 h-4 text-teacher-chalk" />
              {prompt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default QuickPrompts;
