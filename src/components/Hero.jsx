import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/he.js';
import { sortSlides } from '../lib/banner.js';
import { countdownTarget } from '../lib/countdown.js';
import FlipClock from './FlipClock.jsx';
import Snowfall from './Snowfall.jsx';

const SLIDE_MS = 6000;
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const targetLabel = (date) =>
  new Intl.DateTimeFormat('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'long', year: 'numeric' }).format(date);

// Drawn mountains for when there are no slides yet (or a slide has no photo).
function Mountains() {
  return (
    <svg className="hero-mountains" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden>
      <path d="M0 120 L0 78 L60 40 L95 62 L150 18 L205 66 L250 38 L300 70 L345 30 L400 64 L400 120 Z" fill="rgba(255,255,255,0.10)" />
      <path d="M0 120 L0 96 L70 64 L120 88 L185 52 L240 90 L300 60 L360 92 L400 76 L400 120 Z" fill="rgba(255,255,255,0.16)" />
      <path d="M150 18 L166 34 L156 32 L148 40 L140 30 Z M345 30 L358 42 L350 41 L343 47 L336 40 Z" fill="rgba(255,255,255,0.55)" />
    </svg>
  );
}

function Slide({ slide, active }) {
  return (
    <div className={`hero-slide${active ? ' on' : ''}`} aria-hidden={!active}>
      {slide.image ? <img src={slide.image} alt="" /> : <Mountains />}
      <div className="hero-text">
        {slide.title && <h2>{slide.title}</h2>}
        {slide.text && <p>{slide.text}</p>}
      </div>
    </div>
  );
}

// Top of every page: the manager's banner slides, with the flip-clock countdown under them.
export default function Hero({ trip, slides }) {
  const list = sortSlides(slides);
  const shown = list.length ? list : [{ id: 'trip', title: trip.name, text: trip.info?.resort ?? '', image: null }];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const count = shown.length;
  const current = Math.min(index, count - 1);
  const target = countdownTarget(trip.info);

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), SLIDE_MS);
    return () => clearInterval(id);
  }, [count, paused]);

  const go = (i) => setIndex(((i % count) + count) % count);

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label={t.banner.label}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        // Right-to-left: swiping right brings the next slide, like turning a page in a Hebrew book.
        if (Math.abs(dx) > 40) go(current + (dx > 0 ? 1 : -1));
      }}
    >
      <div className="hero-slides">
        {shown.map((s, i) => (
          <Slide key={s.id} slide={s} active={i === current} />
        ))}
        <Snowfall tone="hero" className="hero-snow" intensity={0.6} wind={0.1} />
        {count > 1 && (
          <div className="hero-dots">
            {shown.map((s, i) => (
              <button key={s.id} className={i === current ? 'on' : ''} aria-label={t.banner.goTo(i + 1)} aria-current={i === current} onClick={() => go(i)} />
            ))}
          </div>
        )}
      </div>
      <div className="hero-clock">
        <FlipClock target={target} caption={t.countdown.caption(targetLabel(target))} />
      </div>
    </section>
  );
}
