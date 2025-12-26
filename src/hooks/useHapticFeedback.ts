import { useCallback } from 'react';

type HapticPattern = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

const patterns: Record<HapticPattern, number | number[]> = {
  light: 10,
  medium: 25,
  heavy: 50,
  success: [10, 50, 30],
  warning: [30, 30, 30],
  error: [50, 30, 50, 30, 50],
  selection: 5,
};

export function useHapticFeedback() {
  const isSupported = typeof navigator !== 'undefined' && 'vibrate' in navigator;

  const vibrate = useCallback((pattern: HapticPattern = 'light') => {
    if (!isSupported) return false;
    
    try {
      return navigator.vibrate(patterns[pattern]);
    } catch {
      return false;
    }
  }, [isSupported]);

  const vibrateOnDrop = useCallback(() => {
    vibrate('medium');
  }, [vibrate]);

  const vibrateOnRotate = useCallback(() => {
    vibrate('light');
  }, [vibrate]);

  const vibrateOnSelect = useCallback(() => {
    vibrate('selection');
  }, [vibrate]);

  const vibrateOnDelete = useCallback(() => {
    vibrate('warning');
  }, [vibrate]);

  const vibrateOnSuccess = useCallback(() => {
    vibrate('success');
  }, [vibrate]);

  return {
    isSupported,
    vibrate,
    vibrateOnDrop,
    vibrateOnRotate,
    vibrateOnSelect,
    vibrateOnDelete,
    vibrateOnSuccess,
  };
}
