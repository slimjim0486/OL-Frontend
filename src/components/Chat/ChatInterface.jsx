import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Image, Sparkles, Clock, RefreshCw, Trash2, Loader2, ZoomIn, ChevronDown, ChevronUp, ArrowRight, Mic, FileText, BookOpen, HelpCircle, MoreHorizontal, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLocalizedPath } from '../../hooks/useLocalizedPath';
import Ollie from '../Avatar/Ollie';
import SafetyIndicator from './SafetyIndicator';
import FlashcardInline from './FlashcardInline';
import SummaryInline from './SummaryInline';
import QuizInline from './QuizInline';
import ExpandedViewModal from './ExpandedViewModal';
import CompactActionBar from './CompactActionBar';
import { VoiceButton } from '../Voice';
import { useVoice } from '../../context/VoiceContext';
import { useAuth } from '../../context/AuthContext';
import { useLessonContext } from '../../context/LessonContext';
import { useChatContext } from '../../context/ChatContext';
import { useEncouragementSafe } from '../../context/EncouragementContext';
import { useLessonActions } from '../../hooks/useLessonActions';
import { chatAPI } from '../../services/api/chatAPI';
import { quizAPI } from '../../services/api/quizAPI';
import { voiceAPI } from '../../services/api/voiceAPI';

// Maximum messages allowed in demo mode before prompting sign-up
const DEMO_MESSAGE_LIMIT = 3;
const DEMO_STORAGE_KEY = 'orbit_demo_chat_count';

// Mobile breakpoint
const MOBILE_BREAKPOINT = 768;

// Helper to get/set demo count from localStorage
const getDemoCountFromStorage = () => {
    try {
        const stored = localStorage.getItem(DEMO_STORAGE_KEY);
        if (stored) {
            const data = JSON.parse(stored);
            // Reset if older than 24 hours
            if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
                return data.count;
            }
        }
    } catch (e) {
        // Ignore storage errors
    }
    return 0;
};

const setDemoCountInStorage = (count) => {
    try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({
            count,
            timestamp: Date.now(),
        }));
    } catch (e) {
        // Ignore storage errors
    }
};

