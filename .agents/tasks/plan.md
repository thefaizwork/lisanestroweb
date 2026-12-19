# Implementation Plan

## Context

- **Build/dev command**: `npm run dev` (next dev --webpack --hostname 127.0.0.1)
- **Build check**: `npm run build` (next build --webpack)
- **Type check**: `npm run typecheck` (tsc --noEmit)
- **Lint**: `npm run lint`
- **Layout constraint**: `src/app/layout.tsx` is a Server Component. The Next.js docs (node_modules/next/dist/docs/app/guides/lazy-loading.md) explicitly state that `ssr: false` must be used inside a Client Component. Dynamic imports with `ssr: false` therefore require a thin `'use client'` wrapper component; they cannot live directly in the Server Component layout.
- **No TypeScript types**: per constraint, no type annotations in new code.
- **No separate CSS files**: all CSS goes at the end of `src/app/globals.css`.

---

- [ ] 1. Install Playfair Display Variable font package.
      Run `npm install @fontsource-variable/playfair-display` in the project root.
      Files: `package.json`, `package-lock.json` (auto-updated by npm)
      Verify: `npm run build` completes without module-not-found errors; `node_modules/@fontsource-variable/playfair-display` exists.

- [ ] 2. Add display font CSS variable and update font references in `globals.css`.
      In the `@theme` block, add `--font-display:'Playfair Display Variable',Georgia,serif;` after `--font-sans`.
      Update every existing `font-family:Georgia,serif` reference (in `.intro-main h1 span`, `.services-layout em`, `.contact-title em`) to `var(--font-display)`.
      Add `scroll-padding-top:112px` (replacing the current `30px`).
      Files: `src/app/globals.css`
      Verify: `npm run build` — no CSS parse errors.

- [ ] 3. Import Playfair Display in `layout.tsx` and apply display font to Hero h1 italic span.
      Add `import '@fontsource-variable/playfair-display';` after the Manrope import.
      The Hero h1 `<span ref={accent}>move.</span>` already carries `.intro-main h1 span` which now resolves to `var(--font-display)` after step 2 — no JSX change needed there.
      Files: `src/app/layout.tsx`
      Verify: `npm run typecheck` passes; dev server shows Playfair Display on "move." and "put to work." italic text.

- [ ] 4. Create `src/components/clients.tsx` — a `'use client'` shell that holds all `ssr:false` dynamic imports.
      Per the Next.js docs, `ssr: false` only works inside Client Components. Since `layout.tsx` is a Server Component, create a dedicated wrapper:
      ```tsx
      'use client';
      import dynamic from 'next/dynamic';
      const Preloader = dynamic(() => import('./preloader'), { ssr: false });
      const Cursor = dynamic(() => import('./cursor'), { ssr: false });
      export function ClientShell() {
        return <><Preloader /><Cursor /></>;
      }
      ```
      Files: `src/components/clients.tsx`
      Verify: file saves without TypeScript errors (`npm run typecheck`).

- [ ] 5. Create `src/components/preloader.tsx` — full-screen branded preloader.
      Implementation:
      - `'use client'` component.
      - State: `const [visible, setVisible] = useState(true)`.
      - `useEffect` on mount: set a 500ms minimum timer; also listen for `window` `load` event. When both fire (whichever is last), call `setVisible(false)`.
      - Render with `AnimatePresence` from `motion/react`. When `visible` is true, render a `motion.div` with `key="preloader"` as the child. When `visible` becomes false, `AnimatePresence` triggers the exit.
      - The `motion.div` props:
        - `style`: `position:'fixed', inset:0, zIndex:100, background:'var(--paper)', display:'flex', alignItems:'center', justifyContent:'center'`
        - `initial`: `{ opacity: 1, y: 0 }`
        - `exit`: `{ opacity: 0, y: -20 }`
        - `transition`: `{ duration: 0.5, ease: [0.165, 0.84, 0.44, 1] }`
      - Inside: `<img src="/brand/logo.png" alt="" width={120} height={180} style={{objectFit:'contain'}} />`
      - `useReducedMotion`: if reduced, set exit to `{ opacity: 0, y: 0 }` and duration to 0.
      Files: `src/components/preloader.tsx`
      Verify: `npm run typecheck` passes; dev server shows preloader on page load then fades out.

