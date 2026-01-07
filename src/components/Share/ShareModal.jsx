/**
 * ShareModal Component
 *
 * A modal for sharing achievements via various channels.
 * Supports WhatsApp, Email, Copy Link, and native share (on mobile).
 *
 * Props:
 * - isOpen: boolean - Whether modal is open
 * - onClose: function - Close handler
 * - shareData: object - Data about what's being shared
 *   - type: 'badge' | 'streak' | 'quiz' | 'progress' | 'levelUp'
 *   - title: string
 *   - description: string
 *   - shareUrl: string
 *   - imageUrl: string (optional)
 * - childName: string (optional) - Child's display name for personalization
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MessageCircle,
  Mail,
  Link,
  Check,
  Share2,
  Instagram,
  ExternalLink,
} from 'lucide-react';
import { shareAPI } from '../../services/api/shareAPI';

// WhatsApp icon component (Lucide doesn't have it)
const WhatsAppIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const ShareModal = ({
  isOpen,
  onClose,
  shareData,
  childName,
  shareId,
}) => {
  const [copied, setCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Track share event
  const trackShare = useCallback(async (channel) => {
    if (shareId) {
      try {
        await shareAPI.trackShareEvent(shareId, channel);
      } catch (error) {
        console.error('Failed to track share:', error);
      }
    }
  }, [shareId]);

  // Copy link to clipboard
  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareData.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackShare('COPY_LINK');
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }, [shareData?.shareUrl, trackShare]);

  // Share via WhatsApp
  const handleWhatsAppShare = useCallback(() => {
    const text = childName
      ? `${childName} just ${shareData.title}! Check it out: ${shareData.shareUrl}`
      : `${shareData.title}! Check it out: ${shareData.shareUrl}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
    trackShare('WHATSAPP');
  }, [shareData, childName, trackShare]);

  // Share via Email
  const handleEmailShare = useCallback(() => {
    const subject = childName
      ? `${childName}'s Amazing Achievement on Orbit Learn!`
      : `Check out this achievement on Orbit Learn!`;
    const body = `${shareData.title}\n\n${shareData.description || ''}\n\nSee the achievement here: ${shareData.shareUrl}\n\nStart your child's learning journey at orbitlearn.com`;
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
    trackShare('EMAIL');
  }, [shareData, childName, trackShare]);

  // Share via Instagram (download/open)
  const handleInstagramShare = useCallback(() => {
    // Instagram doesn't have direct share API, so we copy the link
    // and open Instagram if on mobile
    navigator.clipboard.writeText(shareData.shareUrl);
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.open('instagram://app', '_blank');
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    trackShare('INSTAGRAM');
  }, [shareData?.shareUrl, trackShare]);

  // Native share (mobile)
  const handleNativeShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareData.title,
          text: shareData.description || '',
          url: shareData.shareUrl,
        });
        trackShare('OTHER');
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error sharing:', error);
        }
      }
    }
  }, [shareData, trackShare]);

  // Check if native share is available
  const hasNativeShare = typeof navigator.share === 'function';

  if (!isOpen || !shareData) return null;

  const shareChannels = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      icon: WhatsAppIcon,
      color: 'bg-[#25D366]',
      hoverColor: 'hover:bg-[#20BD5C]',
      onClick: handleWhatsAppShare,
    },
    {
      id: 'email',
      name: 'Email',
      icon: Mail,
      color: 'bg-blue-500',
      hoverColor: 'hover:bg-blue-600',
      onClick: handleEmailShare,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      icon: Instagram,
      color: 'bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400',
      hoverColor: 'hover:opacity-90',
      onClick: handleInstagramShare,
    },
    {
      id: 'copy',
      name: copied ? 'Copied!' : 'Copy Link',
      icon: copied ? Check : Link,
      color: copied ? 'bg-green-500' : 'bg-gray-600',
      hoverColor: copied ? '' : 'hover:bg-gray-700',
      onClick: handleCopyLink,
    },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 max-w-md w-full"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-nanobanana-yellow rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black font-comic">Share Achievement</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Preview Card */}
          <div className="bg-gradient-to-br from-nanobanana-yellow/20 to-nanobanana-green/20 rounded-2xl border-2 border-black p-4 mb-6">
            <p className="font-bold text-lg mb-1">{shareData.title}</p>
            {shareData.description && (
              <p className="text-gray-600 text-sm">{shareData.description}</p>
            )}
          </div>

          {/* Share Channels */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {shareChannels.map((channel) => (
              <motion.button
                key={channel.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={channel.onClick}
                className={`
                  ${channel.color} ${channel.hoverColor}
                  text-white font-bold py-3 px-4 rounded-xl
                  border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]
                  hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                  active:translate-y-[2px] active:shadow-none
                  transition-all flex items-center justify-center gap-2
                `}
              >
                <channel.icon className="w-5 h-5" />
                <span className="text-sm">{channel.name}</span>
              </motion.button>
            ))}
          </div>

          {/* Native Share Button (Mobile) */}
          {hasNativeShare && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNativeShare}
              className="w-full bg-nanobanana-green text-white font-bold py-3 px-4 rounded-xl border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:shadow-none transition-all flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-5 h-5" />
              More Sharing Options
            </motion.button>
          )}

          {/* Referral Incentive */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              Friends who sign up get 30% off their first month!
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ShareModal;
