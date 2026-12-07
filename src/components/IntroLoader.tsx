import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const SESSION_KEY = 'jld_intro_seen';

export function shouldShowIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

interface IntroLoaderProps {
  onDockReveal: () => void;
  onDone: () => void;
}

interface DockTargetRect {
  width: number;
  height: number;
  bottom: number;
}

function measureDockTarget(): DockTargetRect {
  const dock = document.querySelector<HTMLElement>('.bottom-dock-inner');
  if (dock) {
    const rect = dock.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        bottom: Math.round(window.innerHeight - rect.bottom),
      };
    }
  }
  const isMobile = window.innerWidth < 640;
  return {
    width: isMobile ? 276 : 440,
    height: isMobile ? 40 : 44,
    bottom: isMobile ? 14 : 20,
  };
}

export function IntroLoader({ onDockReveal, onDone }: IntroLoaderProps) {
  const [phase, setPhase] = useState<'wireframe' | 'hifi' | 'morphing'>('wireframe');
  const [handoff, setHandoff] = useState(false);
  const [pct, setPct] = useState(0);
  const [dockRect, setDockRect] = useState<DockTargetRect | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }

    let cancelled = false;
    let rafId = 0;
    let revealTimer: number | null = null;
    let handoffTimer: number | null = null;
    let doneTimer: number | null = null;

    // Smooth 00% -> 100% eased counter synced with phase choreography
    const countStart = performance.now();
    const countDuration = 1050;
    const tickCounter = (now: number) => {
      if (cancelled) return;
      const p = Math.min(1, (now - countStart) / countDuration);
      const eased = 1 - Math.pow(1 - p, 2.5);
      setPct(Math.round(eased * 100));
      if (p < 1) {
        rafId = window.requestAnimationFrame(tickCounter);
      }
    };
    rafId = window.requestAnimationFrame(tickCounter);

    const minWireframe = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 380);
    });

    const minTotal = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 1140);
    });

    const fontsReady =
      document.fonts?.ready?.then(() => undefined).catch(() => undefined) ??
      Promise.resolve();

    const portraitReady = new Promise<void>((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => undefined).finally(resolve);
        } else {
          resolve();
        }
      };
      img.onerror = () => resolve();
      img.src = '/portrait.jpg';
    });

    const safetyTimeout = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2600);
    });

    minWireframe.then(() => {
      if (!cancelled) setPhase('hifi');
    });

    const ready = Promise.all([
      minTotal,
      Promise.race([Promise.all([fontsReady, portraitReady]), safetyTimeout]),
    ]);

    ready.then(() => {
      if (cancelled) return;
      setDockRect(measureDockTarget());
      setPhase('morphing');

      revealTimer = window.setTimeout(() => {
        if (!cancelled) onDockReveal();
      }, 420);

      handoffTimer = window.setTimeout(() => {
        if (!cancelled) setHandoff(true);
      }, 460);

      doneTimer = window.setTimeout(() => {
        if (!cancelled) onDone();
      }, 740);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (revealTimer) window.clearTimeout(revealTimer);
      if (handoffTimer) window.clearTimeout(handoffTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onDockReveal, onDone]);

  const isMorphing = phase === 'morphing';
  const isHiFi = phase === 'hifi' || isMorphing;

  const pillStyle =
    isMorphing && dockRect
      ? {
          bottom: `${dockRect.bottom}px`,
          width: `${dockRect.width}px`,
          height: `${dockRect.height}px`,
        }
      : {
          bottom: 'calc(50vh - 24px)',
          width: '216px',
          height: '48px',
        };

  return createPortal(
    <>
      <div
        className={`morph-intro-backdrop ${isMorphing ? 'is-fading' : ''}`}
        aria-hidden="true"
      />

      <div
        className={`morph-intro-pill ${isHiFi ? 'is-hifi' : 'is-wireframe'} ${
          isMorphing ? 'is-morphing' : ''
        } ${handoff ? 'is-handoff' : ''}`}
        style={pillStyle}
        role="status"
        aria-live="polite"
        aria-label="Loading portfolio"
      >
        <div className="morph-pill-inner">
          <div className="morph-jd-wrap" aria-hidden="true">
            {/* Wireframe Layer */}
            <svg viewBox="0 0 136 72" className="morph-jd-svg" fill="none">
              <rect
                x="2"
                y="2"
                width="132"
                height="68"
                rx="10"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeDasharray="6 5"
                strokeWidth="3"
              />
              <path
                d="M51 16v24c0 8.5-4.8 13.5-12.5 13.5-4.5 0-8-1.6-10.2-4.3l4.6-4.5c1.4 1.7 3.1 2.7 5.4 2.7 3.8 0 5.9-2.4 5.9-7.4V16h6.8Z"
                stroke="currentColor"
                strokeOpacity="0.65"
                strokeWidth="2.6"
                strokeDasharray="5 4"
              />
              <path
                d="M77 16h12.5c11.5 0 19 7.4 19 18.7 0 11.4-7.5 18.8-19 18.8H77V16Zm6.8 6.1v25.2h5.5c7.6 0 12.1-4.8 12.1-12.6 0-7.8-4.5-12.6-12.1-12.6h-5.5Z"
                stroke="currentColor"
                strokeOpacity="0.65"
                strokeWidth="2.6"
                strokeDasharray="5 4"
              />
            </svg>

            {/* High-Fidelity Ink Wipe Layer */}
            <svg viewBox="0 0 136 72" className="morph-jd-svg morph-jd-ink" fill="none">
              <rect
                x="2"
                y="2"
                width="132"
                height="68"
                rx="10"
                stroke="currentColor"
                strokeOpacity="0.88"
                strokeWidth="3"
              />
              <path
                d="M51 16v24c0 8.5-4.8 13.5-12.5 13.5-4.5 0-8-1.6-10.2-4.3l4.6-4.5c1.4 1.7 3.1 2.7 5.4 2.7 3.8 0 5.9-2.4 5.9-7.4V16h6.8Z"
                fill="currentColor"
              />
              <path
                d="M77 16h12.5c11.5 0 19 7.4 19 18.7 0 11.4-7.5 18.8-19 18.8H77V16Zm6.8 6.1v25.2h5.5c7.6 0 12.1-4.8 12.1-12.6 0-7.8-4.5-12.6-12.1-12.6h-5.5Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <span className="morph-pill-label mono-meta">
            {isHiFi ? 'High-Fidelity' : 'Wireframe'}
          </span>

          <span className="morph-pill-pct mono-meta">
            {String(pct).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </>,
    document.body
  );
}
