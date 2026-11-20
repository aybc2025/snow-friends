import { useCallback } from 'react';
import { useSettings } from './useSettings.js';
import { playSound } from '../lib/audio.js';

export function useSound() {
  const [settings] = useSettings();
  return useCallback((name) => { if (settings.sfx) playSound(name); }, [settings.sfx]);
}
