import { ROUNDS_PER_SET } from '../../config/constants.js';
import { useProgress } from '../../hooks/useProgress.js';
import { IconButton } from './Button.jsx';
import { HoldButton } from './HoldButton.jsx';
import { ProgressDots } from './ProgressDots.jsx';
import { StarCounter } from './StarCounter.jsx';
import css from './hud.module.css';

/** Top bar of a game screen: home, the five dots of this set, stars. */
export function GameHud({ game, won, onHome }) {
  const { progress } = useProgress();
  const r = progress.rounds[game]; const inSet = r % ROUNDS_PER_SET;
  const done = won && inSet === 0 && r > 0 ? ROUNDS_PER_SET : inSet;
  return (
    <header className={css.bar}>
      <IconButton icon="home" label="Home" onClick={onHome} />
      <ProgressDots done={done} />
      <StarCounter value={progress.stars} />
    </header>
  );
}

/** Top bar of the home screen: the hidden-in-plain-sight parent gear (hold two seconds) and stars. */
export function HomeHud({ onParent }) {
  const { progress } = useProgress();
  return (
    <header className={css.bar}>
      <HoldButton label="Parent area. Press and hold for two seconds." onComplete={onParent} />
      <StarCounter value={progress.stars} />
    </header>
  );
}

/** Big arrow shown when a round is done. */
export function NextButton({ onClick }) {
  return (
    <div className={css.next}>
      <IconButton icon="arrow" label="Next" tone="saffron" wide onClick={onClick} autoFocus />
    </div>
  );
}