- [ ] 6. Create `src/components/magnetic.tsx` — magnetic hover wrapper.
      Implementation:
      - `'use client'` component that accepts `children` and an optional `strength` prop (defaults: `{ x: 12, y: 8 }`).
      - Imports: `useRef`, `useReducedMotion` from react/motion; `useMotionValue`, `useSpring`, `motion` from `motion/react`.
      - `const mx = useMotionValue(0); const my = useMotionValue(0);`
      - Springs: `const sx = useSpring(mx, { stiffness: 300, damping: 25 }); const sy = useSpring(my, { stiffness: 300, damping: 25 });`
      - `const ref = useRef(null);`
      - `onMouseMove`: compute cursor offset from element center using `ref.current.getBoundingClientRect()`, clamp to `±strength.x` / `±strength.y`, set `mx` and `my`.
      - `onMouseLeave`: set `mx.set(0); my.set(0)`.
      - If `useReducedMotion()` is true, render children directly without the wrapper (no transform).
      - Otherwise render: `<motion.div ref={ref} style={{ x: sx, y: sy, display:'inline-block' }} onMouseMove={...} onMouseLeave={...}>{children}</motion.div>`
      Files: `src/components/magnetic.tsx`
      Verify: `npm run typecheck` passes.

- [ ] 7. Create `src/components/cursor.tsx` — custom cursor.
      Implementation:
      - `'use client'` component.
      - State: `const [label, setLabel] = useState(false)` (for `.project-image` hover), `const [hovered, setHovered] = useState(false)` (for link/button hover).
      - `const cx = useMotionValue(-100); const cy = useMotionValue(-100);`
      - Spring cursor: `const sx = useSpring(cx, { stiffness: 400, damping: 28 }); const sy = useSpring(cy, { stiffness: 400, damping: 28 });`
      - `useEffect`: add `pointermove` listener on `window`; in handler update `cx.set(e.clientX); cy.set(e.clientY)`. Use pointer event delegation on `document` for `pointerover`/`pointerout` to detect `a`, `button` (sets `hovered`) and `.project-image` (sets `label`). Return cleanup.
      - Guard: check `window.matchMedia('(hover:hover) and (pointer:fine)').matches` on mount; if false, return `null` immediately.
      - Render a `motion.div` with:
        - `style`: `position:'fixed', top:0, left:0, pointerEvents:'none', zIndex:9999, x: sx, y: sy, translateX:'-50%', translateY:'-50%'`
        - Inside: a dot `div` with `className="cursor-dot"` + inline `animate` for scale (1 → 2.5 on `hovered`) and background (ink → blue).
        - Beside it, when `label` is true: `<span className="cursor-label">View ↗</span>`.
      - `useReducedMotion`: if reduced, skip the spring (use raw motion values) and skip scale animation.
      Files: `src/components/cursor.tsx`
      Verify: `npm run typecheck` passes; cursor follows mouse, scales on link hover.

