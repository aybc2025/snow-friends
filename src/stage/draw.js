// Canvas drawing helpers for card faces (painted details on 3D plates).
import { emojiImage } from '../lib/emoji.js';

/** Draw an emoji picture centred in the box: pre-rendered Noto image, else the system font. */
function paintEmoji(g, emoji, cx, cy, size) {
  const img = emojiImage(emoji);
  if (img) { g.drawImage(img, cx - size / 2, cy - size / 2, size, size); return; }
  g.font = `${Math.round(size * 0.86)}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emoji, cx, cy);
}
const FONT = '"Andika","Century Gothic","Trebuchet MS",Arial,sans-serif';
const EMOJI = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';

export const drawEmoji = (emoji, scale = 0.62, dy = 0.0) => (g, w, h) => {
  paintEmoji(g, emoji, w / 2, h / 2 + h * dy, Math.min(w, h) * scale * 1.18);
};

/** Several pictures laid out by groupLayout (Count and More cards). */
export const drawGroup = (items) => (g, w, h) => { for (const it of items) paintEmoji(g, it.pic, it.x, it.y, it.s * 1.12); };

export const drawFlake = (color = '#b8a4ff') => (g, w, h) => {
  const R = Math.min(w, h) * 0.34;
  g.save(); g.translate(w / 2, h / 2); g.strokeStyle = color; g.lineCap = 'round'; g.lineWidth = R * 0.12;
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3); g.beginPath();
    g.moveTo(0, 0); g.lineTo(0, -R);
    g.moveTo(0, -R * 0.62); g.lineTo(-R * 0.26, -R * 0.88); g.moveTo(0, -R * 0.62); g.lineTo(R * 0.26, -R * 0.88);
    g.moveTo(0, -R * 0.3); g.lineTo(-R * 0.17, -R * 0.47); g.moveTo(0, -R * 0.3); g.lineTo(R * 0.17, -R * 0.47);
    g.stroke();
  }
  g.restore();
};

/** Big emoji with a text pill under it (home portals). */
export const drawPortal = (emoji, label) => (g, w, h) => {
  paintEmoji(g, emoji, w / 2, h * 0.38, h * 0.42);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let fs = Math.round(h * 0.15); g.font = `700 ${fs}px ${FONT}`;
  while (fs > 12 && g.measureText(label).width + h * 0.16 > w * 0.94) { fs -= 1; g.font = `700 ${fs}px ${FONT}`; }
  const tw = g.measureText(label).width + h * 0.16, ph = h * 0.2, px = w / 2 - tw / 2, py = h * 0.7;
  g.fillStyle = '#f7f9ff'; g.beginPath(); g.roundRect(px, py, tw, ph, ph / 2); g.fill();
  g.fillStyle = '#171a40'; g.fillText(label, w / 2, py + ph * 0.74);
};

export const drawText = (txt, color = '#171a40') => (g, w, h) => {
  let fs = Math.round(h * 0.78); g.font = `700 ${fs}px ${FONT}`;
  const tw = g.measureText(txt).width; if (tw > w * 0.9) { fs = Math.floor(fs * w * 0.9 / tw); g.font = `700 ${fs}px ${FONT}`; }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(txt, w / 2, h * 0.5 + fs * 0.36);
};
