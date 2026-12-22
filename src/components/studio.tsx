'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView } from 'motion/react';
import { useReducedMotion } from './use-reduced-motion';
import { site } from '@/lib/config';
import { Magnetic } from './magnetic';
import { ContactForm, type ContactMode } from './contact-form';
import { CalendarIcon, DiscordIcon } from './icons';

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduced = useReducedMotion();
  const menuPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (!menuOpen) return;
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && menuPanelRef.current) {
        const focusable = Array.from(
          menuPanelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [menuOpen]);

  return (
    <>
      <header className={`navigation ${scrolled ? 'is-scrolled' : ''}`}>
        <a className="brand" href="#top" aria-label="Lisan Estro home">
          <img className="brand-mark" src="/brand/le-mark.webp" width="72" height="108" alt="" />
          <span>lisan estro<span className="brand-dot">®</span></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
                    <a href="#services">Services</a>
          <a href="#contact">Let&apos;s talk ↗</a>
          <a className="nav-discord" href={site.discord} target="_blank" rel="noopener noreferrer"><DiscordIcon className="discord-icon" /> Discord</a>
        </nav>
        <Magnetic>
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            Menu <span>＋</span>
          </button>
        </Magnetic>
      </header>

      <button type="button" className="quote-float" onClick={() => window.dispatchEvent(new CustomEvent('open-contact', { detail: 'call' }))} aria-haspopup="dialog">
        <span className="quote-float-icon" aria-hidden="true"><CalendarIcon className="calendar-icon" /></span>
        <span>Book a call<small>Pick a time</small></span>
      </button>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.92 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: '#f5f0eb',
                zIndex: 49,
              }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              key="menu-panel"
              ref={menuPanelRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 50,
                background: 'var(--paper)',
                padding: '25px',
                maxHeight: '100dvh',
                overflowY: 'auto',
              }}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <div className="dialog-top">
                <span>Lisan Estro / Index</span>
                <button autoFocus onClick={() => setMenuOpen(false)} aria-label="Close menu">Close <span aria-hidden="true">×</span></button>
              </div>
              <nav>
                  {['Work', 'Services', 'Contact'].map((label, i) => (
                  <motion.a
                    key={label}
                    href={`#${label.toLowerCase()}`}
                    onClick={() => setMenuOpen(false)}
                    initial={reduced ? false : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? {} : { opacity: 0, y: 30 }}
                    transition={{ duration: 0.4, delay: i * 0.06, ease: [0.165, 0.84, 0.44, 1] }}
                    style={{ display: 'flex', alignItems: 'center', fontSize: 'clamp(42px,7vw,90px)', letterSpacing: '-.06em', padding: '12px 0', borderTop: '1px solid var(--line)' }}
                  >
                    {label}
                    <span style={{ marginLeft: 'auto' }}>↗</span>
                  </motion.a>
                ))}
                <a className="menu-discord" href={site.discord} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
                  <span><DiscordIcon className="discord-icon" /> Discord</span><span aria-hidden="true">&#8599;</span>
                </a>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export function Hero() {
  const reduced = useReducedMotion();
  const accent = useRef<HTMLSpanElement>(null);


  function glow() {
    if (!reduced && accent.current)
      animate(accent.current, { opacity: [0.35, 1] }, { duration: 0.7, ease: [0.25, 1, 0.5, 1] });
  }

  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];

  return (
    <section className="hero" id="agency">
      <div className="intro-grid">
        <div className="intro-main">
          <motion.div
            className="eyebrow rule"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease }}
          >
            Independent creative studio
          </motion.div>
          <h1>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              Ideas with edge.
            </motion.div>
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease }}
            >
              Made to <span ref={accent} onPointerEnter={glow}>move.</span>
            </motion.div>
          </h1>
          <motion.p
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease }}
          >
            {site.introduction}
          </motion.p>
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
          >
            <Magnetic>
              <a className="text-link" href="#work">Explore our work <span>↓</span></a>
            </Magnetic>
          </motion.div>
        </div>

        <div className="intro-notes">
          <div className="eyebrow rule">How the work gets made</div>
          {site.beliefs.map((belief, i) => (
            <p key={belief}>
              <span>({i + 1})</span> {belief}
            </p>
          ))}
        </div>

        <div className="intro-contact">
          <div className="eyebrow rule">Get in touch</div>
          <a className="highlight-link" href="#contact">Send a brief ↗</a>
          <p>Have a project? Drop a brief.<br />Even a rough one is fine.</p>
          <div className="status"><i />Open to collaborations</div>
          <div className="mini-mark">
            <img src="/brand/le-logo.webp" alt="Lisan Estro monogram" width="400" height="600" />
          </div>
        </div>
      </div>


    </section>
  );
}

