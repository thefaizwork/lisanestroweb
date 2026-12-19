'use client';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { animate } from 'animejs';
import { site } from '@/lib/config';
import { Magnetic } from './magnetic';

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
      <motion.header
        className="navigation"
        animate={{
          backdropFilter: scrolled ? 'blur(12px)' : 'blur(0px)',
          borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
        }}
        transition={{ duration: 0.3 }}
      >
        <a className="brand" href="#top" aria-label="Lisan Estro home">
          <span className="brand-symbol">le</span>
          <span>lisan estro<span className="brand-dot">®</span></span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Work <sup>01</sup></a>
          <a href="#agency">Agency <sup>02</sup></a>
          <a href="#services">Services <sup>03</sup></a>
          <a href="#contact">Let&apos;s talk ↗</a>
        </nav>
        <Magnetic>
          <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            Menu <span>＋</span>
          </button>
        </Magnetic>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="menu-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.79 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                position: 'fixed',
                inset: 0,
                background: '#101c2a',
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
                {['Work', 'Agency', 'Services', 'Contact'].map((label, i) => (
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
                    <sup style={{ font: '12px monospace', marginRight: '30px' }}>0{i + 1}</sup>
                    {label}
                    <span style={{ marginLeft: 'auto' }}>↗</span>
                  </motion.a>
                ))}
              </nav>
              <p style={{ paddingTop: '25px', color: 'var(--muted)' }}>Independent minds. Uncommon outcomes.</p>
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
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat('en', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'Asia/Kolkata',
        }).format(new Date()),
      );
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  function glow() {
    if (!reduced && accent.current)
      animate(accent.current, { opacity: [0.35, 1], duration: 700, ease: 'outQuart' });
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
            Independent creative &amp; technology studio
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

        <motion.div
          className="intro-notes"
          initial={reduced ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease }}
        >
          <div className="eyebrow rule">A way of seeing / 001</div>
          {site.beliefs.map((belief, i) => (
            <p key={belief}>
              <span>({i + 1})</span> {belief}
            </p>
          ))}
        </motion.div>

        <motion.div
          className="intro-contact"
          initial={reduced ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease }}
        >
          <div className="eyebrow rule">Open a conversation / 002</div>
          <a className="highlight-link" href="#contact">Start something ↗</a>
          <p>A new idea, a different direction,<br />or a good conversation.<br />We&apos;re listening.</p>
          <div className="status"><i />Open to collaborations</div>
          <div className="mini-mark">
            <img src="/brand/logo.png" alt="Lisan Estro grainy neon monogram" width="1024" height="1536" />
          </div>
        </motion.div>
      </div>

      <div className="hero-bottom">
        <span className="eyebrow">India · Working everywhere</span>
        <span className="eyebrow clock">{time || '—'} IST</span>
        <span className="eyebrow">Scroll to discover ↓</span>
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
        <span>03 / What we bring</span>
        <span>Creativity × Technology</span>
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
          {[{ name: 'Creative', items: site.creative }, { name: 'Technology', items: site.technology }].map(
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
  const reduced = useReducedMotion();
  const ctaRef = useRef(null);
  const ctaInView = useInView(ctaRef, { once: true, amount: 0.15 });
  const ease: [number, number, number, number] = [0.165, 0.84, 0.44, 1];

  return (
    <footer id="contact">
      <div className="section-label">
        <span>04 / Your next chapter</span>
        <span>Let&apos;s make it happen</span>
      </div>
      <Magnetic strength={{ x: 8, y: 5 }}>
        <motion.button
          ref={ctaRef}
          className="contact-title"
          onClick={() => dialog.current?.showModal()}
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={ctaInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease }}
        >
          Have a good<br /><em>feeling?</em><span>↗</span>
        </motion.button>
      </Magnetic>
      <div className="footer-bottom">
        <a href="#top" className="brand">lisan estro®</a>
        <p>Independent minds. Uncommon outcomes.</p>
        <div>{site.socials.map(s => <a key={s.label} href={s.url}>{s.label} ↗</a>)}</div>
        <a href="#top">Back to top ↑</a>
      </div>
      <div className="colophon">
        <span>© {new Date().getFullYear()} Lisan Estro</span>
        <span>Creativity, in good company.</span>
      </div>
      <dialog ref={dialog} className="contact-dialog">
        <div className="dialog-top">
          <span className="eyebrow">A conversation starts here</span>
          <button autoFocus onClick={() => dialog.current?.close()} aria-label="Close contact dialog">Close <span aria-hidden="true">×</span></button>
        </div>
        <h2>Tell us what<br />you have in mind.</h2>
        {site.email ? (
          <a className="contact-email" href={`mailto:${site.email}`}>{site.email} ↗</a>
        ) : (
          <p>Our contact details are coming soon. We&apos;re preparing a new space for good conversations.</p>
        )}
      </dialog>
    </footer>
  );
}
