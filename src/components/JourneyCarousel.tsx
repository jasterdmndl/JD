import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';
import { journeyItems, type JourneyItem } from '../data/portfolio';

const LOOP_ITEMS = [
  ...journeyItems.map((item) => ({ item, copy: 0 })),
  ...journeyItems.map((item) => ({ item, copy: 1 })),
];

export function JourneyCarousel() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const metricsRef = useRef({ cycleWidth: 0, stepWidth: 0 });
  const inViewRef = useRef(true);
  const offsetRef = useRef(0);
  const tweenTargetRef = useRef<number | null>(null);
  const interactionPausedRef = useRef(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartOffsetRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const [lightboxItem, setLightboxItem] = useState<JourneyItem | null>(null);
  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = Boolean(lightboxItem);

  const measureMetrics = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = rail.querySelectorAll<HTMLElement>('[data-journey-card]');
    if (cards.length < journeyItems.length + 1) {
      metricsRef.current = { cycleWidth: rail.scrollWidth / 2, stepWidth: 380 };
      return;
    }
    const firstLeft = cards[0].offsetLeft;
    metricsRef.current = {
      cycleWidth: cards[journeyItems.length].offsetLeft - firstLeft,
      stepWidth: cards[1].offsetLeft - firstLeft,
    };
  }, []);

  const applyTransform = useCallback(
    (rawOffset: number) => {
      const rail = railRef.current;
      if (!rail) return;
      if (metricsRef.current.cycleWidth <= 0) {
        measureMetrics();
      }
      const { cycleWidth, stepWidth } = metricsRef.current;
      if (cycleWidth <= 0) return;

      const wrapped = ((rawOffset % cycleWidth) + cycleWidth) % cycleWidth;
      offsetRef.current = wrapped;
      rail.style.transform = `translate3d(${-wrapped}px, 0, 0)`;

      if (progressFillRef.current) {
        const pct = Math.max(10, Math.round((wrapped / cycleWidth) * 100));
        progressFillRef.current.style.width = `${pct}%`;
      }

      if (stepWidth > 0) {
        const nextIdx = Math.round(wrapped / stepWidth) % journeyItems.length;
        if (nextIdx !== activeIndexRef.current) {
          activeIndexRef.current = nextIdx;
          setActiveIndex(nextIdx);
        }
      }
    },
    [measureMetrics]
  );

  // Cache metrics on mount/resize and pause loop when off-screen
  useEffect(() => {
    measureMetrics();
    const onResize = () => {
      measureMetrics();
      applyTransform(offsetRef.current);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const section = sectionRef.current;
    let observer: IntersectionObserver | null = null;
    if (section) {
      observer = new IntersectionObserver(
        ([entry]) => {
          inViewRef.current = Boolean(entry?.isIntersecting);
        },
        { rootMargin: '120px 0px' }
      );
      observer.observe(section);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
    };
  }, [applyTransform, measureMetrics]);

  // Sub-pixel GPU marquee loop (works identically at 60Hz, 120Hz, 144Hz, 240Hz)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (tweenTargetRef.current !== null) {
        const current = offsetRef.current;
        const target = tweenTargetRef.current;
        const diff = target - current;

        if (Math.abs(diff) < 0.75) {
          tweenTargetRef.current = null;
          applyTransform(target);
        } else {
          const ease = 1 - Math.pow(0.001, dt / 1000);
          const next = current + diff * ease;
          const { cycleWidth } = metricsRef.current;
          if (cycleWidth > 0 && (next >= cycleWidth || next < 0)) {
            const wrappedNext = ((next % cycleWidth) + cycleWidth) % cycleWidth;
            tweenTargetRef.current = ((target % cycleWidth) + cycleWidth) % cycleWidth;
            offsetRef.current = wrappedNext;
          }
          applyTransform(next);
        }
      } else if (
        inViewRef.current &&
        isPlayingRef.current &&
        !interactionPausedRef.current &&
        !lightboxOpenRef.current
      ) {
        applyTransform(offsetRef.current + dt * 0.048); // ~48px/sec smooth drift
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [applyTransform]);

  const stepCarousel = (direction: -1 | 1) => {
    if (metricsRef.current.stepWidth <= 0) {
      measureMetrics();
    }
    const { stepWidth } = metricsRef.current;
    if (stepWidth <= 0) return;
    const base = tweenTargetRef.current ?? offsetRef.current;
    tweenTargetRef.current = base + direction * stepWidth;
  };

  // Touch swipe support on mobile
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    interactionPausedRef.current = true;
    tweenTargetRef.current = null;
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchStartOffsetRef.current = offsetRef.current;
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const currentX = e.touches[0]?.clientX ?? touchStartXRef.current;
    const delta = touchStartXRef.current - currentX;
    applyTransform(touchStartOffsetRef.current + delta);
  };

  const handleTouchEnd = () => {
    touchStartXRef.current = null;
    interactionPausedRef.current = false;
  };

  // Keyboard navigation for Lightbox
  useEffect(() => {
    if (!lightboxItem) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const idx = journeyItems.findIndex((p) => p.id === lightboxItem.id);
        if (idx === -1) return;
        const nextIdx =
          e.key === 'ArrowRight'
            ? (idx + 1) % journeyItems.length
            : (idx - 1 + journeyItems.length) % journeyItems.length;
        setLightboxItem(journeyItems[nextIdx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem]);

  const stepLightbox = (direction: -1 | 1) => {
    if (!lightboxItem) return;
    const idx = journeyItems.findIndex((p) => p.id === lightboxItem.id);
    if (idx === -1) return;
    const nextIdx = (idx + direction + journeyItems.length) % journeyItems.length;
    setLightboxItem(journeyItems[nextIdx]);
  };

  const formattedIndex = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(journeyItems.length).padStart(2, '0');

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="section-block"
      aria-labelledby="journey-heading"
    >
      <div className="section-head">
        <div className="journey-head-left">
          <h2 id="journey-heading" className="section-title">
            Journey &amp; Credentials
          </h2>
          <span className="section-meta">Hover to pause &amp; reveal color · click to inspect</span>
        </div>

        <div className="journey-controls">
          <span className="journey-counter mono-meta">
            {formattedIndex} / {formattedTotal}
          </span>
          <button
            type="button"
            className={`journey-play-btn ${!isPlaying ? 'is-paused' : ''}`}
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-pressed={!isPlaying}
            aria-label={isPlaying ? 'Pause carousel loop' : 'Play carousel loop'}
            title={isPlaying ? 'Pause loop' : 'Resume loop'}
          >
            {isPlaying ? (
              <>
                <Pause size={13} strokeWidth={1.9} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play size={13} strokeWidth={1.9} />
                <span>Play</span>
              </>
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => stepCarousel(-1)}
            aria-label="Previous journey card"
          >
            <ChevronLeft size={16} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => stepCarousel(1)}
            aria-label="Next journey card"
          >
            <ChevronRight size={16} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Infinite GPU-Accelerated Loop Viewport */}
      <div
        className="journey-viewport"
        onMouseEnter={() => {
          interactionPausedRef.current = true;
        }}
        onMouseLeave={() => {
          interactionPausedRef.current = false;
        }}
        onFocus={() => {
          interactionPausedRef.current = true;
        }}
        onBlur={() => {
          interactionPausedRef.current = false;
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        role="region"
        aria-label="Student programmer milestones and credentials"
      >
        <div ref={railRef} className="journey-rail">
          {LOOP_ITEMS.map(({ item, copy }) => {
            const isContain = item.objectFit === 'contain';
            return (
              <article
                key={`${item.id}-${copy}`}
                data-journey-card
                aria-hidden={copy === 1 ? true : undefined}
                className="journey-card"
              >
                <button
                  type="button"
                  className={`journey-media-btn ${isContain ? 'is-contain' : ''}`}
                  onClick={() => setLightboxItem(item)}
                  tabIndex={copy === 1 ? -1 : 0}
                  aria-label={`Inspect ${item.title}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className={`journey-media-img ${isContain ? 'is-contain' : ''}`}
                    style={{ objectPosition: item.objectPosition ?? 'center center' }}
                    loading="eager"
                    decoding="async"
                  />
                  <span className="journey-expand-badge" aria-hidden="true">
                    <Expand size={13} strokeWidth={1.85} />
                  </span>
                </button>

                <div className="journey-card-body">
                  <div className="journey-card-meta">
                    <span className="tag-pill">{item.category}</span>
                    <span className="journey-card-date mono-meta">{item.date}</span>
                  </div>
                  <h3 className="journey-card-title">{item.title}</h3>
                  <p className="journey-card-caption">{item.caption}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Hairline Progress Indicator */}
      <div className="journey-progress-track" aria-hidden="true">
        <div
          ref={progressFillRef}
          className="journey-progress-fill"
          style={{ width: '12%' }}
        />
      </div>

      {/* Full-Color Lightbox Modal */}
      {lightboxItem &&
        createPortal(
          <div
            className="lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            onClick={() => setLightboxItem(null)}
          >
            <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="lightbox-header">
                <div className="lightbox-title-wrap">
                  <span className="tag-pill">{lightboxItem.category}</span>
                  <span className="lightbox-title">{lightboxItem.title}</span>
                </div>

                <div className="lightbox-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => stepLightbox(-1)}
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={16} strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => stepLightbox(1)}
                    aria-label="Next photo"
                  >
                    <ChevronRight size={16} strokeWidth={1.8} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => setLightboxItem(null)}
                    aria-label="Close preview"
                  >
                    <X size={16} strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              <div className="lightbox-stage">
                <img
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  className="lightbox-img"
                />
              </div>

              <div className="lightbox-footer">
                <p className="lightbox-caption">{lightboxItem.caption}</p>
                <span className="mono-meta lightbox-date">{lightboxItem.date}</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
