'use client';

// StoryPlayer — full-screen 9:16 story with auto-advance, tap/keys to move, hold to pause.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ProgressBars from './ProgressBars';
import SlideDecor from './SlideDecor';
import { ShareIcon, CloseIcon } from './Icons';
import { slidesFor } from '../slides';
import { setPalette } from '@/lib/theme';

const DURATION = 7000;

export default function StoryPlayer({ data, paused: externalPause, onClose, onShare, onYear }) {
  const SLIDES = useMemo(() => slidesFor(data), [data]);
  const [cur, setCur] = useState(0);
  const [held, setHeld] = useState(false);
  const remaining = useRef(DURATION);
  const closeRef = useRef(null);
  const last = cur === SLIDES.length - 1;
  const paused = held || externalPause;

  const go = useCallback((i) => setCur(Math.max(0, Math.min(SLIDES.length - 1, i))), [SLIDES.length]);

  // New slide: reset the timer and switch colours
  useEffect(() => {
    remaining.current = DURATION;
    setPalette(cur);
  }, [cur]);

  // Auto-advance (keeps the time left when paused)
  useEffect(() => {
    if (paused || last) return;
    const start = Date.now();
    const t = setTimeout(() => go(cur + 1), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current = Math.max(400, remaining.current - (Date.now() - start));
    };
  }, [cur, paused, last, go]);

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (externalPause) return;
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cur, go, onClose, externalPause]);

  useEffect(() => { closeRef.current?.focus(); }, []);

  const Slide = SLIDES[cur];
  const onAction = (a) => {
    if (a === 'share') onShare();
    if (a === 'replay') go(0);
    if (a === 'again') onClose();
  };

  return (
    <div className="player on" role="dialog" aria-label="Your AI Wrapped">
      <div
        className={`frame${paused ? ' paused' : ''}`}
        onPointerDown={(e) => { if (!e.target.closest('.acts,.ic,.nav,.yearpick')) setHeld(true); }}
        onPointerUp={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        <ProgressBars count={SLIDES.length} current={cur} />
        <div className="top">
          {data.years.length > 1 ? (
            <label className="chip yearpick">
              <span className="sr">Year</span>
              <select value={String(data.year)} onChange={(e) => onYear(e.target.value)} aria-label="Choose year">
                {data.years.map((y) => <option key={y} value={y}>{y} · {data.yearCounts[y]} chats</option>)}
                <option value="all">All time</option>
              </select>
            </label>
          ) : (
            <span className="chip">AI Wrapped {data.year}</span>
          )}
          <div className="tools">
            <button className="ic" aria-label="Share" onClick={onShare}><ShareIcon /></button>
            <button className="ic" aria-label="Close" onClick={onClose} ref={closeRef}><CloseIcon /></button>
          </div>
        </div>

        {!last && (
          <>
            <button className="tap l" aria-label="Previous slide" onClick={() => go(cur - 1)} />
            <button className="tap r" aria-label="Next slide" onClick={() => go(cur + 1)} />
          </>
        )}

        <div key={cur}>
          <SlideDecor index={cur % 8} word={Slide.ghost} />
          <div className={`slide ${Slide.cls || ''}`}>
            <Slide d={data} onAction={onAction} />
          </div>
        </div>

        <button className="nav p" aria-label="Previous slide" onClick={() => go(cur - 1)}>‹</button>
        <button className="nav n" aria-label="Next slide" onClick={() => go(cur + 1)}>›</button>
      </div>
    </div>
  );
}
