import { useRef } from 'react';
import { useProxy } from '../../hooks/useProxy.js';
import { emojiUrl } from '../../lib/emoji.js';
import { Icon } from '../ui/Icon.jsx';
import css from './spelling.module.css';

/** The picture of the word. Tapping it says the word. */
export function PictureCard({ pic, word, onSpeak }) {
  const ref = useRef(null);
  useProxy(ref, { kind: 'picture', pic });
  return (
    <button ref={ref} type="button" className={css.picture} data-skin data-fx-id="picture" aria-label={`Say the word: ${word}`} onClick={onSpeak}>
      <img src={emojiUrl(pic)} alt="" draggable="false" />
      <span data-keep className={css.speaker}><Icon name="speaker" size={30} /></span>
    </button>
  );
}
