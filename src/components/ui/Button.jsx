import { Icon } from './Icon.jsx';
import css from './ui.module.css';

/** Round-cornered icon button with a paper-cut ledge. `tone`: 'snow' | 'saffron' | 'ghost'. */
export function IconButton({ icon, label, tone = 'snow', wide = false, onClick, ...rest }) {
  const cls = [css.round, tone === 'saffron' && css.saffron, tone === 'ghost' && css.ghost, wide && css.wide].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} aria-label={label} onClick={onClick} {...rest}>
      <Icon name={icon} />
    </button>
  );
}
