import { useCallback } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import SoundService from '../services/SoundService';

// Define allowed sound types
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

/**
 * Custom hook for managing sound effects in the chess game
 * @returns Functions to play various chess sounds
 */
export const useChessSound = () => {
  const { settings } = useSettings();

  // Play move sound
  const playMoveSound = useCallback(
    (
      options = {
        isCapture: false,
        isCheck: false,
        isCheckmate: false,
        isCastle: false,
        isPromotion: false,
      },
    ) => {
      if (!settings.soundEnabled) return;

      SoundService.playMoveSound(options);
    },
    [settings.soundEnabled],
  );

  // Play specific sound
  const playSound = useCallback(
    (soundName: SoundType) => {
      if (!settings.soundEnabled) return;

      SoundService.playSound(soundName);
    },
    [settings.soundEnabled],
  );

  // Play timer ticking sound (for low time)
  const playTimerTickSound = useCallback(
    (remainingTime: number) => {
      if (!settings.soundEnabled || remainingTime > 10) return;

      // For now, use the notification sound for timer ticks
      // Could be replaced with a dedicated tick sound in the future
      SoundService.playSound('notification', 0.2);
    },
    [settings.soundEnabled],
  );

  // Preload all sounds for better performance
  const preloadSounds = useCallback(() => {
    SoundService.preloadSounds();
  }, []);

  return {
    playMoveSound,
    playSound,
    playTimerTickSound,
    preloadSounds,
    isMuted: !settings.soundEnabled,
  };
};

export default useChessSound;
