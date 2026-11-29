import { useCallback } from 'react';
import { useStage } from '../../hooks/useStage.js';
import { useGameEvents } from '../../hooks/useGameEvents.js';
import { useSound } from '../../hooks/useSound.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import { LETTER_SPEECH } from '../../config/constants.js';

const find = (id) => document.querySelector(`[data-fx-id="${id}"]`);
const centre = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/** Turns game events into sound, speech and motion. The game engines never import this. */
export function FxBridge() {
  const { runtime } = useStage();
  const sound = useSound();
  const { speak } = useSpeech();

  const handle = useCallback((e) => {
    // 3D mode: the mesh hops by itself. Simple mode: the DOM element does it with CSS.
    const hop = (el) => { if (!el) return; if (runtime) runtime.hopEl(el); else { el.dataset.fxAnim = 'hop'; el.addEventListener('animationend', () => { delete el.dataset.fxAnim; }, { once: true }); } };
    const pop = (el) => { if (!el) return; if (runtime) runtime.popEl(el); else { el.dataset.fxAnim = 'pop'; el.addEventListener('animationend', () => { delete el.dataset.fxAnim; }, { once: true }); } };
    const sparkle = (el, n) => { if (runtime && el) { const [x, y] = centre(el); runtime.sparkle(x, y, n); } };

    switch (e.kind) {
      case 'tile:touch': sound('tap'); speak(LETTER_SPEECH[(e.letter || '').toUpperCase()]); pop(find(`tile-${e.id}`)); break;
      case 'tile:place': { sound('place'); const slot = find(`slot-${e.slot}`); hop(find(`tile-${e.id}`)); sparkle(slot, 18); if (runtime) runtime.react('nod'); break; }
      case 'card:flip': sound('flip'); pop(find(`card-${e.id}`)); break;
      case 'card:match': {
        sound('match');
        e.ids.forEach((id) => { const el = find(`card-${id}`); hop(el); sparkle(el, 20); });
        if (runtime) runtime.react('cheer');
        break;
      }
      case 'card:mismatch': sound('pop'); break;
      case 'odd:ask': speak('Which one is different?'); break;
      case 'odd:correct': { sound('match'); const el = find(`odd-${e.index}`); hop(el); sparkle(el, 30); if (runtime) runtime.react('cheer'); break; }
      case 'odd:wrong': sound('pop'); pop(find(`odd-${e.index}`)); break;
      case 'count:ask': speak(e.say); break;
      case 'count:correct': { sound('match'); const el = find(`count-${e.index}`); hop(el); sparkle(el, 30); if (runtime) runtime.react('cheer'); break; }
      case 'count:wrong': sound('pop'); pop(find(`count-${e.index}`)); break;
      case 'more:ask': speak('Which one has more?'); break;
      case 'more:correct': { sound('match'); const el = find(`more-${e.index}`); hop(el); sparkle(el, 30); if (runtime) runtime.react('cheer'); break; }
      case 'more:wrong': sound('pop'); pop(find(`more-${e.index}`)); break;
      case 'round:win':
        sound('win'); if (runtime) runtime.celebrate();
        setTimeout(() => speak(e.say || (e.game === 'spell' ? e.word : 'Well done!')), 350);
        break;
      default: break;
    }
  }, [runtime, sound, speak]);

  useGameEvents(handle);
  return null;
}
