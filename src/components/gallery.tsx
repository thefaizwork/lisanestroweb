'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Project } from '@/lib/types';
import { Media } from './media';
import { HoverPreview, useHoverPreview } from './hover-preview';

export function Gallery({ initial }: { initial: Project[] }) {
  const [projects, setProjects] = useState(initial);
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState<Project | null>(null);
  const reduced = useReducedMotion();
  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];
  const dialogPanelRef = useRef<HTMLDivElement>(null);
  const { show, hide } = useHoverPreview();

  // Periodic refresh + focus refresh
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden)
        fetch('/api/projects')
          .then(r => (r.ok ? r.json() : null))
          .then(data => { if (data) setProjects(data); })
          .catch(() => {});
    };
    const timer = setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  // Dialog keyboard: Escape to close, Tab trapped inside panel
  useEffect(() => {
    if (!active) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActive(null);
        return;
      }
      if (e.key === 'Tab' && dialogPanelRef.current) {
        const focusable = Array.from(
          dialogPanelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [active]);

  // Hide preview when dialog opens
  useEffect(() => {
    if (active) hide();
  }, [active, hide]);

  const featured = projects.filter(p => p.featured);
  const archive = projects.filter(
    p => !p.featured && (filter === 'All' || p.category === filter),
  );

  function card(project: Project, index: number) {
    return (
      <motion.article
        key={project.id}
        className="project-card"
        initial={reduced ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: reduced ? 0 : 0.5, delay: Math.min(index % 6 * 0.055, 0.4) }}
      >
        <div
          className="project-image"
          onMouseEnter={() => show(project)}
          onMouseLeave={hide}
        >
          <Media project={project} />
          <button
            className="project-open"
            onClick={() => setActive(project)}
            aria-label={`View ${project.title}`}
          >
            <span>View project ↗</span>
          </button>
          <span className="media-kind">
            {project.type === 'video' ? '↗ Motion' : project.animated ? '↗ Animated' : '↗ Still'}
          </span>
        </div>
        <button className="project-heading" onClick={() => setActive(project)}>
          <h3>{project.title}</h3>
          <span>↗</span>
        </button>
        {project.description && <p>{project.description}</p>}
        <div className="project-meta">
          <span className={`tag ${project.category.toLowerCase().includes('motion') ? 'pink' : ''}`}>
            {project.category}
          </span>
          <span>{project.year}</span>
          {project.demo && <span>Studio study</span>}
        </div>
      </motion.article>
    );
  }

  return (
    <section id="work" className="work-section">
      <div className="section-label">
        <span>01 / Selected work</span>
        <span>{String(featured.length).padStart(2, '0')} projects · An evolving collection</span>
      </div>

      {featured.length > 0 && <div className="featured-grid">{featured.map(card)}</div>}

      <div className="archive-bar">
        <span className="eyebrow">02 / The archive</span>
        <div className="filters" aria-label="Filter projects">
          {['All', ...new Set(projects.filter(p => !p.featured).map(p => p.category))].map(
            category => (
              <button
                key={category}
                aria-pressed={filter === category}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="archive-grid">{archive.map(card)}</div>

      {projects.length === 0 && (
        <p className="empty-gallery">
          New perspectives are on their way.<br />Our project archive is taking shape.
        </p>
      )}

      {/* Floating cursor preview — rendered once, portal-like via fixed positioning */}
      <HoverPreview />

      {/* Project detail overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            key="project-dialog"
            role="dialog"
            aria-modal="true"
            className="project-dialog-overlay"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#101c2ac9',
              backdropFilter: 'blur(8px)',
              padding: '3vh',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={e => { if (e.target === e.currentTarget) setActive(null); }}
          >
            <motion.div
              ref={dialogPanelRef}
              className="project-dialog"
              style={{
                background: 'var(--paper)',
                padding: '25px',
                maxHeight: '94dvh',
                overflowY: 'auto',
                margin: 'auto',
              }}
              initial={reduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease }}
            >
              <div className="dialog-top">
                <span className="eyebrow">Selected perspective</span>
                <button autoFocus onClick={() => setActive(null)} aria-label="Close project">
                  Close <span aria-hidden="true">×</span>
                </button>
              </div>
              <div className="expanded-media">
                <Media key={active.id} project={active} expanded />
              </div>
              <div className="expanded-info">
                <div>
                  <h2>{active.title}</h2>
                  <p>{active.description}</p>
                </div>
                <div>
                  <p>{active.category} / {active.year}</p>
                  {active.client && <p>{active.client}</p>}
                  {active.services.length > 0 && <p>{active.services.join(' · ')}</p>}
                  {active.externalLink && (
                    <a href={active.externalLink} target="_blank" rel="noreferrer">
                      Visit project ↗
                    </a>
                  )}
                </div>
              </div>
              <div className="dialog-next">
                <button
                  onClick={() =>
                    setActive(
                      projects[
                        (projects.findIndex(p => p.id === active.id) - 1 + projects.length) %
                          projects.length
                      ],
                    )
                  }
                >
                  ← Previous
                </button>
                <button
                  onClick={() =>
                    setActive(
                      projects[
                        (projects.findIndex(p => p.id === active.id) + 1) % projects.length
                      ],
                    )
                  }
                >
                  Next project →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