export function Services() {
  const reduced = useReducedMotion();
  const h2Ref = useRef(null);
  const h2InView = useInView(h2Ref, { once: true, amount: 0.15 });
  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];

  return (
    <section id="services" className="services-section">
      <div className="section-label">
        <span>Services</span>
        <span>Design &amp; motion</span>
      </div>
      <div className="services-layout">
        <motion.h2
          ref={h2Ref}
          initial={reduced ? false : { opacity: 0, y: 30 }}
          animate={h2InView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease }}
        >
          Good ideas.<br />Beautifully<br /><em>put to work.</em>
        </motion.h2>
        <div>
          {site.services.map(
            (group, i) => (
              <motion.div
                key={group.name}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: i * 0.12, ease }}
              >
                <details open>
                  <summary>
                    <span>0{i + 1}</span>{group.name}<span className="plus">＋</span>
                  </summary>
                  <div className="service-list">
                    {group.items.map(item => <span key={item}>{item}</span>)}
                  </div>
                </details>
              </motion.div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<ContactMode>('brief');
  useEffect(() => {
    const open = (event: Event) => {
      setMode((event as CustomEvent).detail === 'call' ? 'call' : 'brief');
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener('open-contact', open);
    return () => window.removeEventListener('open-contact', open);
  }, []);
  const reduced = useReducedMotion();
  const ctaRef = useRef(null);
  const ctaInView = useInView(ctaRef, { once: true, amount: 0.15 });
  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];

  return (
    <footer id="contact">
      <div className="section-label">
        <span>Contact</span>
        <span>{site.email || 'Drop a brief'}</span>
      </div>
      <div className="contact-stage">
        <Magnetic strength={{ x: 8, y: 5 }}>
          <motion.button
            ref={ctaRef}
            className="contact-title"
            onClick={() => dialog.current?.showModal()}
            initial={reduced ? false : { opacity: 0, y: 40 }}
            animate={ctaInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease }}
          >
            Have a good<br /><em>feeling?</em>
          </motion.button>
        </Magnetic>
        <motion.button
          type="button"
          className="contact-side"
          onClick={() => dialog.current?.showModal()}
          initial={reduced ? false : { opacity: 0, y: 25 }}
          animate={ctaInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.18, ease }}
          aria-label="Start a project conversation"
        >
          <span className="contact-side-top">A thought worth making <span aria-hidden="true">↗</span></span>
          <img src="/brand/logo-blend.webp" alt="" width="1024" height="1536" loading="lazy" />
          <span className="contact-side-bottom">Make it real.<small>Start a conversation ↗</small></span>
        </motion.button>
      </div>
      <div className="footer-bottom">
        <a href="#top" className="brand">
          <img className="brand-mark" src="/brand/le-mark.webp" width="72" height="108" alt="" />
          lisan estro®
        </a>
        {site.socials.length > 0 && <div>{site.socials.map(s => <a key={s.label} href={s.url}>{s.label} ↗</a>)}</div>}
        <a href="#top">Back to top ↑</a>
      </div>
      <div className="colophon">
        <span>© {new Date().getFullYear()} Lisan Estro</span>
      </div>
      <dialog ref={dialog} className="contact-dialog">
        <div className="dialog-top">
          <span className="eyebrow">Start here</span>
          <button autoFocus onClick={() => dialog.current?.close()} aria-label="Close contact dialog">Close <span aria-hidden="true">×</span></button>
        </div>
        <h2>Tell us what<br />you have in mind.</h2>
        {site.email && <a className="contact-email" href={`mailto:${site.email}`}>{site.email} ↗</a>}
        <ContactForm mode={mode} onModeChange={setMode} />
      </dialog>
    </footer>
  );
}
