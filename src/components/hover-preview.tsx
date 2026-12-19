'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Project } from '@/lib/types';

interface PreviewState {
  project: Project;
  side: 'left' | 'right';
}

// Singleton event bus so cards can talk to the single preview renderer
type Listener = (state: PreviewState | null) => void;
const listeners = new Set<Listener>();
let currentState: PreviewState | null = null;

function emit(state: PreviewState | null) {
  currentState = state;
  for (const fn of listeners) fn(state);
}

export function useHoverPreview() {
  const show = useCallback((project: Project) => {
    const side = Math.random() < 0.5 ? 'left' : 'right';
    emit({ project, side });
  }, []);
  const hide = useCallback(() => emit(null), []);
  return { show, hide };
}

// The floating preview — render once at the gallery level
export function HoverPreview() {
  const reduced = useReducedMotion();
  const [state, setState] = useState<PreviewState | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(0);
  const targetPos = useRef({ x: 0, y: 0 });
  const livePos = useRef({ x: 0, y: 0 });

  // Subscribe to show/hide events
  useEffect(() => {
    const fn: Listener = (s) => setState(s);
    listeners.add(fn);
    // Sync to any event that fired before mount — deferred to avoid
    // calling setState synchronously inside the effect body.
    const id = setTimeout(() => {
      if (currentState !== null) setState(currentState);
    }, 0);
    return () => {
      clearTimeout(id);
      listeners.delete(fn);
    };
  }, []);

  // Smooth cursor tracking with lerp
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    function tick() {
      livePos.current = {
        x: livePos.current.x + (targetPos.current.x - livePos.current.x) * 0.12,
        y: livePos.current.y + (targetPos.current.y - livePos.current.y) * 0.12,
      };
      setPos({ x: livePos.current.x, y: livePos.current.y });
      rafRef.current = requestAnimationFrame(tick);
    }
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Autoplay video when preview appears
  useEffect(() => {
    if (state && videoRef.current) {
      videoRef.current.currentTime = 0;
      void videoRef.current.play().catch(() => {});
    }
  }, [state?.project.id]);

  if (reduced) return null;

  const PREVIEW_W = 320;
  const OFFSET_X = 24; // gap between cursor and preview edge

  // Position: right side = cursor.x + offset, left side = cursor.x - offset - width
  const x = state?.side === 'right'
    ? pos.x + OFFSET_X
    : pos.x - OFFSET_X - PREVIEW_W;

  // Vertically centred on cursor, clamped to viewport
  const rawY = pos.y - 100;
  const y = typeof window !== 'undefined'
    ? Math.max(16, Math.min(rawY, window.innerHeight - 220))
    : rawY;

  return (
    <AnimatePresence>
      {state && (
        <motion.div
          key={state.project.id}
          aria-hidden="true"
          className="hover-preview"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: PREVIEW_W,
            pointerEvents: 'none',
            zIndex: 200,
            transform: `translate(${x}px, ${y}px)`,
          }}
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.88 }}
          transition={{ duration: 0.2, ease: [0.165, 0.84, 0.44, 1] }}
        >
          <div
            style={{
              aspectRatio: `${state.project.width}/${state.project.height}`,
              maxHeight: 220,
              overflow: 'hidden',
              background: '#ede9e3',
            }}
          >
            {state.project.type === 'video' ? (
              <video
                ref={videoRef}
                src={state.project.src}
                poster={state.project.poster}
                muted
                loop
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <img
                src={state.project.src}
                alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
