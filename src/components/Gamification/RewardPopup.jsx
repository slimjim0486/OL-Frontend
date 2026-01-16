import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Trophy, Flame, Gift, Share2, Users } from 'lucide-react';
import { useGamificationContext } from '../../context/GamificationContext';
import { useAuth } from '../../context/AuthContext';
import ConfettiEffect from './ConfettiEffect';
import WelcomeCelebration from './WelcomeCelebration';
import { ShareModal, ShareButton } from '../Share';
import { shareAPI } from '../../services/api/shareAPI';

// Get badge image path
const getBadgeImagePath = (badgeCode) => `/assets/badges/${badgeCode}.png`;

const RewardPopup = () => {
    const { t } = useTranslation('child');
    const { pendingCelebration, clearCelebration } = useGamificationContext();
    const { currentProfile, isChildMode } = useAuth();

    // Share modal state
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareData, setShareData] = useState(null);
    const [shareId, setShareId] = useState(null);
    const [isCreatingShare, setIsCreatingShare] = useState(false);
    const [showParentPrompt, setShowParentPrompt] = useState(false);

    // Auto-dismiss after 8 seconds (longer to allow sharing)
    useEffect(() => {
        if (pendingCelebration && !isShareModalOpen && !showParentPrompt) {
            const timer = setTimeout(() => {
                clearCelebration();
            }, 8000);
            return () => clearTimeout(timer);
        }
    }, [pendingCelebration, clearCelebration, isShareModalOpen, showParentPrompt]);

    // Handle share button click
    const handleShareClick = useCallback(async () => {
        // If in child mode, show parent prompt instead
        if (isChildMode) {
            setShowParentPrompt(true);
            setTimeout(() => setShowParentPrompt(false), 3000);
            return;
        }

        if (!currentProfile?.id || !pendingCelebration) return;

        setIsCreatingShare(true);
        try {
            let result;

            switch (pendingCelebration.type) {
                case 'badge':
                    if (pendingCelebration.earnedBadgeId) {
                        result = await shareAPI.createBadgeShare(
                            currentProfile.id,
                            pendingCelebration.earnedBadgeId
                        );
                    }
                    break;

                case 'streakMilestone':
                    // Only share major milestones
                    const streak = pendingCelebration.streak;
                    if ([7, 30, 100].includes(streak)) {
                        result = await shareAPI.createStreakShare(
                            currentProfile.id,
                            streak
                        );
                    }
                    break;

                case 'levelUp':
                    if (pendingCelebration.level) {
                        result = await shareAPI.createLevelUpShare(
                            currentProfile.id,
                            pendingCelebration.level
                        );
                    }
                    break;

                default:
                    break;
            }

            if (result?.data) {
                setShareData({
                    type: pendingCelebration.type,
                    title: result.data.title || getShareTitle(),
                    description: result.data.description,
                    shareUrl: result.data.shareUrl,
                });
                setShareId(result.data.id);
                setIsShareModalOpen(true);
            }
        } catch (error) {
            console.error('Failed to create share:', error);
        } finally {
            setIsCreatingShare(false);
        }
    }, [currentProfile?.id, pendingCelebration, isChildMode]);

    // Get share title based on celebration type
    const getShareTitle = useCallback(() => {
        if (!pendingCelebration) return '';

        switch (pendingCelebration.type) {
            case 'badge':
                return `earned the "${pendingCelebration.badge?.name}" badge`;
            case 'streakMilestone':
                return `achieved a ${pendingCelebration.streak}-day streak`;
            case 'levelUp':
                return `reached Level ${pendingCelebration.level}`;
            default:
                return 'achieved something amazing';
        }
    }, [pendingCelebration]);

    // Check if this celebration type is shareable
    const isShareable = useCallback(() => {
        if (!pendingCelebration) return false;

        switch (pendingCelebration.type) {
            case 'badge':
                return !!pendingCelebration.earnedBadgeId;
            case 'streakMilestone':
                return [7, 30, 100].includes(pendingCelebration.streak);
            case 'levelUp':
                return !!pendingCelebration.level;
            default:
                return false;
        }
    }, [pendingCelebration]);

    if (!pendingCelebration) return null;

    const renderContent = () => {
        switch (pendingCelebration.type) {
            case 'levelUp':
                return (
                    <>
                        <motion.div
                            animate={{
                                scale: [1, 1.2, 1],
                                rotate: [0, 360],
                            }}
                            transition={{
                                duration: 1,
                                times: [0, 0.5, 1],
                            }}
                            className="w-24 h-24 bg-gradient-to-br from-nanobanana-yellow to-orange-400 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-4"
                        >
                            <Star className="w-12 h-12 fill-white text-black" />
                        </motion.div>
                        <h2 className="text-4xl font-black font-comic mb-2">
                            {t('gamification.levelUp')}
                        </h2>
                        <p className="text-xl font-bold text-gray-700 mb-2">
                            {t('gamification.nowLevel', { level: pendingCelebration.level })}
                        </p>
                        <p className="text-sm text-gray-600">
                            {t('gamification.xpEarned', { xp: pendingCelebration.xpEarned })}
                        </p>
                    </>
                );

            case 'badge': {
                // Use badge code to get image path
                const badgeCode = pendingCelebration.badge.code || pendingCelebration.badge.id;
                const badgeImagePath = getBadgeImagePath(badgeCode);

                return (
                    <>
                        <motion.div
                            animate={{
                                scale: [0, 1.2, 1],
                                rotate: [0, 180, 360],
                            }}
                            transition={{
                                duration: 0.8,
                            }}
                            className={`
                                w-28 h-28 rounded-2xl border-4 overflow-hidden
                                ${pendingCelebration.badge.rarity === 'legendary' ? 'border-yellow-500 shadow-[0_0_25px_rgba(245,158,11,0.7)]' :
                                    pendingCelebration.badge.rarity === 'epic' ? 'border-purple-500 shadow-[0_0_20px_rgba(139,92,246,0.6)]' :
                                    pendingCelebration.badge.rarity === 'rare' ? 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]' :
                                    'border-gray-500'}
                                shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                                flex items-center justify-center mb-4
                            `}
                        >
                            <img
                                src={badgeImagePath}
                                alt={pendingCelebration.badge.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    // Fallback to emoji if image fails
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = `<span class="text-5xl">${pendingCelebration.badge.icon || '🏆'}</span>`;
                                }}
                            />
                        </motion.div>
                        <h2 className="text-4xl font-black font-comic mb-2">
                            {t('gamification.newBadge')}
                        </h2>
                        <p className="text-xl font-bold text-gray-700 mb-2">
                            {pendingCelebration.badge.name}
                        </p>
                        <p className="text-sm text-gray-600">
                            {pendingCelebration.badge.description}
                        </p>
                    </>
                );
            }

            case 'streakMilestone':
                return (
                    <>
                        <motion.div
                            animate={{
                                scale: [1, 1.2, 1],
                                rotate: [0, 10, -10, 0],
                            }}
                            transition={{
                                duration: 1,
                                repeat: 2,
                            }}
                            className="w-24 h-24 bg-gradient-to-br from-orange-400 to-red-500 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-4"
                        >
                            <Flame className="w-12 h-12 fill-white text-orange-600" />
                        </motion.div>
                        <h2 className="text-4xl font-black font-comic mb-2">
                            {t('gamification.amazingStreak')}
                        </h2>
                        <p className="text-xl font-bold text-gray-700 mb-2">
                            {t('gamification.streakDaysInRow', { days: pendingCelebration.streak })}
                        </p>
                        <p className="text-sm text-gray-600">
                            {t('gamification.unstoppable')}
                        </p>
                    </>
                );

            case 'dailyChallenge':
                return (
                    <>
                        <motion.div
                            animate={{
                                scale: [1, 1.1, 1],
                            }}
                            transition={{
                                duration: 0.5,
                                repeat: 3,
                            }}
                            className="w-24 h-24 bg-gradient-to-br from-nanobanana-green to-green-600 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-4"
                        >
                            <Gift className="w-12 h-12 text-white" />
                        </motion.div>
                        <h2 className="text-4xl font-black font-comic mb-2">
                            {t('gamification.challengeCompleteTitle')}
                        </h2>
                        <p className="text-xl font-bold text-gray-700 mb-2">
                            {t('gamification.dailyGoalAchieved')}
                        </p>
                        <p className="text-sm text-gray-600">
                            {t('gamification.xpBonusEarned', { xp: pendingCelebration.xpReward })}
                        </p>
                    </>
                );

            case 'bigXP':
                return (
                    <>
                        <motion.div
                            animate={{
                                scale: [1, 1.15, 1],
                            }}
                            transition={{
                                duration: 0.6,
                                repeat: 2,
                            }}
                            className="w-24 h-24 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-4"
                        >
                            <Trophy className="w-12 h-12 text-white" />
                        </motion.div>
                        <h2 className="text-4xl font-black font-comic mb-2">
                            {t('gamification.awesomeWork')}
                        </h2>
                        <p className="text-xl font-bold text-gray-700 mb-2">
                            {t('gamification.xpEarned', { xp: pendingCelebration.xpEarned })}
                        </p>
                        <p className="text-sm text-gray-600">
                            {pendingCelebration.reason}
                        </p>
                    </>
                );

            case 'welcome':
                return (
                    <WelcomeCelebration
                        badge={pendingCelebration.badge}
                        xpAwarded={pendingCelebration.xpAwarded}
                        onClose={clearCelebration}
                    />
                );

            default:
                return null;
        }
    };

    return (
        <AnimatePresence>
            {pendingCelebration && (
                <>
                    {/* Confetti */}
                    <ConfettiEffect />

                    {/* Popup */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        onClick={clearCelebration}
                    >
                        <motion.div
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0, rotate: 180 }}
                            transition={{
                                type: 'spring',
                                damping: 15,
                                stiffness: 200,
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8 max-w-md w-full text-center relative"
                        >
                            {/* Close button - hide for welcome celebration (has its own button) */}
                            {pendingCelebration.type !== 'welcome' && (
                                <button
                                    onClick={clearCelebration}
                                    className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            )}

                            {renderContent()}

                            {/* Parent Prompt Toast (for child mode) - hide for welcome */}
                            {pendingCelebration.type !== 'welcome' && (
                                <AnimatePresence>
                                    {showParentPrompt && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            className="mt-4 bg-nanobanana-yellow/20 border-2 border-nanobanana-yellow rounded-xl p-3"
                                        >
                                            <p className="text-sm font-medium text-gray-700">
                                                {t('gamification.askParentShare')}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            )}

                            {/* Buttons - hide for welcome celebration (has its own button) */}
                            {pendingCelebration.type !== 'welcome' && (
                                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                                    {/* Share Button (only for shareable celebrations) */}
                                    {isShareable() && (
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={handleShareClick}
                                            disabled={isCreatingShare}
                                            className="px-6 py-3 bg-white text-gray-800 font-bold rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {isChildMode ? (
                                                <>
                                                    <Users className="w-5 h-5" />
                                                    {t('gamification.showMomDad')}
                                                </>
                                            ) : (
                                                <>
                                                    <Share2 className="w-5 h-5" />
                                                    {isCreatingShare ? t('gamification.creating') : t('gamification.share')}
                                                </>
                                            )}
                                        </motion.button>
                                    )}

                                    {/* Continue button */}
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={clearCelebration}
                                        className="px-8 py-3 bg-nanobanana-green text-white font-bold rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none transition-all"
                                    >
                                        {isShareable() ? t('gamification.continue') : t('gamification.awesomeContinue')}
                                    </motion.button>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                </>
            )}

            {/* Share Modal */}
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => {
                    setIsShareModalOpen(false);
                    setShareData(null);
                    setShareId(null);
                }}
                shareData={shareData}
                childName={currentProfile?.displayName}
                shareId={shareId}
            />
        </AnimatePresence>
    );
};

export default RewardPopup;
