import { useCallback, useEffect, useState } from 'react';
import { useSettings } from './useSettings.js';
import { speak as say, englishVoices, cancelSpeech } from '../lib/speech.js';

export function useSpeech() {
  const [settings] = useSettings();
  const speak = useCallback((text) => { if (settings.speech) say(text, { voiceURI: settings.voiceURI }); }, [settings.speech, settings.voiceURI]);
  return { speak, cancel: cancelSpeech };
}

/** English voices for the parent picker (they load asynchronously on some devices). */
export function useVoices() {
  const [voices, setVoices] = useState(englishVoices);
  useEffect(() => {
    if (!('speechSynthesis' in window)) return undefined;
    const on = () => setVoices(englishVoices());
    window.speechSynthesis.addEventListener('voiceschanged', on); on();
    return () => window.speechSynthesis.removeEventListener('voiceschanged', on);
  }, []);
  return voices;
}
