import { ROUNDS_PER_SET } from '../../config/constants.js';
import css from './ui.module.css';

/** Five dots per set. `done` is how many rounds of the current set are finished. */
export function ProgressDots({ done }) {
  return (
    <div className={css.dots} role="img" aria-label={`${done} of ${ROUNDS_PER_SET} done`}>
      {Array.from({ length: ROUNDS_PER_SET }, (_, i) => <span key={i} className={`${css.dot} ${i < done ? css.dotOn : ''}`} />)}
    </div>
  );
}
