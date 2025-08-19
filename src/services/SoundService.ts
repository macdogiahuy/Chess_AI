/**
 * Sound service for chess game
 * Handles loading and playing sounds for chess moves and events
 */

// Define sound types
type SoundType =
  | 'move'
  | 'capture'
  | 'check'
  | 'checkmate'
  | 'draw'
  | 'gameStart'
  | 'gameEnd'
  | 'promotion'
  | 'castle'
  | 'illegal'
  | 'notification';

// Map sound types to file paths
const soundFiles: Record<SoundType, string> = {
  move: '/sounds/move.mp3',
  capture: '/sounds/capture.mp3',
  check: '/sounds/check.mp3',
  checkmate: '/sounds/checkmate.mp3',
  draw: '/sounds/draw.mp3',
  gameStart: '/sounds/game-start.mp3',
  gameEnd: '/sounds/game-end.mp3',
  promotion: '/sounds/promotion.mp3',
  castle: '/sounds/castle.mp3',
  illegal: '/sounds/illegal.mp3',
  notification: '/sounds/notification.mp3',
};

// Sound cache to avoid reloading audio files
const soundCache: Record<SoundType, HTMLAudioElement> = {} as Record<
  SoundType,
  HTMLAudioElement
>;

/**
 * Load all sounds into cache
 */
export const preloadSounds = (): void => {
  Object.entries(soundFiles).forEach(([type, path]) => {
    const audio = new Audio(path);
    audio.load();
    soundCache[type as SoundType] = audio;
  });
};

/**
 * Play a sound
 * @param type Sound type to play
 * @param volume Volume level (0-1)
 */
export const playSound = (type: SoundType, volume = 0.5): void => {
  try {
    // Check if sound is enabled in settings
    const soundEnabled = localStorage.getItem('chessAppSettings')
      ? JSON.parse(localStorage.getItem('chessAppSettings')!).soundEnabled
      : true;

    if (!soundEnabled) return;

    // Load the sound if not cached
    if (!soundCache[type]) {
      soundCache[type] = new Audio(soundFiles[type]);
    }

    // Reset the audio to beginning, set volume and play
    const audio = soundCache[type];
    audio.currentTime = 0;
    audio.volume = volume;
    audio.play().catch((error) => console.error('Error playing sound:', error));
  } catch (error) {
    console.error('Failed to play sound:', error);
  }
};

/**
 * Play move sound based on move type
 * @param isCapture Whether the move is a capture
 * @param isCheck Whether the move results in check
 * @param isCheckmate Whether the move results in checkmate
 * @param isCastle Whether the move is a castle
 * @param isPromotion Whether the move is a promotion
 */
export const playMoveSound = ({
  isCapture = false,
  isCheck = false,
  isCheckmate = false,
  isCastle = false,
  isPromotion = false,
}: {
  isCapture?: boolean;
  isCheck?: boolean;
  isCheckmate?: boolean;
  isCastle?: boolean;
  isPromotion?: boolean;
}): void => {
  if (isCheckmate) {
    playSound('checkmate');
  } else if (isCheck) {
    playSound('check');
  } else if (isCapture) {
    playSound('capture');
  } else if (isCastle) {
    playSound('castle');
  } else if (isPromotion) {
    playSound('promotion');
  } else {
    playSound('move');
  }
};

// Export the sound service
const SoundService = {
  preloadSounds,
  playSound,
  playMoveSound,
};

export default SoundService;
