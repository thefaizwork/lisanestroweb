'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from './use-reduced-motion';
import { creativeCategories, type CreativeCategory, type Project } from '@/lib/types';
import { Media } from './media';

function StudioMarquee() {
  const [paused, setPaused] = useState(false);
  const phrases = ['Ideas that move.', 'Design with intent.', 'Motion with meaning.', 'Made to stand out.'];
  return (
    <div className="studio-marquee">
      <p className="studio-marquee-static">Ideas that move. Design with intent. Motion with meaning. Made to stand out.</p>
      <div className="studio-marquee-window" aria-hidden="true">
        <div className="studio-marquee-track" style={{ animationPlayState: paused ? 'paused' : 'running' }}>
          {[0, 1].map(copy => (
            <div className="studio-marquee-group" key={copy}>
              {phrases.map((phrase, index) => (
                <span className="studio-marquee-item" key={phrase}>
                  <span className={index % 2 ? 'studio-marquee-accent' : ''}>{phrase}</span>
                  <span className="studio-marquee-dot">&bull;</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button
        className="studio-marquee-toggle"
        type="button"
        onClick={() => setPaused(value => !value)}
        aria-label={paused ? 'Resume scrolling studio text' : 'Pause scrolling studio text'}
        title={paused ? 'Resume scrolling text' : 'Pause scrolling text'}
      >
        {paused ? '▶' : 'Ⅱ'}
      </button>
    </div>
  );
}

export function Gallery({ initial }: { initial: Project[] }) {
  const [projects, setProjects] = useState(initial);
  const [active, setActive] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<CreativeCategory | 'All'>('All');
  const visibleProjects = category === 'All' ? projects : projects.filter(project => project.category === category);
  const reduced = useReducedMotion();
  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];
  const dialogPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refresh = () => {
      if (!document.hidden)
        fetch('/api/projects')
          .then(r => (r.ok ? r.json() : null))
          .then(data => {
            if (data) setProjects(previous =>
              JSON.stringify(previous) === JSON.stringify(data) ? previous : data,
            );
          })
          .catch(() => {});
    };
    const timer = setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);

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

  function navigateProject(direction: number) {
    if (!active || !visibleProjects.length) return;
    const index = visibleProjects.findIndex(project => project.id === active.id);
    if (index === -1) return;
    setActive(visibleProjects[(index + direction + visibleProjects.length) % visibleProjects.length]);
  }

  function card(project: Project, index: number) {
    return (
      <motion.article
        key={project.id}
        className="project-card"
        data-compact={project.category === 'Logos' ? 'logo' : project.height > project.width ? 'portrait' : 'standard'}
        data-wide={project.width / project.height >= 2.5 ? 'true' : undefined}
        style={{ '--preview-ratio': project.width / project.height } as CSSProperties}
        initial={reduced ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: reduced ? 0 : 0.5, delay: Math.min(index % 6 * 0.055, 0.4) }}
      >
        <div className="project-image">
          <Media project={project} />
          <button
            className="project-open"
            onClick={() => setActive(project)}
            aria-label={`View ${project.title}`}
          >
            <span>View project ↗</span>
          </button>
        </div>
        <button className="project-heading" onClick={() => setActive(project)}>
          <h3>{project.title}</h3>
          <span>↗</span>
        </button>
        {project.description && <p>{project.description}</p>}
        <div className="project-meta">
          <span className={`tag ${project.category === 'Shorts' || project.category === 'Long Videos' ? 'pink' : ''}`}>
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
      <div className="work-genres">
        <div className="work-genre">
          <h2 className="creative-heading">
            <button
              type="button"
              className="creative-heading-toggle"
              aria-expanded={open}
              aria-controls="creative-projects-panel"
              onClick={() => setOpen(value => !value)}
            >
              <span className="genre-title">Creative projects</span>
              <small>{String(projects.length).padStart(2, '0')}</small>
              <span className="genre-arrow" aria-hidden="true">↗</span>
            </button>
          </h2>
          <div className="creative-filters" role="group" aria-label="Filter creative projects">
            {(['All', ...creativeCategories] as const).map(item => (
              <button
                type="button"
                key={item}
                className="creative-filter"
                aria-pressed={category === item}
                aria-controls="creative-projects-panel"
                onClick={() => { setCategory(item); setOpen(true); }}
              >
                {item}
              </button>
            ))}
          </div>
          <div id="creative-projects-panel" hidden={!open}>
            {open && (
              <p className="archive-note">
                Our past projects show where it all began. A new chapter starts at Lisan Estro,
                with a higher standard for creativity, craft, and execution. Stay tuned for what&apos;s next;
                our best work is yet to come.
              </p>
            )}
            {open && (visibleProjects.length ? (
              <div className="genre-grid" data-category={category}>{visibleProjects.map(card)}</div>
            ) : (
              <p className="genre-empty" role="status">
                {category === 'All' ? 'Projects coming soon.' : `No ${category.toLowerCase()} yet. Check back soon.`}
              </p>
            ))}
          </div>
        </div>
      </div>

      <StudioMarquee />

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
                  onClick={() => navigateProject(-1)}
                  disabled={visibleProjects.length < 2}
                >
                  ← Previous
                </button>
                <button
                  onClick={() => navigateProject(1)}
                  disabled={visibleProjects.length < 2}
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
