import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/he.js';
import { timeLeft } from '../lib/countdown.js';

const pad = (n) => String(n).padStart(2, '0');

// One flip card. On a change the old top half folds down over the new number and the new bottom half
// folds into place, like a train-station board.
function FlipCard({ value, label }) {
  const [shown, setShown] = useState(value);
  const [prev, setPrev] = useState(value);
  const timer = useRef(null);

  useEffect(() => {
    if (value === shown) return undefined;
    setPrev(shown);
    setShown(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPrev(value), 600);
    return undefined;
  }, [value, shown]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const flipping = prev !== shown;
  return (
    <div className="flip-unit">
      <div className="flip-card" aria-hidden style={{ '--digits': Math.max(2, String(value).length) }}>
        <div className="flip-half flip-top"><span>{shown}</span></div>
        <div className="flip-half flip-bottom"><span>{flipping ? prev : shown}</span></div>
        {flipping && (
          <>
            <div key={`t${shown}`} className="flip-half flip-top flap-down"><span>{prev}</span></div>
            <div key={`b${shown}`} className="flip-half flip-bottom flap-up"><span>{shown}</span></div>
          </>
        )}
      </div>
      <span className="flip-label">{label}</span>
    </div>
  );
}

// Days, hours, minutes and seconds to the target, ticking every second.
export default function FlipClock({ target, caption }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = timeLeft(target, now);
  const C = t.countdown;

  if (left.done) return <div className="flip-done">{C.done}</div>;
  return (
    <div className="flip-clock" role="timer" aria-label={C.aria(left.days, left.hours, left.minutes)}>
      {/* Days on the left, seconds on the right, like a clock. */}
      <div className="flip-row" dir="ltr">
        <FlipCard value={String(left.days)} label={C.days} />
        <FlipCard value={pad(left.hours)} label={C.hours} />
        <FlipCard value={pad(left.minutes)} label={C.minutes} />
        <FlipCard value={pad(left.seconds)} label={C.seconds} />
      </div>
      {caption && <p className="flip-caption">{caption}</p>}
    </div>
  );
}
