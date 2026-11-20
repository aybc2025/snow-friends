// Emoji are content pictures (an apple, a snowman). They are pre-rendered from Noto Color Emoji
// (icon-design/make_emoji.py) so they look the same on every device and work offline.
const urls = import.meta.glob('../assets/emoji/*.png', { eager: true, query: '?url', import: 'default' });

const key = (ch) => [...ch].map((c) => c.codePointAt(0)).filter((c) => c !== 0xfe0f).map((c) => c.toString(16)).join('-');

export const emojiUrl = (ch) => urls[`../assets/emoji/${key(ch)}.png`] || null;

const images = new Map();
let allPromise = null;

/** Loads every emoji image once. Resolves when all are decoded (or failed). */
export function loadAllEmoji() {
  if (allPromise) return allPromise;
  allPromise = Promise.all(Object.entries(urls).map(([path, url]) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { images.set(path, img); resolve(); };
    img.onerror = () => resolve();
    img.src = url;
  })));
  return allPromise;
}

/** A loaded image for drawing on a canvas, or null if it isn't ready. */
export const emojiImage = (ch) => images.get(`../assets/emoji/${key(ch)}.png`) || null;
