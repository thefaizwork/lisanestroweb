'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { site } from '@/lib/config';

export type ContactMode = 'brief' | 'call';
type Status = 'idle' | 'sending' | 'sent' | 'error';

const SLOTS = Array.from({ length: 16 }, (_, i) => {
  const minutes = 10 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

function localDate(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; q?: unknown[]; ns?: Record<string, unknown> };
declare global { interface Window { Cal?: CalFn } }

// Port of Cal.com's official embed snippet, run only when the scheduler is first shown.
// embed.js expects `ns` and `q` to exist on the stub before it loads.
function loadCal() {
  if (window.Cal) return window.Cal;
  const cal: CalFn = function (...args: unknown[]) {
    if (!cal.loaded) {
      cal.ns = {};
      cal.q = cal.q || [];
      const script = document.createElement('script');
      script.src = 'https://app.cal.com/embed/embed.js';
      document.head.appendChild(script);
      cal.loaded = true;
    }
    cal.q!.push(args);
  };
  window.Cal = cal;
  return cal;
}

let calInitialised = false;

function CalEmbed({ calLink }: { calLink: string }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    // Cal ignores a second inline() while its previous embed is still in the page, so each
    // mount gets its own target, and the call is deferred so React's dev double-mount
    // cancels the first run before it reaches Cal.
    const target = document.createElement('div');
    target.style.height = '100%';
    element.appendChild(target);
    const timer = window.setTimeout(() => {
      const cal = loadCal();
      if (!calInitialised) { cal('init', { origin: 'https://app.cal.com' }); calInitialised = true; }
      cal('inline', { elementOrSelector: target, calLink, config: { layout: 'month_view', theme: 'light' } });
      cal('ui', { hideEventTypeDetails: false, layout: 'month_view', theme: 'light' });
    }, 0);
    return () => { window.clearTimeout(timer); target.remove(); };
  }, [calLink]);
  return <div ref={container} className="cal-booker" aria-label="Book a call" />;
}
export function ContactForm({ mode, onModeChange }: { mode: ContactMode; onModeChange: (mode: ContactMode) => void }) {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [sentMode, setSentMode] = useState<ContactMode>('brief');
  const [minDate, maxDate] = useMemo(() => [localDate(0), localDate(90)], []);
  const isCall = mode === 'call';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('sending');
    try {
      const body = { ...data, kind: mode, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone };
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setSentMode(mode);
      setStatus('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message');
      setStatus('error');
    }
  }

  const tabs = (
    <div className="form-tabs" role="group" aria-label="How would you like to get in touch?">
      <button type="button" aria-pressed={!isCall} onClick={() => onModeChange('brief')}>Send a brief</button>
      <button type="button" aria-pressed={isCall} onClick={() => onModeChange('call')}>Book a call</button>
    </div>
  );

  if (isCall && site.calLink) {
    const url = `https://cal.com/${site.calLink}`;
    return (
      <div className="contact-form">
        {tabs}
        <CalEmbed calLink={site.calLink} />
        <a className="cal-fallback" href={url} target="_blank" rel="noopener noreferrer">Open the scheduler in a new tab &#8599;</a>
      </div>
    );
  }

  if (status === 'sent') {
    return (
      <div className="contact-success" role="status">
        <h3>{sentMode === 'call' ? 'Call requested.' : 'Message received.'}</h3>
        <p>{sentMode === 'call' ? 'Thanks. We will confirm your time by email.' : 'Thanks for reaching out to Lisan Estro.'}</p>
        <button className="outline-button" onClick={() => setStatus('idle')}>{sentMode === 'call' ? 'Request another time' : 'Send another message'}</button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      {tabs}
      <label className="field">Your name<input name="name" autoComplete="name" required minLength={2} maxLength={120} /></label>
      <label className="field">Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      {isCall && (
        <div className="field-row">
          <label className="field">Preferred date<input name="date" type="date" required min={minDate} max={maxDate} /></label>
          <label className="field">Preferred time (your local time)
            <select name="time" required defaultValue="">
              <option value="" disabled>Choose a time</option>
              {SLOTS.map(slot => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
        </div>
      )}
      <label className="field">
        {isCall ? 'What would you like to talk about? (optional)' : 'Tell us about your project'}
        <textarea name="message" rows={4} required={!isCall} minLength={isCall ? undefined : 10} maxLength={5000} />
      </label>
      <div hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {status === 'error' && <p role="alert">{error}</p>}
      <button className="solid-button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : isCall ? 'Request this time ↗' : 'Send inquiry ↗'}
      </button>
    </form>
  );
}
