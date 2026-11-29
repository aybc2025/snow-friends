import { groupLayout } from '../../lib/groupLayout.js';
import { emojiUrl } from '../../lib/emoji.js';
import css from './ui.module.css';

const FRAME = 22; // the 3D card face is the card minus its ice frame (see stage/card.js)

/** Design-unit size of the picture area of a w×h card, and the layout of n pictures in it. */
export const groupFace = (n, w, h, sizeN = n) => groupLayout(n, w - FRAME, h - FRAME, 10, sizeN);

/** n copies of one picture, tidily laid out. In 3D mode the mesh paints the same layout; this is the DOM twin. */
export function PicGroup({ pic, n, w, h, sizeN = n }) {
  const fw = w - FRAME, fh = h - FRAME;
  return (
    <span className={css.group} aria-hidden="true">
      {groupFace(n, w, h, sizeN).map((p, i) => (
        <img key={i} src={emojiUrl(pic)} alt="" draggable="false" className={css.groupPic}
          style={{ insetInlineStart: `${(p.x - p.s / 2) / fw * 100}%`, insetBlockStart: `${(p.y - p.s / 2) / fh * 100}%`, inlineSize: `${p.s / fw * 100}%`, blockSize: `${p.s / fh * 100}%` }} />
      ))}
    </span>
  );
}
