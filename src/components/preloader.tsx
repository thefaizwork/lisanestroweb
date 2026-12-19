'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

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
    }, 500);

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
          exit={reduced ? { opacity: 0, y: 0 } : { opacity: 0, y: -20 }}
          transition={{ duration: reduced ? 0 : 0.5, ease: [0.165, 0.84, 0.44, 1] }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'var(--paper)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/brand/logo.png"
            alt="Lisan Estro"
            width={120}
            height={180}
            style={{ objectFit: 'contain' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
