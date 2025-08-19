/**
 * Sound utility for chess game
 */

// Types of sounds available in the game
export type SoundType =
  | 'move'
  | 'capture'
  | 'check'
  | 'castle'
  | 'promote'
  | 'checkmate'
  | 'draw'
  | 'illegal'
  | 'notification'
  | 'time-warning'
  | 'game-start'
  | 'game-end'
  | 'timeout'
  | 'lowTime';

// Map of sound types to their file paths
const soundPaths: Record<SoundType, string> = {
  move: '/sounds/move.mp3',
  capture: '/sounds/capture.mp3',
  check: '/sounds/check.mp3',
  castle: '/sounds/castle.mp3',
  promote: '/sounds/promote.mp3',
  checkmate: '/sounds/checkmate.mp3',
  draw: '/sounds/draw.mp3',
  illegal: '/sounds/illegal.mp3',
  notification: '/sounds/notification.mp3',
  'time-warning': '/sounds/time-warning.mp3',
  'game-start': '/sounds/game-start.mp3',
  'game-end': '/sounds/game-end.mp3',
  timeout: '/sounds/timeout.mp3',
  lowTime: '/sounds/lowTime.mp3',
};

// Cache for loaded audio elements
const audioCache: Record<string, HTMLAudioElement> = {};

/**
 * Preload all game sounds
 */
export const preloadSounds = (): void => {
  Object.entries(soundPaths).forEach(([type, path]) => {
    if (!audioCache[type]) {
      const audio = new Audio(path);
      audio.preload = 'auto';
      audioCache[type] = audio;

      // Force load
      audio.load();
    }
  });
};

/**
 * Play a sound
 * @param type The type of sound to play
 * @param volume Optional volume (0-1), defaults to 0.5
 */
export const playSound = (type: SoundType, volume = 0.5): void => {
  try {
    // Get from cache or create new
    const audio = audioCache[type] || new Audio(soundPaths[type]);

    // Set volume
    audio.volume = volume;

    // Reset audio to start if it was already playing
    audio.currentTime = 0;

    // Play the sound
    audio.play().catch((error) => {
      console.warn(`Failed to play sound ${type}:`, error);
    });

    // Cache for future use
    if (!audioCache[type]) {
      audioCache[type] = audio;
    }
  } catch (error) {
    console.error(`Error playing sound ${type}:`, error);
  }
};

/**
 * Check if sound is enabled in the browser
 */
export const isSoundEnabled = (): boolean => {
  // Check if the Audio API is available
  return typeof Audio !== 'undefined';
};

/**
 * Stop all currently playing sounds
 */
export const stopAllSounds = (): void => {
  Object.values(audioCache).forEach((audio) => {
    audio.pause();
    audio.currentTime = 0;
  });
};

/**
 * Play a specific sound for a chess move
 * @param moveDetails Details about the move
 * @param gameState Current state of the game
 */
export const playMoveSound = (
  moveDetails: {
    capture?: boolean;
    check?: boolean;
    checkmate?: boolean;
    castle?: boolean;
    promotion?: boolean;
    enPassant?: boolean;
  },
  volume = 0.5,
): void => {
  if (moveDetails.checkmate) {
    playSound('checkmate', volume);
  } else if (moveDetails.check) {
    playSound('check', volume);
  } else if (moveDetails.castle) {
    playSound('castle', volume);
  } else if (moveDetails.promotion) {
    playSound('promote', volume);
  } else if (moveDetails.capture || moveDetails.enPassant) {
    playSound('capture', volume);
  } else {
    playSound('move', volume);
  }
};

// Sound utility object
const soundUtils = {
  preloadSounds,
  playSound,
  isSoundEnabled,
  stopAllSounds,
  playMoveSound,
};

export default soundUtils;
