import { useEffect, useRef, useState } from 'react';
import { STR } from '../../config/strings.js';
import { GAMES, MAX_NAME_LENGTH } from '../../config/constants.js';
import { cleanName } from '../../lib/settingsStore.js';
import { speak } from '../../lib/speech.js';
import { useSettings } from '../../hooks/useSettings.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useVoices } from '../../hooks/useSpeech.js';
import { Icon } from '../ui/Icon.jsx';
import css from './parent.module.css';

const GAME_NAMES = { spell: 'Spell', memory: 'Match', odd: 'Odd one', count: 'Count', more: 'More' };

function Seg({ legend, name, value, options, onChange }) {
  return (
    <fieldset className={css.seg}>
      <legend className={css.srOnly}>{legend}</legend>
      {options.map((o) => (
        <label key={String(o.value)}>
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Row({ label, hint, children, id }) {
  return (
    <div className={css.row}>
      <div className={css.rowText}><span id={id} className={css.rowLabel}>{label}</span>{hint && <span className={css.hint}>{hint}</span>}</div>
      <div className={css.rowControl}>{children}</div>
    </div>
  );
}

function Switch({ checked, onChange, labelledBy }) {
  return <input type="checkbox" role="switch" className={css.switch} checked={checked} onChange={(e) => onChange(e.target.checked)} aria-labelledby={labelledBy} />;
}

/** The parent area: a native <dialog> (focus trap, Escape and focus return come with it). */
export function ParentDialog({ open, onClose, needRefresh, onUpdate }) {
  const ref = useRef(null);
  const [settings, update] = useSettings();
  const { progress, reset } = useProgress();
  const voices = useVoices();
  const [confirmReset, setConfirmReset] = useState(false);
  const t = STR[settings.parentLang];

  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) setConfirmReset(false);
  }, [open]);

  const level = (g) => (v) => update({ pinnedLevel: { ...settings.pinnedLevel, [g]: v } });
  const on = [{ value: true, label: t.on }, { value: false, label: t.off }];

  return (
    <dialog ref={ref} className={css.dialog} dir={t.dir} lang={settings.parentLang} aria-labelledby="pd-title" onClose={onClose}>
      <header className={css.head}>
        <h2 id="pd-title" className={css.title}>{t.title}</h2>
        <button type="button" className={css.close} aria-label={t.close} onClick={onClose}><Icon name="close" size={24} /></button>
      </header>

      <div className={css.body}>
        <Row label={t.language}>
          <Seg legend={t.language} name="lang" value={settings.parentLang} onChange={(v) => update({ parentLang: v })} options={[{ value: 'he', label: 'עברית' }, { value: 'en', label: 'English' }]} />
        </Row>

        <Row label={t.childName} hint={t.childNameHint}>
          <input className={css.input} dir="ltr" lang="en" value={settings.childName} maxLength={MAX_NAME_LENGTH} autoComplete="off" autoCapitalize="words" spellCheck="false"
            aria-label={t.childName} onChange={(e) => update({ childName: cleanName(e.target.value) })} />
        </Row>

        <Row label={t.letters}>
          <Seg legend={t.letters} name="case" value={settings.uppercase} onChange={(v) => update({ uppercase: v })} options={[{ value: true, label: 'ABC' }, { value: false, label: 'abc' }]} />
        </Row>

        <Row label={t.ghost}>
          <Seg legend={t.ghost} name="ghost" value={settings.ghostLetters} onChange={(v) => update({ ghostLetters: v })} options={[{ value: 'auto', label: t.auto }, ...on]} />
        </Row>

        <Row label={t.voice} id="pd-voice" hint={voices.length ? undefined : t.voiceNone}>
          <Switch checked={settings.speech} onChange={(v) => update({ speech: v })} labelledBy="pd-voice" />
        </Row>
        {settings.speech && voices.length > 0 && (
          <Row label={t.voiceName}>
            <div className={css.voiceControls}>
              <select className={css.input} dir="ltr" value={settings.voiceURI || ''} aria-label={t.voiceName} onChange={(e) => update({ voiceURI: e.target.value || null })}>
                <option value="">{t.voiceAuto}</option>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
              </select>
              <button type="button" className={css.btn} onClick={() => speak('Hello! Let us play.', { voiceURI: settings.voiceURI })}>{t.voiceTry}</button>
            </div>
          </Row>
        )}

        <Row label={t.sounds} id="pd-sfx"><Switch checked={settings.sfx} onChange={(v) => update({ sfx: v })} labelledBy="pd-sfx" /></Row>

        <Row label={t.graphics}>
          <Seg legend={t.graphics} name="gfx" value={settings.graphics} onChange={(v) => update({ graphics: v, perfTier: null })}
            options={[{ value: 'auto', label: t.gfxAuto }, { value: '3d', label: t.gfx3d }, { value: 'simple', label: t.gfxSimple }]} />
        </Row>

        <section className={css.group} aria-label={t.games}>
          <h3 className={css.groupTitle}>{t.level}</h3>
          {GAMES.map((g) => (
            <Row key={g} label={GAME_NAMES[g]}>
              <Seg legend={`${GAME_NAMES[g]} ${t.level}`} name={`lvl-${g}`} value={settings.pinnedLevel[g]} onChange={level(g)}
                options={[{ value: null, label: t.auto }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' }]} />
            </Row>
          ))}
        </section>

        <section className={css.group}>
          <h3 className={css.groupTitle}>{t.progress}</h3>
          <p className={css.stats}>
            <span>{t.stars}: <b>{progress.stars}</b></span>
            {GAMES.map((g) => <span key={g}>{GAME_NAMES[g]}: <b>{progress.rounds[g]}</b></span>)}
          </p>
          {!confirmReset ? (
            <button type="button" className={css.btn} onClick={() => setConfirmReset(true)}>{t.reset}</button>
          ) : (
            <div className={css.confirm} role="alertdialog" aria-label={t.resetAsk}>
              <p>{t.resetAsk}</p>
              <div className={css.confirmButtons}>
                <button type="button" className={`${css.btn} ${css.danger}`} onClick={() => { reset(); setConfirmReset(false); }}>{t.resetYes}</button>
                <button type="button" className={css.btn} onClick={() => setConfirmReset(false)}>{t.resetNo}</button>
              </div>
            </div>
          )}
        </section>

        {needRefresh && (
          <Row label={t.update}>
            <button type="button" className={`${css.btn} ${css.primary}`} onClick={onUpdate}><Icon name="refresh" size={20} />{t.updateNow}</button>
          </Row>
        )}
      </div>
    </dialog>
  );
}
