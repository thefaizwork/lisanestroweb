'use client';
import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from '@/components/theme-provider';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!mounted) return null;

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      style={{width: 28,
        height: 28,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        color: 'inherit',
        padding: 0,
        flexShrink: 0,}}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'dark' ? (
          <motion.span
            key="sun"
            initial={{scale: 0.4, rotate: 90}}
            animate={{scale: 1, rotate: 0}}
            exit={{scale: 0.4, rotate: -90}}
            transition={{duration: 0.22}}
            style={{display: 'flex', alignItems: 'center', fontSize: 16, lineHeight: 1}}
            aria-hidden="true"
          >
            ☀
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={{scale: 0.4, rotate: 90}}
            animate={{scale: 1, rotate: 0}}
            exit={{scale: 0.4, rotate: -90}}
            transition={{duration: 0.22}}
            style={{display: 'flex', alignItems: 'center', fontSize: 16, lineHeight: 1}}
            aria-hidden="true"
          >
            ☾
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
