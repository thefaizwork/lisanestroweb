'use client';
import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion } from 'motion/react';

export default function Cursor() {
  const cx = useMotionValue(-200);
  const cy = useMotionValue(-200);
  const reduced = useReducedMotion();

  useEffect(() => {
    // Only activate on true pointer device
    const mq = window.matchMedia('(hover:hover) and (pointer:fine)');
    if (!mq.matches || reduced) return;

    document.body.classList.add('cursor-active');

    const onMove = (e: PointerEvent) => {
      cx.set(e.clientX);
      cy.set(e.clientY);
    };

    const onLeave = () => {
      cx.set(-200);
      cy.set(-200);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove('cursor-active');
    };
  }, [cx, cy, reduced]);

  if (reduced) return null;

  return (
    <motion.div
      className="cursor-dot"
      style={{
        x: cx,
        y: cy,
        translateX: '-50%',
        translateY: '-50%',
      }}
    />
  );
}
