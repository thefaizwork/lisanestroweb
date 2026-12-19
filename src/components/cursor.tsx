'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export default function Cursor() {
  const [hovered, setHovered] = useState(false);
  const [label, setLabel] = useState(false);
  // Track whether we have a fine pointer — set via ref to avoid a synchronous
  // setState call inside an effect (which triggers the react-hooks/set-state-in-effect rule).
  const isFinePointer = useRef(false);
  const [ready, setReady] = useState(false);

  const cx = useMotionValue(-100);
  const cy = useMotionValue(-100);
  const reduced = useReducedMotion();

  const sx = useSpring(cx, { stiffness: 400, damping: 28 });
  const sy = useSpring(cy, { stiffness: 400, damping: 28 });

  useEffect(() => {
    isFinePointer.current = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (!isFinePointer.current) return;

    // Defer the state update out of the synchronous effect body.
    const id = requestAnimationFrame(() => setReady(true));

    const onMove = (e: PointerEvent) => {
      cx.set(e.clientX);
      cy.set(e.clientY);
      const target = e.target as Element;
      setHovered(!!target.closest('a, button'));
      setLabel(!!target.closest('.project-image'));
    };

    const onLeave = () => {
      cx.set(-100);
      cy.set(-100);
    };

    window.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [cx, cy]);

  if (!ready) return null;

  return (
    <motion.div
      className="cursor-dot"
      style={{
        x: reduced ? cx : sx,
        y: reduced ? cy : sy,
        translateX: '-50%',
        translateY: '-50%',
        scale: hovered ? 2.5 : 1,
        background: hovered ? 'var(--blue)' : 'var(--ink)',
      }}
      transition={
        reduced
          ? { duration: 0 }
          : { scale: { duration: 0.15 }, background: { duration: 0.15 } }
      }
    >
      {label && <span className="cursor-label">View ↗</span>}
    </motion.div>
  );
}
