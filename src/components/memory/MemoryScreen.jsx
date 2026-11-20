import { useEffect } from 'react';
import { useMemoryGame } from '../../hooks/useMemoryGame.js';
import { useProgress } from '../../hooks/useProgress.js';
import { useView } from '../../hooks/useView.js';
import { GameHud, NextButton } from '../ui/Hud.jsx';
import { MemoryCard } from './MemoryCard.jsx';
import css from './memory.module.css';

const GAP = 16; const CARD_W = 150; const CARD_H = 176;

/** Columns and card scale so that the whole board fits its area (design units). */
export function memoryLayout(view, count) {
  const cols = view.portrait ? { 6: 2, 8: 2, 12: 3 }[count] || 3 : { 6: 3, 8: 4, 12: 4 }[count] || 4;
  const rows = Math.ceil(count / cols);
  const areaW = view.uw * (view.portrait ? 0.9 : 0.7);
  const areaH = (view.h / view.u) * (view.portrait ? 0.58 : 0.62);
  const s = Math.min(1, areaW / (cols * CARD_W + (cols - 1) * GAP), areaH / (rows * CARD_H + (rows - 1) * GAP));
  return { cols, s: Math.round(s * 1000) / 1000 };
}

export function MemoryScreen({ onHome }) {
  const { board, flip, newBoard, won } = useMemoryGame();
  const view = useView();
  const { roundDone } = useProgress();
  useEffect(() => { if (won) roundDone('memory'); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!board) return null;
  const { cols, s } = memoryLayout(view, board.deck.length);
  return (
    <section className={css.screen} aria-label="Match">
      <GameHud game="memory" won={won} onHome={onHome} />
      <div className={css.area}>
        <div key={board.key} className={css.grid} style={{ '--cols': cols, '--cs': s }}>
          {board.deck.map((c) => <MemoryCard key={c.id} card={c} open={board.open.includes(c.id)} matched={board.matched.includes(c.id)} onFlip={flip} />)}
        </div>
      </div>
      {won && <NextButton onClick={newBoard} />}
    </section>
  );
}
