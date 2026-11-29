import { createStore } from './store.js';
import { GAMES } from '../config/constants.js';

export const DEFAULT_PROGRESS = { stars: 0, rounds: { spell: 0, memory: 0, odd: 0, count: 0, more: 0 }, seen: {} };
const count = (v) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), 1e6) : 0);

export function sanitizeProgress(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const rounds = r.rounds && typeof r.rounds === 'object' ? r.rounds : {};
  const seen = {};
  if (r.seen && typeof r.seen === 'object') for (const [k, v] of Object.entries(r.seen).slice(0, 200)) if (/^[a-z]{1,12}$/.test(k)) seen[k] = count(v);
  return { stars: count(r.stars), rounds: Object.fromEntries(GAMES.map((g) => [g, count(rounds[g])])), seen };
}

export const progressStore = createStore('progress', DEFAULT_PROGRESS, sanitizeProgress);
