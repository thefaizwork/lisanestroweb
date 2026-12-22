'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from './use-reduced-motion';

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    let loaded = false;
    let timerDone = false;

    function tryHide() {
      if (loaded && timerDone) setVisible(false);
    }

    const timer = setTimeout(() => {
      timerDone = true;
      tryHide();
    }, 600);

    function onLoad() {
      loaded = true;
      tryHide();
    }

    if (document.readyState === 'complete') {
      loaded = true;
      tryHide();
    } else {
      window.addEventListener('load', onLoad);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', onLoad);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.5, ease: [0.165, 0.84, 0.44, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'var(--paper)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/brand/logo-blend-sm.webp"
            alt="Lisan Estro"
            width={120}
            height={180}
            style={{ objectFit: 'contain', mixBlendMode: 'multiply' }}
          />
          <div className="preload-track" role="progressbar" aria-label="Opening Lisan Estro" aria-valuemin={0} aria-valuemax={100}>
            <span className="preload-fill" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
