import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Shield, Clock, ChevronDown, Check, X, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

/**
 * VoiceSettings - Beautiful voice consent management for parents
 * Allows enabling/disabling voice features per child with privacy-first messaging
 */
const VoiceSettings = ({ children = [], onSuccess, onError }) => {
  const [voiceConsents, setVoiceConsents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingChildId, setSavingChildId] = useState(null);
  const [expandedInfo, setExpandedInfo] = useState(false);

  // Fetch voice consents
  const fetchVoiceConsents = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/parent/voice-consent');
      if (response.data.success) {
        setVoiceConsents(response.data.data?.children || []);
      }
    } catch (err) {
      console.error('Error fetching voice consents:', err);
      onError?.('Failed to load voice settings');
    } finally {
      setIsLoading(false);
    }
  }, [onError]);

  useEffect(() => {
    if (children.length > 0) {
      fetchVoiceConsents();
    }
  }, [children.length, fetchVoiceConsents]);

  const handleToggleConsent = async (childId, currentlyEnabled) => {
    setSavingChildId(childId);
    try {
      if (currentlyEnabled) {
        await api.delete(`/parent/voice-consent/${childId}`);
        onSuccess?.('Voice input disabled');
      } else {
        await api.post(`/parent/voice-consent/${childId}`, { acknowledgment: true });
        onSuccess?.('Voice input enabled');
      }
      fetchVoiceConsents();
    } catch (err) {
      console.error('Error toggling voice consent:', err);
      onError?.(err.response?.data?.error || 'Failed to update voice settings');
    } finally {
      setSavingChildId(null);
    }
  };

  const getConsentForChild = (childId) => {
    return voiceConsents.find(vc => vc.childId === childId);
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (children.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
    >
      {/* Header with gradient */}
      <div className="bg-gradient-to-r from-nanobanana-blue via-indigo-500 to-purple-500 p-5 border-b-4 border-black">
        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
            className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl border-2 border-white/30"
          >
            <Mic className="w-7 h-7 text-white" />
          </motion.div>
          <div>
            <h2 className="text-xl font-bold text-white font-comic">Voice Features</h2>
            <p className="text-white/80 text-sm">Let your child talk to Ollie</p>
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* Privacy-first info box */}
        <motion.div
          className="mb-5 rounded-2xl border-3 border-nanobanana-green overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={() => setExpandedInfo(!expandedInfo)}
            className="w-full bg-gradient-to-r from-green-50 to-emerald-50 p-4 flex items-center justify-between
                       hover:from-green-100 hover:to-emerald-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-nanobanana-green/20 rounded-xl">
                <Shield className="w-5 h-5 text-nanobanana-green" />
              </div>
              <span className="font-bold text-green-800">Privacy First</span>
            </div>
            <motion.div
              animate={{ rotate: expandedInfo ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-green-600" />
            </motion.div>
          </button>

          <AnimatePresence>
            {expandedInfo && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-4 pt-0 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                    <p className="text-sm text-green-800">
                      <strong>Audio is never stored.</strong> We process speech instantly and delete it immediately.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                    <p className="text-sm text-green-800">
                      <strong>No voice profiles.</strong> We don't create voice fingerprints or biometric data.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                    <p className="text-sm text-green-800">
                      <strong>You're in control.</strong> Revoke access instantly at any time.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Loading state */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 border-4 border-nanobanana-blue border-t-transparent rounded-full"
            />
          </div>
        ) : (
          /* Child list */
          <div className="space-y-3">
            {children.map((child, index) => {
              const consent = getConsentForChild(child.id);
              const isEnabled = consent?.status === 'GRANTED';
              const isSaving = savingChildId === child.id;

              return (
                <motion.div
                  key={child.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + index * 0.1 }}
                  className={`
                    p-4 rounded-2xl border-3 transition-all duration-300
                    ${isEnabled
                      ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-nanobanana-blue'
                      : 'bg-gray-50 border-gray-200'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Child avatar or initial */}
                      <div className={`
                        w-12 h-12 rounded-xl border-3 border-black flex items-center justify-center
                        font-bold text-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                        ${isEnabled
                          ? 'bg-gradient-to-br from-nanobanana-blue to-indigo-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                        }
                      `}>
                        {child.displayName?.charAt(0)?.toUpperCase() || '?'}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-800">{child.displayName}</span>
                          {isEnabled && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="flex items-center gap-1 px-2 py-0.5 bg-nanobanana-blue/10 rounded-full"
                            >
                              <Sparkles className="w-3 h-3 text-nanobanana-blue" />
                              <span className="text-xs font-bold text-nanobanana-blue">Active</span>
                            </motion.div>
                          )}
                        </div>
                        {isEnabled && consent?.expiresAt && (
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              Expires {formatDate(consent.expiresAt)}
                            </span>
                          </div>
                        )}
                        {!isEnabled && (
                          <span className="text-xs text-gray-500">Voice input disabled</span>
                        )}
                      </div>
                    </div>

                    {/* Toggle switch */}
                    <button
                      onClick={() => handleToggleConsent(child.id, isEnabled)}
                      disabled={isSaving}
                      className={`
                        relative w-16 h-9 rounded-full border-3 border-black transition-all duration-300
                        ${isSaving ? 'opacity-50 cursor-wait' : 'cursor-pointer'}
                        ${isEnabled
                          ? 'bg-nanobanana-green shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-gray-300 shadow-[2px_2px_0px_0px_rgba(0,0,0,0.3)]'
                        }
                      `}
                    >
                      <motion.div
                        layout
                        className={`
                          absolute top-0.5 w-7 h-7 rounded-full border-2 border-black
                          flex items-center justify-center
                          ${isEnabled ? 'bg-white left-[calc(100%-30px)]' : 'bg-white left-0.5'}
                        `}
                      >
                        {isSaving ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }}
                            className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full"
                          />
                        ) : isEnabled ? (
                          <Mic className="w-4 h-4 text-nanobanana-green" />
                        ) : (
                          <MicOff className="w-4 h-4 text-gray-400" />
                        )}
                      </motion.div>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Bottom info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-5 p-4 bg-gray-50 rounded-2xl border-2 border-gray-200"
        >
          <div className="flex items-start gap-3">
            <div className="p-1.5 bg-gray-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-gray-500" />
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Voice consent is valid for 1 year and can be revoked at any time.
              When enabled, your child can speak answers to quiz questions and talk to Ollie using their device's microphone.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default VoiceSettings;
