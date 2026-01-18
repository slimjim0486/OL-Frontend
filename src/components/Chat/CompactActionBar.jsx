import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Image, BookOpen, Volume2, HelpCircle,
    Play, Pause, RotateCcw, ChevronDown, ChevronUp,
    Loader2, X
} from 'lucide-react';

/**
 * CompactActionBar - Space-efficient action buttons for chat interface
 *
 * Design: Horizontal scrollable pills that maximize chat surface area
 * - All actions in a single row of compact pills
 * - Collapsible mini audio player
 * - ~60% less vertical space than original grid layout
 */

// Individual action pill button
const ActionPill = ({
    icon: Icon,
    label,
    onClick,
    disabled,
    isLoading,
    variant = 'default',
    className = ''
}) => {
    const variants = {
        default: 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200',
        primary: 'bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white border-teal-600',
        accent: 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-purple-600',
    };

    return (
        <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            disabled={disabled || isLoading}
            className={`
                flex items-center gap-1.5 px-3 py-2
                text-xs font-semibold whitespace-nowrap
                border rounded-full
                transition-all duration-200
                disabled:opacity-50 disabled:cursor-not-allowed
                shadow-sm hover:shadow-md
                ${variants[variant]}
                ${className}
            `}
        >
            {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
                <Icon className="w-3.5 h-3.5" />
            )}
            <span>{label}</span>
        </motion.button>
    );
};

// Mini Audio Player - Collapsible
const MiniAudioPlayer = ({
    audioSummary,
    audioRef,
    isPlaying,
    currentTime,
    duration,
    onTogglePlay,
    onRestart,
    onSeek,
    onDismiss
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const progressBarRef = useRef(null);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleSeek = (e) => {
        if (!progressBarRef.current || duration === 0) return;
        const rect = progressBarRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percentage = Math.max(0, Math.min(1, clickX / rect.width));
        onSeek(percentage * duration);
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="relative"
        >
            <AnimatePresence mode="wait">
                {isExpanded ? (
                    // Expanded player
                    <motion.div
                        key="expanded"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl border border-teal-200 p-2.5 overflow-hidden"
                    >
                        <div className="flex items-center gap-2">
                            {/* Play/Pause */}
                            <button
                                onClick={onTogglePlay}
                                className="flex-shrink-0 w-9 h-9 flex items-center justify-center bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors shadow-md"
                            >
                                {isPlaying ? (
                                    <Pause className="w-4 h-4" />
                                ) : (
                                    <Play className="w-4 h-4 ml-0.5" />
                                )}
                            </button>

                            {/* Progress Section */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold text-teal-800 truncate">
                                        Ollie's Summary
                                    </span>
                                    <span className="text-[10px] text-teal-600 font-mono">
                                        {formatTime(currentTime)} / {formatTime(duration)}
                                    </span>
                                </div>
                                <div
                                    ref={progressBarRef}
                                    onClick={handleSeek}
                                    className="h-1.5 bg-teal-200 rounded-full cursor-pointer relative overflow-hidden group"
                                >
                                    <motion.div
                                        className="absolute top-0 left-0 h-full bg-teal-500 rounded-full"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>

                            {/* Controls */}
                            <button
                                onClick={onRestart}
                                className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-teal-600 hover:text-teal-800 hover:bg-teal-100 rounded-full transition-colors"
                                title="Restart"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button
                                onClick={() => setIsExpanded(false)}
                                className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-teal-600 hover:text-teal-800 hover:bg-teal-100 rounded-full transition-colors"
                                title="Minimize"
                            >
                                <ChevronDown className="w-4 h-4" />
                            </button>
                            <button
                                onClick={onDismiss}
                                className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                title="Close"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    // Minimized pill
                    <motion.div
                        key="minimized"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="flex items-center gap-2"
                    >
                        <button
                            onClick={() => setIsExpanded(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-teal-500 text-white rounded-full text-xs font-semibold hover:bg-teal-600 transition-colors shadow-md"
                        >
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onTogglePlay();
                                }}
                                className="w-5 h-5 flex items-center justify-center bg-white/20 rounded-full"
                            >
                                {isPlaying ? (
                                    <Pause className="w-3 h-3" />
                                ) : (
                                    <Play className="w-3 h-3 ml-0.5" />
                                )}
                            </button>
                            <div className="w-16 h-1 bg-white/30 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-white rounded-full"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <span className="font-mono text-[10px]">{formatTime(currentTime)}</span>
                            <ChevronUp className="w-3 h-3 ml-1" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

// Main Component
const CompactActionBar = ({
    onGenerateFlashcards,
    onGenerateInfographic,
    onGenerateSummary,
    onGenerateAudioSummary,
    onGenerateQuiz,
    isGeneratingFlashcards,
    isGeneratingInfographic,
    isGeneratingSummary,
    isGeneratingAudioSummary,
    isGeneratingQuiz,
    isChatDisabled,
    audioSummary,
    audioRef,
    isAudioPlaying,
    audioCurrentTime,
    audioDuration,
    onToggleAudioPlayback,
    onRestartAudio,
    onSeekAudio,
    onDismissAudio,
}) => {
    const isToolLoading = isGeneratingFlashcards || isGeneratingInfographic ||
        isGeneratingSummary || isGeneratingAudioSummary || isGeneratingQuiz;
    const isDisabled = isChatDisabled || isToolLoading;

    return (
        <div className="bg-gray-50/80 backdrop-blur-sm border-t border-gray-200 px-3 py-2 space-y-2">
            {/* Mini Audio Player - Only when audio available */}
            <AnimatePresence>
                {audioSummary?.audioUrl && (
                    <MiniAudioPlayer
                        audioSummary={audioSummary}
                        audioRef={audioRef}
                        isPlaying={isAudioPlaying}
                        currentTime={audioCurrentTime}
                        duration={audioDuration}
                        onTogglePlay={onToggleAudioPlayback}
                        onRestart={onRestartAudio}
                        onSeek={onSeekAudio}
                        onDismiss={onDismissAudio}
                    />
                )}
            </AnimatePresence>

            {/* Action Pills - Horizontal Scroll */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                <ActionPill
                    icon={FileText}
                    label="Flashcards"
                    onClick={onGenerateFlashcards}
                    disabled={isDisabled}
                    isLoading={isGeneratingFlashcards}
                />
                <ActionPill
                    icon={Image}
                    label="Infographic"
                    onClick={onGenerateInfographic}
                    disabled={isDisabled}
                    isLoading={isGeneratingInfographic}
                />
                <ActionPill
                    icon={BookOpen}
                    label="Summary"
                    onClick={onGenerateSummary}
                    disabled={isDisabled}
                    isLoading={isGeneratingSummary}
                />

                {/* Divider */}
                <div className="w-px h-6 bg-gray-300 flex-shrink-0" />

                {/* Primary Actions */}
                <ActionPill
                    icon={Volume2}
                    label="Listen"
                    onClick={onGenerateAudioSummary}
                    disabled={isDisabled}
                    isLoading={isGeneratingAudioSummary}
                    variant="primary"
                />
                <ActionPill
                    icon={HelpCircle}
                    label="Quiz Me"
                    onClick={onGenerateQuiz}
                    disabled={isDisabled}
                    isLoading={isGeneratingQuiz}
                    variant="accent"
                />
            </div>
        </div>
    );
};

export default CompactActionBar;
