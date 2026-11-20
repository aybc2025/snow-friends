import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSpelling } from '../../hooks/useSpelling.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import { useView } from '../../hooks/useView.js';
import { GameHud, NextButton } from '../ui/Hud.jsx';
import { PictureCard } from './PictureCard.jsx';
import { SlotRow } from './SlotRow.jsx';
import { LetterTile } from './LetterTile.jsx';
import css from './spelling.module.css';

// Tile scale and tray columns by word length (landscape wraps the tray; portrait fits one row).
const TILE_SCALE = { 2: 1.25, 3: 1.2, 4: 1.1, 5: 1, 6: 0.92, 7: 0.84, 8: 0.78 };
const TRAY_COLS = { 2: 2, 3: 3, 4: 4, 5: 3, 6: 3, 7: 4, 8: 4 };
const WIGGLE_MS = 340;

export function SpellingScreen({ onHome }) {
  const spell = useSpelling();
  return spell.round ? <Board key={spell.round.key} spell={spell} onHome={onHome} /> : null;
}

function Board({ spell, onHome }) {
  const { round, placed, won, hint, ghost, tryPlace, touch, nextRound } = spell;
  const view = useView();
  const { roundDone } = useProgress();
  const { speak } = useSpeech();
  const n = round.letters.length;
  const ts = TILE_SCALE[n] || 0.78;
  const cols = view.portrait ? n : TRAY_COLS[n] || 4;

  const layerRef = useRef(null);
  const slotEls = useRef([]); const cellEls = useRef([]); const tileEls = useRef({});
  const [anchors, setAnchors] = useState(null); // { tray: {id: {x,y}}, slots: [{x,y}] }
  const [live, setLive] = useState(false);

  // Where everything sits, in pixels from the layer's corner. Re-measured on every resize.
  useLayoutEffect(() => {
    setLive(false);
    const layer = layerRef.current; const L = layer.getBoundingClientRect();
    const at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - L.left, y: r.top - L.top }; };
    const tray = {}; round.order.forEach((id, i) => { if (cellEls.current[i]) tray[id] = at(cellEls.current[i]); });
    setAnchors({ tray, slots: slotEls.current.map((el) => (el ? at(el) : { x: 0, y: 0 })) });
    let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => setLive(true)); });
    return () => cancelAnimationFrame(raf);
  }, [view.w, view.h, round.order]);

  const registerSlot = useCallback((i, el) => { slotEls.current[i] = el; }, []);
  const registerTile = useCallback((id, el) => { if (el) tileEls.current[id] = el; else delete tileEls.current[id]; }, []);

  useEffect(() => { const t = setTimeout(() => speak(round.word), 450); return () => clearTimeout(t); }, [round.word, speak]);
  useEffect(() => { if (won) roundDone('spell', round.word); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  // A wrong tap: the tile flies to the slot, finds it isn't its place, and slides back. Silent.
  const wiggle = (id, slotIndex) => {
    const el = tileEls.current[id]; const slot = slotEls.current[slotIndex]; if (!el || !slot) return;
    const a = el.getBoundingClientRect(); const b = slot.getBoundingClientRect();
    el.style.setProperty('--dx', `${b.left - a.left}px`); el.style.setProperty('--dy', `${b.top - a.top}px`);
    setTimeout(() => { el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); }, WIGGLE_MS);
  };

  const dropOn = (id, x, y) => {
    const pad = 16;
    const idx = slotEls.current.findIndex((el) => {
      if (!el) return false; const r = el.getBoundingClientRect();
      return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
    });
    return idx >= 0 && tryPlace(id, idx).ok;
  };

  const tapTile = (id) => { const r = tryPlace(id); if (!r.ok && r.slot >= 0) wiggle(id, r.slot); };

  return (
    <section className={css.screen} style={{ '--ts': ts, '--cols': cols }} aria-label="Spell">
      <GameHud game="spell" won={won} onHome={onHome} />
      <PictureCard pic={round.pic} word={round.word} onSpeak={() => speak(round.word)} />
      <SlotRow letters={round.letters} placed={placed} ghost={ghost} hintSlot={hint ? hint.slot : -1} register={registerSlot} />
      <div className={css.tray} data-skin data-won={won || undefined} aria-hidden="true">
        {round.order.map((id, i) => <span key={id} ref={(el) => { cellEls.current[i] = el; }} className={css.cell} data-skin />)}
      </div>
      <div ref={layerRef} className={css.layer}>
        {round.tiles.map((t) => {
          const slot = placed.indexOf(t.id);
          const a = anchors && (slot >= 0 ? anchors.slots[slot] : anchors.tray[t.id]);
          return (
            <LetterTile
              key={t.id} id={t.id} letter={t.letter} x={a ? a.x : null} y={a ? a.y : null} live={live}
              placed={slot >= 0} hint={!!hint && hint.tileId === t.id} register={registerTile}
              onTouch={() => touch(t.id)} onTap={() => tapTile(t.id)} onDrop={(x, y) => dropOn(t.id, x, y)}
            />
          );
        })}
      </div>
      {won && <NextButton onClick={nextRound} />}
    </section>
  );
}
