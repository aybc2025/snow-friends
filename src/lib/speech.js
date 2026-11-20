// Speech is optional: with no voice the games still work, visually.
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);

export function englishVoices() {
  const s = synth(); if (!s) return [];
  return s.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
}

/** The chosen voice, else a clear en-US one (local voices first). */
export function pickVoice(voiceURI) {
  const list = englishVoices(); if (!list.length) return null;
  if (voiceURI) { const v = list.find((x) => x.voiceURI === voiceURI); if (v) return v; }
  const rank = (v) => (/en[-_]US/i.test(v.lang) ? 0 : 2) + (v.localService ? 0 : 1);
  return list.slice().sort((a, b) => rank(a) - rank(b))[0];
}

export function speak(text, { voiceURI = null, rate = 0.82, pitch = 1.1 } = {}) {
  const s = synth(); if (!s || !text) return;
  try {
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(voiceURI); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = rate; u.pitch = pitch; u.volume = 1;
    s.speak(u);
  } catch (_) { /* speech is optional */ }
}

export function cancelSpeech() { const s = synth(); if (s) try { s.cancel(); } catch (_) { /* ignore */ } }
