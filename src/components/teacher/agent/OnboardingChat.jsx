import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Send, Sparkles, Loader2 } from 'lucide-react';
import { agentAPI } from '../../../services/api/agentAPI';
import SetupProgressBar from './SetupProgressBar';

const OnboardingChat = ({ currentStep = 'identity', progress = 0, onComplete }) => {
  const { t } = useTranslation('teacher');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [step, setStep] = useState(currentStep);
  const [pct, setPct] = useState(progress);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Step prompts for initial greeting
  const STEP_PROMPTS = {
    identity: "Hi! I'm your AI teaching assistant. I'd love to get to know you so I can help you create better content for your students.\n\nTell me about yourself — what school do you teach at, what grades and subjects do you teach, and which curriculum framework do you follow (American, British, IB, etc.)? Feel free to share as much or as little as you'd like!",
    classroom: "Great, thanks for sharing that! Now let me learn about your classroom.\n\nHow many students do you have? Do you use any grouping system (like leveled groups, table groups, etc.)? Any important things I should know about your classroom setup?",
    curriculum: "Perfect! One last thing — where are you in your curriculum right now?\n\nThis is about what you're teaching right now (units/topics), not the curriculum framework.\n\nWhat topics or standards have you covered so far this year? What are you working on this week? What's coming up next?",
    confirmation: "Here's a summary of what I've learned about you. Does everything look right? You can say \"looks good\" to finish, or tell me what needs to be changed.",
  };

  // Build confirmation summary from agent data
  const buildConfirmationSummary = (agent) => {
    const parts = ["Here's what I know about you:\n"];
    if (agent.schoolName) parts.push(`**School:** ${agent.schoolName}`);
    if (agent.gradesTaught?.length) parts.push(`**Grades:** ${agent.gradesTaught.join(', ')}`);
    if (agent.subjectsTaught?.length) parts.push(`**Subjects:** ${agent.subjectsTaught.join(', ')}`);
    if (agent.curriculumType) parts.push(`**Curriculum:** ${agent.curriculumType}`);
    if (agent.classrooms?.length) {
      for (const c of agent.classrooms) {
        const info = [];
        if (c.studentCount) info.push(`${c.studentCount} students`);
        if (c.gradeLevel) info.push(`Grade ${c.gradeLevel}`);
        if (info.length) parts.push(`**Classroom:** ${info.join(', ')}`);
      }
    }
    if (agent.curriculumStates?.length) {
      for (const cs of agent.curriculumStates) {
        const tp = cs.topicProgress;
        const currentTopic = tp && typeof tp === 'object' && typeof tp.currentTopic === 'string'
          ? tp.currentTopic.trim()
          : '';
        if (currentTopic) parts.push(`**Currently teaching (${cs.subject}):** ${currentTopic}`);
      }
    }
    parts.push('\nDoes everything look right? Say **"looks good"** to finish setup, or tell me what needs to be changed.');
    return parts.join('\n');
  };

  // Resume onboarding on mount
  useEffect(() => {
    const resume = async () => {
      try {
        const status = await agentAPI.getOnboardingStatus();
        const currentStep = status.currentStep || 'identity';
        if (status.currentStep) setStep(currentStep);
        if (status.progress != null) setPct(status.progress);

        // For confirmation step, fetch agent data and build real summary
        if (currentStep === 'confirmation') {
          try {
            const res = await agentAPI.getAgent();
            const agent = res?.agent || null;
            setMessages([{
              id: 'initial-prompt',
              role: 'assistant',
              content: agent ? buildConfirmationSummary(agent) : STEP_PROMPTS.confirmation,
            }]);
          } catch {
            setMessages([{
              id: 'initial-prompt',
              role: 'assistant',
              content: STEP_PROMPTS.confirmation,
            }]);
          }
        } else {
          setMessages([{
            id: 'initial-prompt',
            role: 'assistant',
            content: STEP_PROMPTS[currentStep] || STEP_PROMPTS.identity,
          }]);
        }
      } catch {
        // First visit — show identity prompt
        setMessages([{
          id: 'initial-prompt',
          role: 'assistant',
          content: STEP_PROMPTS.identity,
        }]);
      }
    };
    resume();
  }, []);

  const handleSend = useCallback(async () => {
    const text = inputValue.trim();
    if (!text || isLoading) return;

    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const res = await agentAPI.sendOnboardingMessage(step, text);
      const assistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: res.agentMessage || res.message || 'Got it!',
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (res.nextStep?.step) setStep(res.nextStep.step);
      if (res.nextStep?.progress != null) setPct(res.nextStep.progress);
      if (res.isComplete || !res.nextStep) {
        setTimeout(() => onComplete?.(), 800);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', content: t('agent.onboarding.error', 'Something went wrong. Please try again.') },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [inputValue, isLoading, step, t, onComplete]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Progress bar */}
      <SetupProgressBar currentStep={step} progress={pct} />

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gray-800 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <span
                    className="whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{
                      __html: msg.content
                        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br/>')
                    }}
                  />
                ) : msg.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mr-2 flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-indigo-400"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="border-t border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('agent.onboarding.placeholder', 'Type your answer...')}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-400 disabled:opacity-50 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center hover:shadow-lg hover:shadow-indigo-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingChat;
