// localStorage with a prefix (every app on github.io shares one origin) and safe reads.
const PREFIX = 'snow-friends:';

export function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (_) { return fallback; }
}

export function write(key, value) {
  try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch (_) { return false; }
}

export function remove(key) {
  try { window.localStorage.removeItem(PREFIX + key); } catch (_) { /* storage unavailable: nothing to remove */ }
}
