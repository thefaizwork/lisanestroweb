'use client';
// Inline card hover preview — renders media directly inside the card's
// project-open overlay area. No floating element, no View button text.
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { Project } from '@/lib/types';

export function CardPreview({ project }: { project: Project }) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Play/pause video on hover
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (hovered) {
      el.currentTime = 0;
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [hovered, project.id]);

  return (
    <div
      className="card-preview-trigger"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setLoaded(false); }}
      aria-hidden="true"
    >
      <AnimatePresence>
        {hovered && !reduced && (
          <motion.div
            className="card-preview-media"
            initial={{ opacity: 0 }}
            animate={{ opacity: loaded ? 1 : 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {project.type === 'video' ? (
              <video
                ref={videoRef}
                src={project.src}
                poster={project.poster}
                muted
                loop
                playsInline
                onLoadedData={() => setLoaded(true)}
                onCanPlay={() => setLoaded(true)}
              />
            ) : (
              <img
                src={project.src}
                alt=""
                onLoad={() => setLoaded(true)}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