- [ ] 8. Update `src/app/layout.tsx` to import the font and render `ClientShell`.
      - Add `import '@fontsource-variable/playfair-display';` (already noted in step 3 — confirm it's there).
      - Add `import { ClientShell } from '@/components/clients';`.
      - In the body JSX, add `<ClientShell />` before `{children}`:
        ```tsx
        <body><a className="skip-link" href="#main">Skip to content</a><ClientShell />{children}</body>
        ```
      Files: `src/app/layout.tsx`
      Verify: `npm run typecheck` passes; `npm run build` completes.

- [ ] 9. Update `src/components/studio.tsx` — Navigation: animated menu dialog + magnetic button + scroll behaviour.
      This step rewrites three concerns in Navigation; keep all existing JSX structure.

      **9a — Animated menu dialog (Task 2)**
      - Add state: `const [menuOpen, setMenuOpen] = useState(false);`
      - Remove `useRef<HTMLDialogElement>` for the menu dialog; replace the native `<dialog>` with an `AnimatePresence`-gated overlay:
        ```tsx
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              key="menu-overlay"
              className="menu-dialog"
              role="dialog"
              aria-modal="true"
              style={{ position:'fixed', inset:0, zIndex:200 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => { if(e.target === e.currentTarget) setMenuOpen(false); }}
            >
              {/* backdrop */}
              <motion.div
                className="menu-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.79 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
              {/* panel */}
              <motion.div className="menu-panel">
                <div className="dialog-top">
                  <span>Lisan Estro / Index</span>
                  <button autoFocus onClick={() => setMenuOpen(false)}>Close ×</button>
                </div>
                <nav>
                  {['Work','Agency','Services','Contact'].map((label, i) => (
                    <motion.a
                      key={label}
                      href={`#${label.toLowerCase()}`}
                      onClick={() => setMenuOpen(false)}
                      initial={reduced ? false : { opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? {} : { opacity: 0, y: 30 }}
                      transition={{ duration: 0.4, delay: i * 0.06, ease: [0.165,0.84,0.44,1] }}
                    >
                      <sup>0{i+1}</sup>{label}<span>↗</span>
                    </motion.a>
                  ))}
                </nav>
                <p>Independent minds. Uncommon outcomes.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        ```
      - Add `useEffect` for Escape key: `useEffect(() => { const fn = (e) => { if(e.key==='Escape') setMenuOpen(false); }; document.addEventListener('keydown',fn); return () => document.removeEventListener('keydown',fn); }, []);`
      - Change the menu button `onClick` to `() => setMenuOpen(true)`.

      **9b — Magnetic menu button (Task 5)**
      - Import `Magnetic` from `'./magnetic'`.
      - Wrap the existing `<button className="menu-button">` in `<Magnetic>...</Magnetic>`.

      **9c — Scroll behaviour (Task 8)**
      - Add state: `const [scrolled, setScrolled] = useState(false);`
      - Add `useEffect`: `window.addEventListener('scroll', () => setScrolled(window.scrollY > 60), {passive:true});` with cleanup.
      - Wrap the `<header className="navigation">` in `<motion.header className="navigation" animate={{ backdropFilter: scrolled ? 'blur(12px)' : 'blur(0px)', borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent' }} transition={{ duration: 0.3 }}>`.

      Files: `src/components/studio.tsx`
      Verify: `npm run typecheck` passes; dev server shows animated menu, magnetic button, scroll blur.

- [ ] 10. Update `src/components/studio.tsx` — Hero: staggered text reveals + magnetic CTA + display font (Task 3 + Task 5 + Task 10).

      **10a — Stagger hero text (Task 3)**
      - Replace the existing single `motion.div className="intro-main"` with individual motion elements:
        - Remove the outer `motion.div` wrapper on `intro-main` (keep the plain `<div className="intro-main">`).
        - Wrap the eyebrow div in a `motion.div` with `initial={reduced?false:{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.5,delay:.3,ease:[.165,.84,.44,1]}}`.
        - Split the h1 into two `motion.div` wrappers, one per line:
          - Line 1 "Ideas with edge.": `initial={reduced?false:{opacity:0,y:40}} animate={{opacity:1,y:0}} transition={{duration:.7,ease:[.165,.84,.44,1]}}` (delay 0)
          - Line 2 "Made to move.": same but delay `0.08`
        - Wrap the `<p>` and `.text-link` each in `motion.div` with delay `0.3` and `0.4` respectively.
      - The h1 text becomes:
        ```tsx
        <h1>
          <motion.div ...line1props>Ideas with edge.</motion.div>
          <motion.div ...line2props>Made to <span ref={accent} onPointerEnter={glow}>move.</span></motion.div>
        </h1>
        ```
        Note: wrapping block elements inside h1 is valid here since the visual result is identical. Alternatively, use `<span style={{display:'block'}}` if strict semantics are preferred — use `motion.span` with `display:'block'`.

      **10b — Intro columns fade in (Task 3)**
      - Wrap `<div className="intro-notes">` in `<motion.div initial={reduced?false:{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{duration:.6,delay:.5,ease:[.165,.84,.44,1]}}>`.
      - Wrap `<div className="intro-contact">` in `<motion.div initial={reduced?false:{opacity:0,x:20}} animate={{opacity:1,x:0}} transition={{duration:.6,delay:.6,ease:[.165,.84,.44,1]}}>`.

      **10c — Magnetic Start something link (Task 5)**
      - Import `Magnetic` (already imported from step 9).
      - Wrap `<a className="text-link" href="#work">` in `<Magnetic>...</Magnetic>`.

      **10d — Display font on h1 italic span (Task 10)**
      - The `.intro-main h1 span` CSS rule already has `font-family:var(--font-display)` after step 2, so no extra JSX needed. Confirm the `<span ref={accent}>` carries no inline font-family override.

      Files: `src/components/studio.tsx`
      Verify: `npm run typecheck`; dev server shows lines animate in with stagger and columns fade in from side.

- [ ] 11. Update `src/components/studio.tsx` — Services: scroll-triggered reveals (Task 4).
      - Add `AnimatePresence` import if not present; ensure `useInView` is imported from `motion/react`.
      - Wrap the `<h2>` in a ref-based reveal:
        ```tsx
        const servicesH2Ref = useRef(null);
        const h2InView = useInView(servicesH2Ref, { once: true, amount: 0.15 });
        // ...
        <motion.h2
          ref={servicesH2Ref}
          initial={reduced ? false : { opacity: 0, y: 30 }}
          animate={h2InView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.165,0.84,0.44,1] }}
        >
        ```
      - For each `<details>` accordion item, wrap in a `motion.div`:
        ```tsx
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: i * 0.12, ease: [0.165,0.84,0.44,1] }}
        >
          <details ...>...</details>
        </motion.div>
        ```
        (`i` is the index from the `.map()` over the two groups.)
      - The `Services` function currently has no `reduced` variable — add `const reduced = useReducedMotion();` and `const servicesH2Ref = useRef(null);` and `const h2InView = useInView(servicesH2Ref, {once:true, amount:0.15});` at the top.

      Files: `src/components/studio.tsx`
      Verify: `npm run typecheck`; dev server shows services items stagger in on scroll.

- [ ] 12. Update `src/components/studio.tsx` — Footer: scroll-triggered contact title + magnetic CTA (Task 4 + Task 5 + Task 10).
      - In `Footer`, add:
        ```tsx
        const reduced = useReducedMotion();
        const ctaRef = useRef(null);
        const ctaInView = useInView(ctaRef, { once: true, amount: 0.15 });
        ```
      - Wrap the `<button className="contact-title">` in a `motion.div` (the button itself can't be the motion element because it already has onClick):
        Wait — actually, convert the button to `motion.button`:
        ```tsx
        <motion.button
          ref={ctaRef}
          className="contact-title"
          onClick={() => dialog.current?.showModal()}
          initial={reduced ? false : { opacity: 0, y: 40 }}
          animate={ctaInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.165,0.84,0.44,1] }}
        >
        ```
      - Wrap that `motion.button` in `<Magnetic strength={{ x: 8, y: 5 }}>` (large element, use smaller strength).
      - The `.contact-title em` already has `font-family:var(--font-display)` after step 2 — no extra JSX needed.
      - The Footer already uses a `useRef` for its contact dialog — keep it.

      Files: `src/components/studio.tsx`
      Verify: `npm run typecheck`; footer button animates in on scroll.

- [ ] 13. Update `src/components/gallery.tsx` — project card reveal stagger fix (Task 7).
      In the `card` function:
      - Change `initial={false}` to `initial={reduced ? false : { opacity: 0, y: 28 }}`.
      - Keep `whileInView={{ opacity: 1, y: 0 }}` and `viewport={{ once: true, amount: 0.05 }}`.
      - Change the stagger delay expression from `index % 3 * 0.06` to `Math.min(index % 6 * 0.055, 0.4)`.
      - The `reduced` variable is already declared in `Gallery` — verify it's in scope where `card` is defined (it is, since `card` is a closure inside `Gallery`).

      Files: `src/components/gallery.tsx`
      Verify: `npm run typecheck`; dev server shows masonry cards stagger in with better rhythm.

- [ ] 14. Update `src/components/gallery.tsx` — project dialog animation (Task 11).
      Replace the native `<dialog ref={dialog}>` for projects with a state-driven animated overlay:
      - Remove `dialog` ref and the `open(project)` call to `showModal()`. Change `open` function to just `setActive(project)`.
      - In the JSX, replace the `<dialog ref={dialog} ...>` block with:
        ```tsx
        <AnimatePresence>
          {active && (
            <motion.div
              key="project-dialog"
              role="dialog"
              aria-modal="true"
              className="project-dialog-overlay"
              style={{ position:'fixed', inset:0, zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', background:'#101c2ac9', backdropFilter:'blur(8px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => { if(e.target === e.currentTarget) setActive(null); }}
            >
              <motion.div
                className="project-dialog"
                style={{ background:'var(--paper)', padding:'25px', maxHeight:'94dvh', overflowY:'auto', margin:'auto' }}
                initial={reduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.165,0.84,0.44,1] }}
              >
                <div className="dialog-top">
                  <span className="eyebrow">Selected perspective</span>
                  <button autoFocus onClick={() => setActive(null)} aria-label="Close project">Close ×</button>
                </div>
                {/* all existing active content — expanded media, expanded-info, dialog-next — verbatim */}
                <div className="expanded-media"><Media key={active.id} project={active} expanded/></div>
                <div className="expanded-info">...</div>
                <div className="dialog-next">...</div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        ```
      - Add Escape key handler in `useEffect` (similar to step 9): `if(e.key==='Escape') setActive(null)`.
      - Remove the `onClose` attribute (no longer a native dialog).
      - Keep all prev/next navigation logic unchanged — it still uses `setActive(projects[...])`.
      - Import `AnimatePresence` from `motion/react` if not already (it's currently only `motion,useReducedMotion` — add `AnimatePresence`).

      Files: `src/components/gallery.tsx`
      Verify: `npm run typecheck`; project dialog animates in and out.

- [ ] 15. Add all required CSS to end of `src/app/globals.css` (Task 12).
      Append the following blocks after the last `@media` rule:

      ```css
      /* sticky navigation */
      .navigation{position:sticky;top:0;z-index:50;background:var(--paper)}

      /* menu overlay */
      .menu-backdrop{position:fixed;inset:0;background:#101c2a;z-index:-1}
      .menu-panel{position:relative;background:var(--paper);width:min(900px,94vw);margin:auto;padding:25px;max-height:94dvh;overflow-y:auto}
      .menu-dialog{display:flex;align-items:flex-start;justify-content:center;padding-top:3vh}

      /* custom cursor */
      @media(hover:hover) and (pointer:fine){body{cursor:none}}
      .cursor-dot{width:10px;height:10px;border-radius:50%;background:var(--ink);transition:transform .18s var(--ease),background .18s var(--ease)}
      .cursor-label{font:10px monospace;color:var(--paper);background:var(--ink);padding:4px 7px;margin-left:8px;white-space:nowrap;pointer-events:none}

      /* preloader */
      /* (all preloader styling is inline on the motion.div — no class needed) */
      ```

      Note: `.navigation` already exists in globals.css — the sticky rule must be **merged** with the existing rule, not duplicated. Find the existing `.navigation{height:112px;display:flex;...}` block and add `position:sticky;top:0;z-index:50;background:var(--paper)` to it. Add only the new classes (menu-backdrop, menu-panel, cursor-dot, cursor-label) at the end.

      Files: `src/app/globals.css`
      Verify: `npm run build` completes; dev server shows sticky nav.

- [ ] 16. Final integration check.
      Run `npm run typecheck` and `npm run build` from the project root to confirm all tasks compile cleanly. Start `npm run dev` and verify:
      - Preloader appears on hard refresh and exits smoothly.
      - Menu opens/closes with animation; Escape key closes it.
      - Hero text lines stagger in on page load.
      - Scroll past 60px adds blur/border to nav.
      - Services and footer sections reveal on scroll.
      - Magnetic effect on menu button, hero CTA, and footer button.
      - Custom cursor follows mouse, scales on links, shows label on project images.
      - Project dialog animates in/out.
      - Playfair Display renders on "move.", "put to work.", and footer CTA em.
      Verify: `npm run build` exits 0.

---

## Dependency Order

Steps 1 → 2 → 3 must run before step 8 (layout needs the font import and ClientShell).
Steps 4 → 5, 4 → 7 (clients.tsx depends on preloader.tsx and cursor.tsx existing).
Step 6 must run before steps 9, 10, 12 (magnetic.tsx used in studio.tsx).
Steps 9–12 can run in any order relative to each other (all edit studio.tsx — do them in a single editing pass).
Step 13 and 14 edit gallery.tsx — do them in a single pass.
Step 15 (CSS) can run any time but must precede step 16.
Step 16 is always last.