const ChatInterface = ({
    demoMode = false,
    lesson = null,
    onInteraction,
    initialInput = '',
    onInputChange
}) => {
    const [input, setInput] = useState(initialInput);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const navigate = useNavigate();
    const { buildPath } = useLocalizedPath();

    // Demo mode - track user message count from localStorage
    const [demoUserMessageCount, setDemoUserMessageCount] = useState(() => getDemoCountFromStorage());
    const [demoLimitReached, setDemoLimitReached] = useState(() => getDemoCountFromStorage() >= DEMO_MESSAGE_LIMIT);

    // Always call hooks (React rules), but ignore values in demo mode
    const lessonContextRaw = useLessonContext();
    const lessonActionsRaw = useLessonActions();

    // Get chat context - may not be available
    let chatContextRaw = null;
    try {
        chatContextRaw = useChatContext();
    } catch (e) {
        // ChatContext not available
    }

    // Get encouragement context for showing celebrations
    const encouragementContext = useEncouragementSafe();

    // In demo mode, null out all context values to avoid any auth-related side effects
    const lessonContext = demoMode ? null : lessonContextRaw;
    const { isReady, currentStageInfo, isProcessing } = lessonContext || {};
    const chatContext = demoMode ? null : chatContextRaw;
    const { getCurrentLessonTimeSpent } = demoMode ? {} : lessonActionsRaw;

    // Use prop lesson or get from context (skip in demo mode)
    const activeLesson = demoMode ? null : (lesson || lessonContext?.currentLesson);

    // Demo mode state (local state for demo)
    const [demoMessages, setDemoMessages] = useState([]);
    const [demoTyping, setDemoTyping] = useState(false);

    // Tool loading states
    const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
    const [isGeneratingInfographic, setIsGeneratingInfographic] = useState(false);
    const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
    const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
    const [isGeneratingAudioSummary, setIsGeneratingAudioSummary] = useState(false);

    // Audio summary playback state
    const [audioSummary, setAudioSummary] = useState(null); // { audioUrl, duration, status }
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [audioCurrentTime, setAudioCurrentTime] = useState(0);
    const [audioDuration, setAudioDuration] = useState(0);
    const audioRef = useRef(null);

    // Voice input state
    const { canUseVoice } = useVoice();
    const { currentProfile } = useAuth();
    const [isVoiceTranscribing, setIsVoiceTranscribing] = useState(false);

    // Get child's preferred language for voice transcription (default to English)
    const voiceLanguage = currentProfile?.preferredLanguage || 'en';

    // Expanded view modal state
    const [expandedView, setExpandedView] = useState({ isOpen: false, type: null, data: null });

    // Suggested questions collapsed state (collapsed by default)
    const [showSuggestedQuestions, setShowSuggestedQuestions] = useState(false);

    // Mobile detection for optimized layout
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth < MOBILE_BREAKPOINT : false
    );
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    // Update mobile state on resize
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleExpandView = (type, data) => {
        setExpandedView({ isOpen: true, type, data });
    };

    const handleCloseExpandedView = () => {
        setExpandedView({ isOpen: false, type: null, data: null });
    };

    /**
     * Handle quiz completion - submit results to backend for progress tracking
     * Also shows Ollie's personalized encouragement celebration
     * @param {Object} quiz - The quiz object from the message
     * @param {Array} answers - Array of answer results from QuizInline
     */
    const handleQuizComplete = async (quiz, answers) => {
        const correctCount = answers.filter(a => a.isCorrect).length;
        const totalQuestions = answers.length;
        const score = Math.round((correctCount / totalQuestions) * 100);

        // Skip API call in demo mode or if no lesson
        if (demoMode || !activeLesson?.id) {
            console.log('Quiz completed (demo/no lesson):', { score: correctCount, total: totalQuestions });
            return;
        }

        try {
            const result = await quizAPI.submitQuiz({
                lessonId: activeLesson.id,
                answers: answers.map(a => ({
                    questionIndex: a.questionIndex,
                    selectedAnswer: a.selected,
                    isCorrect: a.isCorrect,
                })),
                totalQuestions: totalQuestions,
                timeSpentSeconds: 0, // TODO: Track actual time
            });

            if (result.success && result.data) {
                console.log('Quiz progress tracked:', result.data);

                // Show Ollie's encouragement celebration if we have one
                if (result.data.encouragement && encouragementContext?.showQuizEncouragement) {
                    // Get age group from child context
                    const { ageGroup } = getChildContext();

                    encouragementContext.showQuizEncouragement({
                        message: result.data.encouragement,
                        score: result.data.score || score,
                        correctCount: result.data.correctCount || correctCount,
                        totalQuestions: result.data.totalQuestions || totalQuestions,
                        ageGroup,
                        xpAwarded: result.data.xp?.awarded,
                        leveledUp: result.data.xp?.leveledUp,
                        newLevel: result.data.xp?.newLevel,
                    });
                }
            }
        } catch (error) {
            console.error('Failed to submit quiz results:', error);
            // Don't show error to user - quiz still worked locally
        }
    };

    // Get messages and state from ChatContext if available
    // In demo mode, use local state and ignore all context values
    const messages = demoMode ? demoMessages : (chatContext?.messages || []);
    const isTyping = demoMode ? false : (chatContext?.isLoading && !chatContext?.isStreaming);
    const isStreaming = demoMode ? false : (chatContext?.isStreaming || false);
    const safetyFlags = demoMode ? [] : (chatContext?.safetyFlags || []);
    const error = demoMode ? null : chatContext?.error;

    // Ollie's Memory - Use personalized greeting suggestions if available, fall back to default
    const greetingSuggestions = demoMode ? [] : (chatContext?.greetingSuggestions || []);
    const suggestedQuestions = demoMode
        ? []
        : greetingSuggestions.length > 0
            ? greetingSuggestions
            : (chatContext?.suggestedQuestions || []);
    const isPersonalized = demoMode ? false : (chatContext?.hasPersonalizedGreeting || false);
    const isSessionStarting = demoMode ? false : (chatContext?.isSessionStarting || false);
    const sessionContext = demoMode ? null : chatContext?.sessionContext;

    // Sync with external input
    useEffect(() => {
        if (initialInput && initialInput !== input) {
            setInput(initialInput);
        }
    }, [initialInput]);

    // Notify parent of input changes
    const handleInputChange = (value) => {
        setInput(value);
        if (onInputChange) {
            onInputChange(value);
        }
    };

    // Scroll to bottom when messages change
    // Skip scrolling entirely in demo mode to prevent page scroll on landing page
    useEffect(() => {
        if (!demoMode) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, [messages, demoMode]);

    // Initialize with interactive greeting for demo mode
    useEffect(() => {
        if (demoMode) {
            setDemoMessages([{
                id: 1,
                role: 'assistant',
                content: "Hi there! I'm Ollie, your learning buddy! Ask me anything you'd like to learn about - try questions like \"What are black holes?\" or \"How do plants grow?\" 🌟",
                timestamp: new Date(),
            }]);
        }
    }, [demoMode]);

    // Load existing audio summary when lesson changes
    useEffect(() => {
        if (!demoMode && activeLesson?.id) {
            // Reset audio state when lesson changes
            setAudioSummary(null);
            setIsAudioPlaying(false);

            // Check if lesson already has an audio summary
            chatAPI.getAudioSummaryStatus(activeLesson.id)
                .then(response => {
                    if (response.data?.status === 'READY' && response.data?.audioUrl) {
                        setAudioSummary(response.data);
                    }
                })
                .catch(() => {
                    // Ignore errors - just means no audio summary exists yet
                });
        }
    }, [demoMode, activeLesson?.id]);

    const handleSend = async () => {
        if (!input.trim()) return;

        // Check demo mode limit
        if (demoMode && demoLimitReached) {
            return;
        }

        const messageContent = input;
        handleInputChange('');

        // Use ChatContext if available
        if (chatContext?.sendMessage) {
            await chatContext.sendMessage(messageContent);
        } else if (demoMode) {
            // Demo mode - fully client-side, no API dependency
            const userMessage = {
                id: Date.now(),
                role: 'user',
                content: messageContent,
                timestamp: new Date(),
            };
            setDemoMessages(prev => [...prev, userMessage]);

            // Increment user message count and persist to localStorage
            const newCount = demoUserMessageCount + 1;
            setDemoUserMessageCount(newCount);
            setDemoCountInStorage(newCount);

            // Call Gemini API for real AI responses
            setDemoTyping(true);
            try {
                // Build conversation history for context
                const conversationHistory = demoMessages
                    .filter(m => m.role === 'user' || m.role === 'assistant')
                    .slice(-6)
                    .map(m => ({ role: m.role, content: m.content }));

                const response = await chatAPI.sendDemoMessage({
                    message: messageContent,
                    conversationHistory,
                });

                const replyContent = response.data?.reply || response.reply || "That's a great question! I'd love to explore that with you.";

                setDemoMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: replyContent,
                    timestamp: new Date(),
                }]);

                // If this was their last free message, show limit message after answering
                if (newCount >= DEMO_MESSAGE_LIMIT) {
                    setDemoLimitReached(true);
                    setTimeout(() => {
                        setDemoMessages(prev => [...prev, {
                            id: Date.now() + 2,
                            role: 'assistant',
                            content: "I'm having so much fun chatting with you! 🎉 To keep learning together, sign up for free - it only takes a minute!",
                            timestamp: new Date(),
                            isLimitMessage: true,
                        }]);
                    }, 800);
                }
            } catch (error) {
                console.error('Demo chat error:', error);
                // Fallback response if API fails
                setDemoMessages(prev => [...prev, {
                    id: Date.now() + 1,
                    role: 'assistant',
                    content: "That's a great question! I'd love to help you learn about that. Sign up to explore more with me! 🌟",
                    timestamp: new Date(),
                }]);
            } finally {
                setDemoTyping(false);
            }
        }

        // Notify parent of interaction (for gamification)
        if (onInteraction) {
            onInteraction();
        }

        // Refocus input (skip in demo mode to not trigger page scroll)
        if (!demoMode) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        }
    };


    const handleSuggestedQuestion = (question) => {
        handleInputChange(question);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleClearChat = () => {
        if (chatContext?.clearChat) {
            chatContext.clearChat();
        } else if (demoMode) {
            setDemoMessages([{
                id: Date.now(),
                role: 'assistant',
                content: "Hi! I'm Ollie. What would you like to learn about?",
                timestamp: new Date(),
            }]);
        }
    };

    const handleRetry = () => {
        if (chatContext?.retryLastMessage) {
            chatContext.retryLastMessage();
        }
    };

    // Get child context for API calls
    const getChildContext = () => {
        const currentProfileId = localStorage.getItem('current_profile_id');
        const storedChildren = localStorage.getItem('demo_children');

        if (currentProfileId && storedChildren) {
            try {
                const children = JSON.parse(storedChildren);
                const child = children.find(c => c.id === currentProfileId);
                if (child) {
                    return {
                        childId: child.id,
                        ageGroup: child.age <= 7 ? 'YOUNG' : 'OLDER',
                    };
                }
            } catch (e) {
                console.error('Error parsing child context:', e);
            }
        }
        return { childId: null, ageGroup: 'OLDER' };
    };

    // Handle Flashcards generation
    const handleGenerateFlashcards = async () => {
        if (!activeLesson || isGeneratingFlashcards) return;

        setIsGeneratingFlashcards(true);
        const { childId, ageGroup } = getChildContext();

        try {
            const content = activeLesson.rawText || activeLesson.content?.rawText || activeLesson.summary || '';
            const response = await chatAPI.generateFlashcards({
                content,
                count: 5,
                childId,
                ageGroup,
            });

            const flashcards = response.data || [];

            // Add user action message
            const userMsg = {
                id: Date.now(),
                role: 'user',
                content: '📚 Generate flashcards for this lesson',
                timestamp: new Date(),
            };

            // Add flashcard response
            const flashcardMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                content: '',
                timestamp: new Date(),
                type: 'flashcards',
                flashcards: flashcards,
            };

            if (demoMode) {
                setDemoMessages(prev => [...prev, userMsg, flashcardMsg]);
            } else if (chatContext?.addMessages) {
                chatContext.addMessages([userMsg, flashcardMsg]);
            }
        } catch (error) {
            console.error('Flashcard generation error:', error);
            const errorMsg = {
                id: Date.now(),
                role: 'assistant',
                content: "Oops! I couldn't create flashcards right now. Try asking me to explain the lesson instead!",
                timestamp: new Date(),
                isError: true,
            };
            if (demoMode) {
                setDemoMessages(prev => [...prev, errorMsg]);
            } else if (chatContext?.addMessage) {
                chatContext.addMessage(errorMsg);
            }
        } finally {
            setIsGeneratingFlashcards(false);
        }
    };

    // Handle Infographic generation
    const handleGenerateInfographic = async () => {
        if (!activeLesson || isGeneratingInfographic) return;

        setIsGeneratingInfographic(true);
        const { childId, ageGroup } = getChildContext();

        try {
            const content = activeLesson.rawText || activeLesson.content?.rawText || activeLesson.summary || '';
            const response = await chatAPI.generateInfographic({
                content,
                title: activeLesson.title,
                keyConcepts: activeLesson.keyConceptsForChat || activeLesson.chapters?.map(c => c.title),
                childId,
                ageGroup,
            });

            const infographic = response.data;

            // Add user action message
            const userMsg = {
                id: Date.now(),
                role: 'user',
                content: '🎨 Create an infographic for this lesson',
                timestamp: new Date(),
            };

            // Add infographic response
            const infographicMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                content: infographic.description || 'Here\'s your infographic!',
                timestamp: new Date(),
                type: 'infographic',
                imageData: infographic.imageData,
                mimeType: infographic.mimeType,
            };

            if (demoMode) {
                setDemoMessages(prev => [...prev, userMsg, infographicMsg]);
            } else if (chatContext?.addMessages) {
                chatContext.addMessages([userMsg, infographicMsg]);
            }
        } catch (error) {
            console.error('Infographic generation error:', error);
            const errorMsg = {
                id: Date.now(),
                role: 'assistant',
                content: "Oops! I couldn't create the infographic right now. Image generation might not be available. Try the Summary instead!",
                timestamp: new Date(),
                isError: true,
            };
            if (demoMode) {
                setDemoMessages(prev => [...prev, errorMsg]);
            } else if (chatContext?.addMessage) {
                chatContext.addMessage(errorMsg);
            }
        } finally {
            setIsGeneratingInfographic(false);
        }
    };

    // Handle Summary generation
    const handleGenerateSummary = async () => {
        if (!activeLesson || isGeneratingSummary) return;

        setIsGeneratingSummary(true);
        const { childId, ageGroup } = getChildContext();

        try {
            const content = activeLesson.rawText || activeLesson.content?.rawText || activeLesson.summary || '';
            const response = await chatAPI.generateSummary({
                content,
                title: activeLesson.title,
                childId,
                ageGroup,
            });

            const summary = response.data;

            // Add user action message
            const userMsg = {
                id: Date.now(),
                role: 'user',
                content: '📖 Summarize this lesson for me',
                timestamp: new Date(),
            };

            // Add summary response
            const summaryMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                content: '',
                timestamp: new Date(),
                type: 'summary',
                summary: summary,
            };

            if (demoMode) {
                setDemoMessages(prev => [...prev, userMsg, summaryMsg]);
            } else if (chatContext?.addMessages) {
                chatContext.addMessages([userMsg, summaryMsg]);
            }
        } catch (error) {
            console.error('Summary generation error:', error);
            const errorMsg = {
                id: Date.now(),
                role: 'assistant',
                content: "Oops! I couldn't create the summary right now. Try asking me about specific parts of the lesson!",
                timestamp: new Date(),
                isError: true,
            };
            if (demoMode) {
                setDemoMessages(prev => [...prev, errorMsg]);
            } else if (chatContext?.addMessage) {
                chatContext.addMessage(errorMsg);
            }
        } finally {
            setIsGeneratingSummary(false);
        }
    };

    // Handle Quiz generation
    const handleGenerateQuiz = async () => {
        if (!activeLesson || isGeneratingQuiz) return;

        setIsGeneratingQuiz(true);
        const { childId, ageGroup } = getChildContext();

        try {
            const content = activeLesson.rawText || activeLesson.content?.rawText || activeLesson.summary || '';

            const response = await chatAPI.generateQuiz({
                content,
                title: activeLesson.title,
                count: 5,
                childId,
                ageGroup,
            });

            const quiz = response.data;

            if (!quiz || !quiz.questions || quiz.questions.length === 0) {
                throw new Error('Invalid quiz data received');
            }

            // Add user action message
            const userMsg = {
                id: Date.now(),
                role: 'user',
                content: '🎯 Quiz me on this lesson!',
                timestamp: new Date(),
            };

            // Add quiz response
            const quizMsg = {
                id: Date.now() + 1,
                role: 'assistant',
                content: '',
                timestamp: new Date(),
                type: 'quiz',
                quiz: quiz,
            };

            if (demoMode) {
                setDemoMessages(prev => [...prev, userMsg, quizMsg]);
            } else if (chatContext?.addMessages) {
                chatContext.addMessages([userMsg, quizMsg]);
            } else {
                // Fallback: use local state if chatContext not available
                setDemoMessages(prev => [...prev, userMsg, quizMsg]);
            }
        } catch (error) {
            const errorMsg = {
                id: Date.now(),
                role: 'assistant',
                content: "Oops! I couldn't create a quiz right now. Try asking me questions about the lesson instead!",
                timestamp: new Date(),
                isError: true,
            };
            if (demoMode) {
                setDemoMessages(prev => [...prev, errorMsg]);
            } else if (chatContext?.addMessage) {
                chatContext.addMessage(errorMsg);
            } else {
                setDemoMessages(prev => [...prev, errorMsg]);
            }
        } finally {
            setIsGeneratingQuiz(false);
        }
    };

    // Handle Audio Summary generation (Ollie's Voice)
    const handleGenerateAudioSummary = async () => {
        if (!activeLesson || isGeneratingAudioSummary) return;

        setIsGeneratingAudioSummary(true);
        const { ageGroup } = getChildContext();

        try {
            // First check if we already have an audio summary
            const statusResponse = await chatAPI.getAudioSummaryStatus(activeLesson.id);

            if (statusResponse.data?.status === 'READY' && statusResponse.data?.audioUrl) {
                // Audio already exists, just play it
                setAudioSummary(statusResponse.data);
                setIsGeneratingAudioSummary(false);
                // Auto-play
                setTimeout(() => {
                    if (audioRef.current) {
                        audioRef.current.play();
                        setIsAudioPlaying(true);
                    }
                }, 100);
                return;
            }

            // Generate new audio summary
            const response = await chatAPI.generateAudioSummary({
                lessonId: activeLesson.id,
                ageGroup,
            });

            if (response.data?.audioUrl) {
                setAudioSummary(response.data);
                // Auto-play when ready
                setTimeout(() => {
                    if (audioRef.current) {
                        audioRef.current.play();
                        setIsAudioPlaying(true);
                    }
                }, 100);
            }
        } catch (error) {
            console.error('Audio summary generation failed:', error);
            // Show error message in chat
            const errorMsg = {
                id: Date.now(),
                role: 'assistant',
                content: "Oops! I couldn't create an audio summary right now. Try again in a moment!",
                timestamp: new Date(),
                isError: true,
            };
            if (chatContext?.addMessage) {
                chatContext.addMessage(errorMsg);
            }
        } finally {
            setIsGeneratingAudioSummary(false);
        }
    };

    // Audio playback controls
    const toggleAudioPlayback = () => {
        if (!audioRef.current) return;

        if (isAudioPlaying) {
            audioRef.current.pause();
            setIsAudioPlaying(false);
        } else {
            audioRef.current.play();
            setIsAudioPlaying(true);
        }
    };

    const restartAudio = () => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = 0;
        audioRef.current.play();
        setIsAudioPlaying(true);
    };

    // Handle seeking by time value (for CompactActionBar)
    const seekAudioTo = (timeInSeconds) => {
        if (!audioRef.current) return;
        audioRef.current.currentTime = timeInSeconds;
        setAudioCurrentTime(timeInSeconds);
    };

    // Dismiss/close the audio player
    const dismissAudio = () => {
        if (audioRef.current) {
            audioRef.current.pause();
        }
        setIsAudioPlaying(false);
        setAudioSummary(null);
        setAudioCurrentTime(0);
    };

    // Check if any tool is loading
    const isToolLoading = isGeneratingFlashcards || isGeneratingInfographic || isGeneratingSummary || isGeneratingQuiz || isGeneratingAudioSummary;

    // Determine if chat should be disabled
    const isChatDisabled = !demoMode && !activeLesson && !isProcessing;
    const isInputDisabled = isChatDisabled || chatContext?.isLoading;

    // Handle voice transcription for chat
    const handleVoiceRecording = useCallback(async ({ formData }) => {
        if (isVoiceTranscribing || isInputDisabled) return;

        setIsVoiceTranscribing(true);
        try {
            const response = await voiceAPI.transcribeChatMessage(formData);

            if (response.success && response.data?.text) {
                const transcribedText = response.data.text;
                const confidence = response.data.confidence || 0;

                // Set the transcribed text as the input
                handleInputChange(transcribedText);

                // Auto-send if confidence is high (≥80%), otherwise let user review
                if (confidence >= 0.8 && transcribedText.trim()) {
                    setTimeout(() => {
                        handleSend();
                    }, 300);
                }
                // If low confidence, text is in input for user to review/edit
            }
        } catch (error) {
            console.error('Voice transcription error:', error);
        } finally {
            setIsVoiceTranscribing(false);
        }
    }, [isVoiceTranscribing, isInputDisabled, handleInputChange, handleSend]);

    // Get display messages with proper format
    const displayMessages = messages.map(msg => ({
        id: msg.id || msg.timestamp?.getTime() || Date.now(),
        type: msg.role === 'user' ? 'user' : 'bot',
        text: msg.content,
        isStreaming: msg.isStreaming,
        isError: msg.isError,
        safetyFlags: msg.metadata?.safetyFlags,
        // Special content types
        messageType: msg.type || 'text',
        flashcards: msg.flashcards,
        summary: msg.summary,
        quiz: msg.quiz,
        imageData: msg.imageData,
        mimeType: msg.mimeType,
    }));

    return (
        <div className={`flex-1 flex flex-col bg-white rounded-2xl md:rounded-3xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] md:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-3 md:border-4 border-black overflow-hidden ${demoMode ? 'h-full' : ''}`}>
            {/* Header - Ultra-compact "Pocket Buddy" style on mobile */}
            {isMobile ? (
                <div className="bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-300 border-b-3 border-black px-3 py-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {/* Compact Ollie with glow ring */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-green-400 rounded-full blur-sm animate-pulse opacity-60" style={{ transform: 'scale(1.1)' }} />
                            <img
                                src="/assets/images/ollie-avatar.png"
                                alt="Ollie"
                                className="relative w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] object-cover"
                            />
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-black rounded-full" />
                        </div>
                        <span className="font-black text-sm tracking-tight text-gray-900">Ollie</span>
                    </div>

                    <div className="flex items-center gap-1">
                        {!demoMode && <SafetyIndicator flags={safetyFlags} showDetails={false} />}
                        {!demoMode && messages.length > 1 && (
                            <button
                                onClick={handleClearChat}
                                className="p-1.5 hover:bg-black/10 rounded-full transition-colors"
                                title="Clear chat"
                            >
                                <Trash2 className="w-4 h-4 text-gray-700" />
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                /* Desktop Header - Full experience */
                <div className="bg-nanobanana-yellow border-b-4 border-black p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={demoMode ? "scale-75 origin-left" : ""}>
                            <Ollie />
                        </div>
                        <div>
                            <h2 className="font-bold text-xl font-comic">Chat with Ollie</h2>
                            <div className="flex items-center gap-2 text-xs font-bold opacity-70">
                                <span className="flex items-center gap-1">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    Online
                                </span>
                                {activeLesson && (
                                    <span className="flex items-center gap-1 ml-2">
                                        <Clock className="w-3 h-3" />
                                        {getCurrentLessonTimeSpent()}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {!demoMode && <SafetyIndicator flags={safetyFlags} showDetails={true} />}
                        {!demoMode && messages.length > 1 && (
                            <button
                                onClick={handleClearChat}
                                className="p-2 hover:bg-black/10 rounded-full transition-colors"
                                title="Clear chat"
                            >
                                <Trash2 className="w-5 h-5 text-gray-600" />
                            </button>
                        )}
                        {!demoMode && (
                            <button className="p-2 hover:bg-black/10 rounded-full transition-colors">
                                <Sparkles className="w-6 h-6" />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Error Banner */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-amber-50 border-b-2 border-amber-200 px-4 py-2 flex items-center justify-between"
                    >
                        <span className="text-sm text-amber-800">{error}</span>
                        <button
                            onClick={handleRetry}
                            className="text-xs font-medium text-amber-700 hover:text-amber-900 flex items-center gap-1"
                        >
                            <RefreshCw className="w-3 h-3" />
                            Retry
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Messages Area - Optimized for mobile with softer bubble design */}
            <div className={`flex-1 overflow-y-auto no-scrollbar ${isMobile ? 'p-2 space-y-2 bg-gradient-to-b from-amber-50/30 to-white' : 'p-4 space-y-4'}`}>
                {/* Welcome message if no messages - shows personalized greeting naturally */}
                {displayMessages.length === 0 && !isSessionStarting && chatContext?.welcomeMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex justify-start"
                    >
                        <div className="flex items-end gap-1.5">
                            {!isMobile && (
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                            )}
                            <div className={`max-w-[88%] md:max-w-[80%] rounded-2xl ${isMobile ? 'rounded-tl-lg bg-gradient-to-br from-gray-100 to-gray-50 border border-gray-200 shadow-sm px-3 py-2' : 'border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none bg-gray-100 p-3'} text-black`}>
                                <p className={`whitespace-pre-wrap ${isMobile ? 'text-[13px] leading-relaxed font-medium' : 'font-medium text-base'}`}>
                                    {chatContext.welcomeMessage}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {displayMessages.map((msg, index) => (
                    <motion.div
                        key={msg.id || index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {/* Regular text message - Soft bubble design on mobile */}
                        {msg.messageType === 'text' && (
                            <div className={`flex items-end gap-1.5 md:gap-2 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                {/* Ollie avatar for bot messages - hidden on mobile to save space */}
                                {msg.type === 'bot' && !isMobile && (
                                    <img
                                        src="/assets/images/ollie-avatar.png"
                                        alt="Ollie"
                                        className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                    />
                                )}
                                <div
                                    className={`max-w-[88%] md:max-w-[80%] rounded-2xl ${
                                        isMobile
                                            ? msg.type === 'user'
                                                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-sm px-3 py-2 shadow-md'
                                                : msg.isError
                                                    ? 'bg-red-50 text-red-800 rounded-bl-sm border border-red-200 px-3 py-2'
                                                    : 'bg-gradient-to-br from-gray-100 to-gray-50 text-black rounded-tl-sm border border-gray-200 px-3 py-2 shadow-sm'
                                            : `border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] p-3 ${
                                                msg.type === 'user'
                                                    ? 'bg-nanobanana-blue text-white rounded-br-none'
                                                    : msg.isError
                                                        ? 'bg-red-50 text-red-800 rounded-bl-none border-red-300'
                                                        : 'bg-gray-100 text-black rounded-bl-none'
                                            }`
                                    }`}
                                >
                                    <p className={`whitespace-pre-wrap ${isMobile ? 'text-[13px] leading-relaxed font-medium' : 'font-medium text-base'}`}>
                                        {msg.text}
                                        {msg.isStreaming && (
                                            <span className="inline-block w-1.5 h-4 ml-1 bg-current animate-pulse" />
                                        )}
                                    </p>
                                    {msg.safetyFlags && msg.safetyFlags.length > 0 && !isMobile && (
                                        <div className="mt-2 pt-2 border-t border-gray-300 flex items-center gap-1 text-xs text-gray-500">
                                            <span>Content reviewed for safety</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Flashcards message */}
                        {msg.messageType === 'flashcards' && msg.flashcards && (
                            <div className="flex items-start gap-2">
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                                <div className="w-full max-w-md p-3 bg-gray-100 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                                            <FileText className="w-4 h-4" />
                                            <span>Flashcards for you!</span>
                                        </div>
                                        <button
                                            onClick={() => handleExpandView('flashcards', msg.flashcards)}
                                            className="p-1.5 bg-white border-2 border-black rounded-lg hover:bg-nanobanana-yellow transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                                            title="Expand view"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <FlashcardInline flashcards={msg.flashcards} />
                                </div>
                            </div>
                        )}

                        {/* Summary message */}
                        {msg.messageType === 'summary' && msg.summary && (
                            <div className="flex items-start gap-2">
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                                <div className="w-full max-w-lg p-3 bg-gray-100 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                                            <BookOpen className="w-4 h-4" />
                                            <span>Here's your lesson summary!</span>
                                        </div>
                                        <button
                                            onClick={() => handleExpandView('summary', msg.summary)}
                                            className="p-1.5 bg-white border-2 border-black rounded-lg hover:bg-nanobanana-yellow transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                                            title="Expand view"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <SummaryInline summary={msg.summary} />
                                </div>
                            </div>
                        )}

                        {/* Infographic message */}
                        {msg.messageType === 'infographic' && msg.imageData && (
                            <div className="flex items-start gap-2">
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                                <div className="w-full max-w-md p-3 bg-gray-100 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                                            <Image className="w-4 h-4" />
                                            <span>Here's your infographic!</span>
                                        </div>
                                        <button
                                            onClick={() => handleExpandView('infographic', { imageData: msg.imageData, mimeType: msg.mimeType, text: msg.text })}
                                            className="p-1.5 bg-white border-2 border-black rounded-lg hover:bg-nanobanana-yellow transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                                            title="Expand view"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <img
                                        src={`data:${msg.mimeType || 'image/png'};base64,${msg.imageData}`}
                                        alt="Lesson infographic"
                                        className="w-full rounded-xl border-2 border-black"
                                    />
                                    {msg.text && (
                                        <p className="mt-2 text-base text-gray-600">{msg.text}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Image message (from chat drawing requests) */}
                        {msg.messageType === 'image' && msg.imageData && (
                            <div className="flex items-start gap-2">
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                                <div className="w-full max-w-md p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-purple-600">
                                            <Sparkles className="w-4 h-4" />
                                            <span>Ollie drew this for you!</span>
                                        </div>
                                        <button
                                            onClick={() => handleExpandView('image', { imageData: msg.imageData, mimeType: msg.mimeType, text: msg.text })}
                                            className="p-1.5 bg-white border-2 border-black rounded-lg hover:bg-nanobanana-yellow transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                                            title="Expand view"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <img
                                        src={`data:${msg.mimeType || 'image/png'};base64,${msg.imageData}`}
                                        alt="Ollie's drawing"
                                        className="w-full rounded-xl border-2 border-black"
                                    />
                                    {msg.text && (
                                        <p className="mt-3 text-base text-gray-700 font-medium">{msg.text}</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Quiz message */}
                        {msg.messageType === 'quiz' && msg.quiz && (
                            <div className="flex items-start gap-2">
                                <img
                                    src="/assets/images/ollie-avatar.png"
                                    alt="Ollie"
                                    className="w-8 h-8 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex-shrink-0"
                                />
                                <div className="w-full max-w-lg p-3 bg-gray-100 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] rounded-bl-none">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2 text-sm font-bold text-gray-600">
                                            <HelpCircle className="w-4 h-4" />
                                            <span>Let's test your knowledge!</span>
                                        </div>
                                        <button
                                            onClick={() => handleExpandView('quiz', msg.quiz)}
                                            className="p-1.5 bg-white border-2 border-black rounded-lg hover:bg-nanobanana-yellow transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none"
                                            title="Expand view"
                                        >
                                            <ZoomIn className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <QuizInline
                                        quiz={msg.quiz}
                                        onComplete={(result) => handleQuizComplete(msg.quiz, result.answers)}
                                    />
                                </div>
                            </div>
                        )}
                    </motion.div>
                ))}

                {/* Typing indicator - Minimal bubble on mobile, full avatar on desktop */}
                {(isTyping || demoTyping || isToolLoading) && !isStreaming && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex justify-start"
                    >
                        {isMobile ? (
                            /* Mobile: Compact typing bubble */
                            <div className="bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl rounded-tl-sm border border-gray-200 px-3 py-2 shadow-sm">
                                <div className="flex items-center gap-1.5">
                                    <div className="flex gap-1">
                                        <motion.div
                                            animate={{ scale: [1, 1.3, 1] }}
                                            transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                                            className="w-2 h-2 bg-gray-400 rounded-full"
                                        />
                                        <motion.div
                                            animate={{ scale: [1, 1.3, 1] }}
                                            transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }}
                                            className="w-2 h-2 bg-gray-400 rounded-full"
                                        />
                                        <motion.div
                                            animate={{ scale: [1, 1.3, 1] }}
                                            transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }}
                                            className="w-2 h-2 bg-gray-400 rounded-full"
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Desktop: Full Ollie avatar with dots */
                            <div className="relative">
                                <motion.div
                                    className="w-12 h-12"
                                    animate={{ y: [-2, 2] }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        repeatType: 'reverse',
                                        ease: 'easeInOut',
                                    }}
                                >
                                    <img
                                        src="/assets/images/ollie-avatar.png"
                                        alt="Ollie thinking"
                                        className="w-full h-full object-cover rounded-full border-3 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                                    />
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="absolute -bottom-1 -right-1 bg-white rounded-full border-2 border-black shadow-md px-2 py-1.5"
                                >
                                    <div className="flex gap-1">
                                        <motion.div
                                            animate={{ y: [0, -3, 0] }}
                                            transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                                            className="w-2 h-2 bg-nanobanana-blue rounded-full"
                                        />
                                        <motion.div
                                            animate={{ y: [0, -3, 0] }}
                                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }}
                                            className="w-2 h-2 bg-nanobanana-blue rounded-full"
                                        />
                                        <motion.div
                                            animate={{ y: [0, -3, 0] }}
                                            transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }}
                                            className="w-2 h-2 bg-nanobanana-blue rounded-full"
                                        />
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </motion.div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions - Hidden on mobile to save space */}
            {!demoMode && !isMobile && displayMessages.length <= 2 && suggestedQuestions.length > 0 && (
                <div className="px-4 pb-2">
                    <button
                        onClick={() => setShowSuggestedQuestions(!showSuggestedQuestions)}
                        className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        {showSuggestedQuestions ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        Try asking ({suggestedQuestions.length})
                    </button>
                    <AnimatePresence>
                        {showSuggestedQuestions && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {suggestedQuestions.slice(0, 4).map((question, index) => (
                                        <button
                                            key={index}
                                            onClick={() => handleSuggestedQuestion(question)}
                                            className="px-3 py-1 text-xs font-medium bg-gray-100 hover:bg-nanobanana-yellow border-2 border-black rounded-full transition-colors"
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Compact Action Bar - Hidden on mobile to maximize chat space */}
            {/* Users can access these tools on tablet/desktop */}
            {!demoMode && !isMobile && (
                <>
                    <CompactActionBar
                        onGenerateFlashcards={handleGenerateFlashcards}
                        onGenerateInfographic={handleGenerateInfographic}
                        onGenerateSummary={handleGenerateSummary}
                        onGenerateAudioSummary={handleGenerateAudioSummary}
                        onGenerateQuiz={handleGenerateQuiz}
                        isGeneratingFlashcards={isGeneratingFlashcards}
                        isGeneratingInfographic={isGeneratingInfographic}
                        isGeneratingSummary={isGeneratingSummary}
                        isGeneratingAudioSummary={isGeneratingAudioSummary}
                        isGeneratingQuiz={isGeneratingQuiz}
                        isChatDisabled={isChatDisabled}
                        audioSummary={audioSummary}
                        audioRef={audioRef}
                        isAudioPlaying={isAudioPlaying}
                        audioCurrentTime={audioCurrentTime}
                        audioDuration={audioDuration}
                        onToggleAudioPlayback={toggleAudioPlayback}
                        onRestartAudio={restartAudio}
                        onSeekAudio={seekAudioTo}
                        onDismissAudio={dismissAudio}
                    />
                    {/* Hidden audio element for playback */}
                    {audioSummary?.audioUrl && (
                        <audio
                            ref={audioRef}
                            src={audioSummary.audioUrl}
                            onEnded={() => {
                                setIsAudioPlaying(false);
                                setAudioCurrentTime(0);
                            }}
                            onPause={() => setIsAudioPlaying(false)}
                            onPlay={() => setIsAudioPlaying(true)}
                            onTimeUpdate={(e) => setAudioCurrentTime(e.target.currentTime)}
                            onLoadedMetadata={(e) => setAudioDuration(e.target.duration)}
                            className="hidden"
                        />
                    )}
                </>
            )}

            {/* Input Area - Sleek pill design on mobile */}
            <div className={`bg-white ${isMobile ? 'px-2 py-2 border-t border-gray-100' : 'p-4 border-t-2 border-gray-200'}`}>
                {demoMode ? (
                    demoLimitReached ? (
                        // Show sign-up CTA when limit reached
                        <motion.button
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => navigate(buildPath('/onboarding'))}
                            className={`w-full flex items-center justify-center gap-2 font-bold transition-all active:scale-[0.98] ${
                                isMobile
                                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full py-3 px-4 text-sm shadow-lg'
                                    : 'bg-nanobanana-green text-white border-2 border-black rounded-xl p-3 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-y-[1px] active:shadow-none hover:bg-green-600'
                            }`}
                        >
                            <Sparkles className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
                            {isMobile ? 'Sign Up Free!' : 'Sign Up Free to Keep Learning!'}
                            <ArrowRight className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
                        </motion.button>
                    ) : (
                        // Interactive demo input
                        <div className={`flex items-center gap-1.5 ${isMobile ? 'bg-gray-100 rounded-full px-3 py-1' : 'gap-2'}`}>
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => handleInputChange(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={isMobile ? "Ask anything..." : "Ask me anything! Try: What are dinosaurs?"}
                                disabled={demoTyping}
                                className={`flex-1 bg-transparent focus:outline-none disabled:cursor-not-allowed ${
                                    isMobile
                                        ? 'text-sm py-2 placeholder:text-gray-400'
                                        : 'border-2 border-black rounded-xl p-3 text-sm shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)] focus:ring-2 focus:ring-nanobanana-yellow disabled:bg-gray-100'
                                }`}
                            />
                            <button
                                onClick={handleSend}
                                disabled={demoTyping || !input.trim()}
                                className={`transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                                    isMobile
                                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full p-2 shadow-md active:scale-95'
                                        : 'bg-nanobanana-blue text-white border-2 border-black rounded-xl p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-blue-600 active:translate-y-[2px] active:shadow-none'
                                }`}
                            >
                                <Send className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
                            </button>
                        </div>
                    )
                ) : (
                    <div className={`flex items-center gap-1.5 ${isMobile ? 'bg-gray-100 rounded-full px-3 py-1' : 'gap-2'}`}>
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => handleInputChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={activeLesson ? (isMobile ? "Message Ollie..." : "Ask Ollie about the lesson...") : (isMobile ? "Upload a lesson first" : "Upload a lesson to start chatting...")}
                            disabled={isInputDisabled || isVoiceTranscribing}
                            className={`flex-1 bg-transparent focus:outline-none disabled:cursor-not-allowed ${
                                isMobile
                                    ? 'text-sm py-2 placeholder:text-gray-400'
                                    : 'border-2 border-black rounded-xl p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.1)] focus:ring-2 focus:ring-nanobanana-yellow disabled:bg-gray-100'
                            }`}
                        />
                        {/* Voice Input Button - smaller on mobile */}
                        {canUseVoice && !isChatDisabled && (
                            <VoiceButton
                                context="chat"
                                onTranscription={handleVoiceRecording}
                                disabled={isInputDisabled || isVoiceTranscribing}
                                compact={isMobile}
                                language={voiceLanguage}
                            />
                        )}
                        <button
                            onClick={handleSend}
                            disabled={isInputDisabled || !input.trim() || isVoiceTranscribing}
                            className={`transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                                isMobile
                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full p-2 shadow-md active:scale-95'
                                    : 'bg-nanobanana-blue text-white border-2 border-black rounded-xl p-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:bg-blue-600 active:translate-y-[2px] active:shadow-none'
                            }`}
                        >
                            {isVoiceTranscribing ? (
                                <Loader2 className={isMobile ? 'w-4 h-4 animate-spin' : 'w-5 h-5 animate-spin'} />
                            ) : (
                                <Send className={isMobile ? 'w-4 h-4' : 'w-5 h-5'} />
                            )}
                        </button>
                    </div>
                )}

                {/* Demo mode message counter - subtle on mobile */}
                {demoMode && !demoLimitReached && (
                    <div className={`flex items-center justify-center text-gray-400 ${isMobile ? 'mt-1 text-[10px]' : 'mt-1 text-[10px] justify-between px-1'}`}>
                        {!isMobile && <span>Press Enter to send</span>}
                        <span>{DEMO_MESSAGE_LIMIT - demoUserMessageCount} free {isMobile ? 'left' : 'messages left'}</span>
                    </div>
                )}

                {/* Input hints - hidden on mobile to save space */}
                {!demoMode && !isChatDisabled && !isMobile && (
                    <div className="mt-1 flex items-center justify-between text-[10px] text-gray-400 px-1">
                        <span>
                            {isVoiceTranscribing ? (
                                <span className="flex items-center gap-1">
                                    <Mic className="w-3 h-3 animate-pulse text-red-500" />
                                    Listening...
                                </span>
                            ) : canUseVoice ? (
                                'Press Enter or tap mic to speak'
                            ) : (
                                'Press Enter to send'
                            )}
                        </span>
                        {safetyFlags.length > 0 && (
                            <span className="flex items-center gap-1">
                                Safety filters active
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Expanded View Modal */}
            <ExpandedViewModal
                isOpen={expandedView.isOpen}
                onClose={handleCloseExpandedView}
                type={expandedView.type}
                data={expandedView.data}
                onQuizComplete={handleQuizComplete}
            />
        </div>
    );
};

export default ChatInterface;
