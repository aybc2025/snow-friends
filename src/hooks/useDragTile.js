import { useCallback, useRef } from 'react';

const MOVE_THRESHOLD = 10;

/**
 * Pointer-event drag with a tap alternative. The tile is positioned by CSS variables:
 * --x/--y (its anchor, set by the board) plus --dx/--dy (the drag offset, set here).
 * onDrop(clientX, clientY) → true if the board accepted the tile.
 */
export function useDragTile({ disabled, onTouch, onTap, onDrop, onLift }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const cb = useRef({});
  cb.current = { onTouch, onTap, onDrop, onLift };

  const onPointerDown = useCallback((e) => {
    const el = ref.current;
    if (disabled || !el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false };
    if (cb.current.onTouch) cb.current.onTouch();
  }, [disabled]);

  const onPointerMove = useCallback((e) => {
    const d = drag.current, el = ref.current;
    if (!d || d.id !== e.pointerId || !el) return;
    d.dx = e.clientX - d.x; d.dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(d.dx, d.dy) > MOVE_THRESHOLD) { d.moved = true; el.dataset.dragging = 'true'; if (cb.current.onLift) cb.current.onLift(true); }
    if (d.moved) { el.style.setProperty('--dx', `${d.dx}px`); el.style.setProperty('--dy', `${d.dy}px`); }
  }, []);

  const finish = useCallback((e, cancelled) => {
    const d = drag.current, el = ref.current;
    if (!d || d.id !== e.pointerId || !el) return;
    drag.current = null;
    try { el.releasePointerCapture(e.pointerId); } catch (_) { /* already released */ }
    if (!d.moved) { if (!cancelled && cb.current.onTap) cb.current.onTap(); return; }
    delete el.dataset.dragging;
    if (cb.current.onLift) cb.current.onLift(false);
    const accepted = !cancelled && cb.current.onDrop ? cb.current.onDrop(e.clientX, e.clientY) : false;
    if (accepted) {
      // Freeze the current spot into the anchor, so the board's new anchor animates from here.
      const x = parseFloat(el.style.getPropertyValue('--x')) || 0, y = parseFloat(el.style.getPropertyValue('--y')) || 0;
      el.style.setProperty('--x', `${x + d.dx}px`); el.style.setProperty('--y', `${y + d.dy}px`);
    }
    el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px');
  }, []);

  const bind = {
    onPointerDown, onPointerMove,
    onPointerUp: (e) => finish(e, false), onPointerCancel: (e) => finish(e, true),
  };
  return { ref, bind };
}
