/**
 * Sound Manager for Celebration Effects
 * Handles sound loading, playback, and user preferences
 *
 * Uses Web Audio API for reliable cross-browser playback
 */

// Sound effect definitions
const SOUND_EFFECTS = {
  xpGain: '/assets/sounds/xp-ding.mp3',
  badgeEarned: '/assets/sounds/badge-fanfare.mp3',
  levelUp: '/assets/sounds/level-up.mp3',
  streakMilestone: '/assets/sounds/streak-fire.mp3',
  welcomeBonus: '/assets/sounds/welcome-cheer.mp3',
  buttonClick: '/assets/sounds/button-click.mp3',
};

// Storage key for sound preference
const SOUND_PREFERENCE_KEY = 'orbitlearn_sounds_enabled';

// Audio context (created lazily after user interaction)
let audioContext = null;

// Preloaded audio buffers
const audioBuffers = new Map();

// Track if sounds are enabled
let soundsEnabled = true;

// Track if audio context has been initialized
let isInitialized = false;

// Track user interaction (required for Web Audio API)
let hasUserInteraction = false;

/**
 * Initialize sound preference from localStorage
 */
export function initSoundPreference() {
  const stored = localStorage.getItem(SOUND_PREFERENCE_KEY);
  if (stored !== null) {
    soundsEnabled = stored === 'true';
  }
  return soundsEnabled;
}

/**
 * Set sound preference
 */
export function setSoundsEnabled(enabled) {
  soundsEnabled = enabled;
  localStorage.setItem(SOUND_PREFERENCE_KEY, String(enabled));
}

/**
 * Get current sound preference
 */
export function getSoundsEnabled() {
  return soundsEnabled;
}

/**
 * Initialize audio context after user interaction
 * Must be called from a user gesture event handler
 */
export async function initAudioContext() {
  if (audioContext && isInitialized) return true;

  try {
    // Create AudioContext
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      console.warn('Web Audio API not supported');
      return false;
    }

    audioContext = new AudioContextClass();
    hasUserInteraction = true;

    // Resume context if suspended (required by some browsers)
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    // Preload all sounds
    await preloadSounds();
    isInitialized = true;

    return true;
  } catch (error) {
    console.error('Failed to initialize audio context:', error);
    return false;
  }
}

/**
 * Preload all sound effects
 */
async function preloadSounds() {
  if (!audioContext) return;

  const loadPromises = Object.entries(SOUND_EFFECTS).map(async ([name, path]) => {
    try {
      const response = await fetch(path);
      if (!response.ok) {
        console.warn(`Sound file not found: ${path}`);
        return;
      }
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      audioBuffers.set(name, audioBuffer);
    } catch (error) {
      console.warn(`Failed to load sound ${name}:`, error.message);
    }
  });

  await Promise.allSettled(loadPromises);
}

/**
 * Play a sound effect
 * @param {string} soundName - Name of the sound to play (xpGain, badgeEarned, levelUp, etc.)
 * @param {number} volume - Volume level (0-1), default 0.5
 */
export async function playSound(soundName, volume = 0.5) {
  // Check if sounds are enabled
  if (!soundsEnabled) return;

  // Check if audio context is ready
  if (!audioContext || !isInitialized) {
    // Try to initialize if we have user interaction
    if (hasUserInteraction) {
      await initAudioContext();
    } else {
      return;
    }
  }

  // Resume context if suspended
  if (audioContext.state === 'suspended') {
    try {
      await audioContext.resume();
    } catch (e) {
      return;
    }
  }

  // Get the audio buffer
  const buffer = audioBuffers.get(soundName);
  if (!buffer) {
    console.warn(`Sound not loaded: ${soundName}`);
    return;
  }

  try {
    // Create source node
    const source = audioContext.createBufferSource();
    source.buffer = buffer;

    // Create gain node for volume control
    const gainNode = audioContext.createGain();
    gainNode.gain.value = Math.max(0, Math.min(1, volume));

    // Connect nodes
    source.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Play the sound
    source.start(0);
  } catch (error) {
    console.error(`Failed to play sound ${soundName}:`, error);
  }
}

/**
 * Play XP gain sound (short cheerful ding)
 */
export function playXPSound() {
  playSound('xpGain', 0.4);
}

/**
 * Play badge earned sound (celebratory fanfare)
 */
export function playBadgeSound() {
  playSound('badgeEarned', 0.5);
}

/**
 * Play level up sound (triumphant trumpet)
 */
export function playLevelUpSound() {
  playSound('levelUp', 0.6);
}

/**
 * Play streak milestone sound (fire whoosh + cheer)
 */
export function playStreakSound() {
  playSound('streakMilestone', 0.5);
}

/**
 * Play welcome bonus sound (celebration cheer)
 */
export function playWelcomeSound() {
  playSound('welcomeBonus', 0.5);
}

/**
 * Play button click sound (subtle tap)
 */
export function playClickSound() {
  playSound('buttonClick', 0.3);
}

/**
 * Handle user interaction to enable audio
 * Call this on first user interaction (click, touch, etc.)
 */
export function handleUserInteraction() {
  if (!hasUserInteraction) {
    hasUserInteraction = true;
    initAudioContext();
  }
}

/**
 * Sound manager singleton
 */
const soundManager = {
  initPreference: initSoundPreference,
  setEnabled: setSoundsEnabled,
  isEnabled: getSoundsEnabled,
  init: initAudioContext,
  handleInteraction: handleUserInteraction,
  play: playSound,
  playXP: playXPSound,
  playBadge: playBadgeSound,
  playLevelUp: playLevelUpSound,
  playStreak: playStreakSound,
  playWelcome: playWelcomeSound,
  playClick: playClickSound,
};

export default soundManager;
