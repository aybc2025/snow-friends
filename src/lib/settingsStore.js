import { createStore } from './store.js';
import { MAX_NAME_LENGTH, GAMES } from '../config/constants.js';

export const DEFAULT_SETTINGS = {
  childName: '', uppercase: true, ghostLetters: 'auto', speech: true, voiceURI: null, sfx: true,
  pinnedLevel: { spell: null, memory: null, odd: null, count: null, more: null },
  graphics: 'auto', parentLang: 'he', perfTier: null,
};

/** Letters, spaces and apostrophes only: the name is drawn on tiles and shown as text. */
export const cleanName = (v) => String(v || '').replace(/[^A-Za-z '’]/g, '').replace(/\s+/g, ' ').trimStart().slice(0, MAX_NAME_LENGTH);

const oneOf = (v, list, d) => (list.includes(v) ? v : d);
const level = (v) => (v === 1 || v === 2 || v === 3 ? v : null);

export function sanitizeSettings(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const d = DEFAULT_SETTINGS; const pin = r.pinnedLevel && typeof r.pinnedLevel === 'object' ? r.pinnedLevel : {};
  return {
    childName: cleanName(r.childName),
    uppercase: typeof r.uppercase === 'boolean' ? r.uppercase : d.uppercase,
    ghostLetters: r.ghostLetters === true || r.ghostLetters === false ? r.ghostLetters : 'auto',
    speech: typeof r.speech === 'boolean' ? r.speech : d.speech,
    voiceURI: typeof r.voiceURI === 'string' ? r.voiceURI : null,
    sfx: typeof r.sfx === 'boolean' ? r.sfx : d.sfx,
    pinnedLevel: Object.fromEntries(GAMES.map((g) => [g, level(pin[g])])),
    graphics: oneOf(r.graphics, ['auto', '3d', 'simple'], 'auto'),
    parentLang: oneOf(r.parentLang, ['he', 'en'], 'he'),
    perfTier: oneOf(r.perfTier, ['high', 'low', 'simple'], null),
  };
}

export const settingsStore = createStore('settings', DEFAULT_SETTINGS, sanitizeSettings);
