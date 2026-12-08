import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, X } from 'lucide-react';

interface TourStep {
  id: string;
  scrollSelector: string;
  scrollOffset: number;
  pointerSelectors: string[];
  pointerAnchor?: [number, number];
  caption: string;
  durationMs: number;
  projectId?: string;
  revealHiFiDelayMs?: number;
  bloomPortrait?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'intro',
    scrollSelector: '#about',
    scrollOffset: -84,
    pointerSelectors: ['.portrait-card'],
    pointerAnchor: [0.78, 0.8],
    caption: 'Meet Jhester — building web and mobile apps end-to-end.',
    durationMs: 3800,
    bloomPortrait: true,
  },
  {
    id: 'work-hydrop',
    scrollSelector: '#work',
    scrollOffset: -84,
    pointerSelectors: [
      '.work-stage-canvas .preview-frame',
      '[data-project-id="hydrop-deepo"] .work-mobile-preview .preview-frame',
    ],
    pointerAnchor: [0.28, 0.36],
    caption: 'Hydrop Deepo — low-fidelity wireframe morphing into a live dashboard.',
    durationMs: 3800,
    projectId: 'hydrop-deepo',
    revealHiFiDelayMs: 950,
  },
  {
    id: 'work-fleur',
    scrollSelector: '[data-project-id="sa-fleur-boutique"]',
    scrollOffset: -190,
    pointerSelectors: [
      '.work-stage-canvas .preview-frame',
      '[data-project-id="sa-fleur-boutique"] .work-mobile-preview .preview-frame',
    ],
    pointerAnchor: [0.74, 0.34],
    caption: 'SA Fleur Boutique — editorial floral storefront and catalog flow.',
    durationMs: 3600,
    projectId: 'sa-fleur-boutique',
    revealHiFiDelayMs: 900,
  },
  {
    id: 'work-pos',
    scrollSelector: '[data-project-id="mire-sunset-pos"]',
    scrollOffset: -190,
    pointerSelectors: [
      '.work-stage-canvas .preview-frame',
      '[data-project-id="mire-sunset-pos"] .work-mobile-preview .preview-frame',
    ],
    pointerAnchor: [0.28, 0.7],
    caption: 'Mire Sunset POS — Flutter & Dart point-of-sale engineered for speed.',
    durationMs: 3600,
    projectId: 'mire-sunset-pos',
    revealHiFiDelayMs: 900,
  },
  {
    id: 'work-campus',
    scrollSelector: '[data-project-id="campus-pulse"]',
    scrollOffset: -190,
    pointerSelectors: [
      '.work-stage-canvas .preview-frame',
      '[data-project-id="campus-pulse"] .work-mobile-preview .preview-frame',
    ],
    pointerAnchor: [0.72, 0.66],
    caption: 'Campus Pulse — student announcements, events & campus updates.',
    durationMs: 3600,
    projectId: 'campus-pulse',
    revealHiFiDelayMs: 900,
  },
  {
    id: 'journey',
    scrollSelector: '#journey',
    scrollOffset: -90,
    pointerSelectors: ['.journey-controls', '#journey .section-head'],
    pointerAnchor: [0.65, 0.55],
    caption: 'Awards, Cisco JavaScript Essentials 1 credentials, and Expo demos.',
    durationMs: 4200,
  },
  {
    id: 'services',
    scrollSelector: '#services',
    scrollOffset: -90,
    pointerSelectors: ['.services-list', '#services'],
    pointerAnchor: [0.46, 0.35],
    caption: 'Freelance delivery — from scoping architecture to shipping clean code.',
    durationMs: 4000,
  },
  {
    id: 'contact',
    scrollSelector: '#contact',
    scrollOffset: -90,
    pointerSelectors: ['.contact-channels .btn-primary', '#contact'],
    pointerAnchor: [0.5, 0.55],
    caption: 'Ready to collaborate? Send a project brief or copy email in one click.',
    durationMs: 4400,
  },
];

const TRAIL_DOTS = [
  { size: 9, maxAlpha: 0.55 },
  { size: 7.5, maxAlpha: 0.42 },
  { size: 6, maxAlpha: 0.3 },
  { size: 4.5, maxAlpha: 0.2 },
  { size: 3.5, maxAlpha: 0.12 },
];

interface GuidedTourProps {
  use3DDrone?: boolean;
  droneTargetRef?: MutableRefObject<{ x: number; y: number }>;
  onSetDroneScanning?: (scanning: boolean) => void;
  onScrollToTarget: (selector: string, offset?: number) => void;
  onStop: () => void;
  onSetPortraitBloom: (bloom: boolean) => void;
  onSetProjectState: (projectId: string | null, hiFi: boolean) => void;
}

function findVisibleTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function GuidedTour({
  use3DDrone = true,
  droneTargetRef,
  onSetDroneScanning,
  onScrollToTarget,
  onStop,
  onSetPortraitBloom,
  onSetProjectState,
}: GuidedTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [pointerVisible, setPointerVisible] = useState(false);

  const pointerRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const use3DDroneRef = useRef(use3DDrone);
  const droneTargetPropRef = useRef(droneTargetRef);
  use3DDroneRef.current = use3DDrone;
  droneTargetPropRef.current = droneTargetRef;

  const initialX = typeof window !== 'undefined' ? window.innerWidth * 0.5 : 300;
  const initialY = typeof window !== 'undefined' ? window.innerHeight * 0.35 : 220;
  const startX = droneTargetRef?.current.x ?? initialX;
  const startY = droneTargetRef?.current.y ?? initialY;

  const targetPosRef = useRef({ x: startX, y: startY });
  const headPosRef = useRef({ x: startX, y: startY });
  const trailPosRef = useRef(TRAIL_DOTS.map(() => ({ x: startX, y: startY })));

  const currentStep = TOUR_STEPS[stepIndex];
  const isLastStep = stepIndex === TOUR_STEPS.length - 1;
  const stepTimerRef = useRef<number | null>(null);
  const hiFiTimerRef = useRef<number | null>(null);
  const clickAnimTimerRef = useRef<number | null>(null);

  const updatePointerTarget = useCallback(() => {
    const target = findVisibleTarget(currentStep.pointerSelectors);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const [ax, ay] = currentStep.pointerAnchor ?? [0.52, 0.52];
    const clampedX = Math.min(window.innerWidth - 28, Math.max(24, rect.left + rect.width * ax));
    const clampedY = Math.min(window.innerHeight - 132, Math.max(72, rect.top + rect.height * ay));
    targetPosRef.current = { x: clampedX, y: clampedY };
    setPointerVisible(true);
  }, [currentStep]);

  // 60/120fps lerp loop driving Guide Pointer + trailing echo dots
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      const factorHead = 1 - Math.pow(0.0025, dt / 1000);
      const factorTrail = 1 - Math.pow(0.00001, dt / 1000);

      const head = headPosRef.current;
      const target = targetPosRef.current;

      head.x += (target.x - head.x) * factorHead;
      head.y += (target.y - head.y) * factorHead;

      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${head.x}px, ${head.y}px, 0)`;
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${head.x}px, ${head.y}px, 0)`;
      }

      if (use3DDroneRef.current && droneTargetPropRef.current) {
        droneTargetPropRef.current.current = { x: head.x, y: head.y };
      }

      const distToTarget = Math.hypot(target.x - head.x, target.y - head.y);
      const trailLag = Math.hypot(
        head.x - (trailPosRef.current[trailPosRef.current.length - 1]?.x ?? head.x),
        head.y - (trailPosRef.current[trailPosRef.current.length - 1]?.y ?? head.y)
      );
      const motionAlpha = Math.min(1, Math.max(0, (Math.max(distToTarget, trailLag) - 1.5) / 14));

      let prevX = head.x;
      let prevY = head.y;

      trailPosRef.current.forEach((pos, idx) => {
        pos.x += (prevX - pos.x) * factorTrail;
        pos.y += (prevY - pos.y) * factorTrail;

        const el = trailRefs.current[idx];
        if (el) {
          const half = TRAIL_DOTS[idx].size / 2;
          el.style.transform = `translate3d(${pos.x - half}px, ${pos.y - half}px, 0)`;
          el.style.opacity = (TRAIL_DOTS[idx].maxAlpha * motionAlpha).toFixed(3);
        }

        prevX = pos.x;
        prevY = pos.y;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Scroll smoothly, update project/portrait state, and schedule Wireframe -> Hi-Fi reveal
  useEffect(() => {
    if (hiFiTimerRef.current) window.clearTimeout(hiFiTimerRef.current);
    if (clickAnimTimerRef.current) window.clearTimeout(clickAnimTimerRef.current);

    onSetPortraitBloom(Boolean(currentStep.bloomPortrait));
    onSetProjectState(currentStep.projectId ?? null, false);
    onScrollToTarget(currentStep.scrollSelector, currentStep.scrollOffset);
    updatePointerTarget();

    const settleTimers = [60, 200, 460, 860].map((delay) =>
      window.setTimeout(updatePointerTarget, delay)
    );

    if (typeof currentStep.revealHiFiDelayMs === 'number' && currentStep.projectId) {
      const pid = currentStep.projectId;
      hiFiTimerRef.current = window.setTimeout(() => {
        setIsClicking(true);
        onSetProjectState(pid, true);
        clickAnimTimerRef.current = window.setTimeout(() => {
          setIsClicking(false);
        }, 420);
      }, currentStep.revealHiFiDelayMs);
    }

    return () => {
      settleTimers.forEach((id) => window.clearTimeout(id));
      if (hiFiTimerRef.current) window.clearTimeout(hiFiTimerRef.current);
      if (clickAnimTimerRef.current) window.clearTimeout(clickAnimTimerRef.current);
    };
  }, [currentStep, onScrollToTarget, onSetPortraitBloom, onSetProjectState, updatePointerTarget]);

  // Auto-advance timer
  useEffect(() => {
    if (stepTimerRef.current) window.clearTimeout(stepTimerRef.current);
    if (isPaused) return;

    stepTimerRef.current = window.setTimeout(() => {
      if (stepIndex < TOUR_STEPS.length - 1) {
        setStepIndex((prev) => prev + 1);
      } else {
        setIsPaused(true);
      }
    }, currentStep.durationMs);

    return () => {
      if (stepTimerRef.current) window.clearTimeout(stepTimerRef.current);
    };
  }, [currentStep.durationMs, isPaused, stepIndex]);

  useEffect(() => {
    onSetDroneScanning?.(isClicking);
    return () => {
      onSetDroneScanning?.(false);
    };
  }, [isClicking, onSetDroneScanning]);

  // Keep pointer target locked onto moving scroll positions
  useEffect(() => {
    const onSync = () => updatePointerTarget();
    window.addEventListener('scroll', onSync, { passive: true });
    window.addEventListener('resize', onSync, { passive: true });
    return () => {
      window.removeEventListener('scroll', onSync);
      window.removeEventListener('resize', onSync);
    };
  }, [updatePointerTarget]);

  // Visitor-first controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onStop();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPaused(true);
        setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPaused(true);
        setStepIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'BUTTON' && tag !== 'A') {
          e.preventDefault();
          setIsPaused((prev) => !prev);
        }
      }
    };
    const onUserScroll = () => {
      setIsPaused(true);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onUserScroll, { passive: true });
    window.addEventListener('touchmove', onUserScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('touchmove', onUserScroll);
    };
  }, [onStop]);

  const handleNextOrReplay = () => {
    if (isLastStep) {
      setStepIndex(0);
      setIsPaused(false);
    } else {
      setStepIndex((prev) => prev + 1);
    }
  };

  const formattedStep = String(stepIndex + 1).padStart(2, '0');
  const formattedTotal = String(TOUR_STEPS.length).padStart(2, '0');

  return createPortal(
    <>
      {use3DDrone ? (
        <div
          ref={spotlightRef}
          className={`tour-drone-spotlight ${pointerVisible ? 'is-visible' : ''} ${
            isClicking ? 'is-scanning' : ''
          }`}
          aria-hidden="true"
        />
      ) : (
        <>
          {/* Cursor Trail Dots (reduced-motion fallback) */}
          {TRAIL_DOTS.map((dot, idx) => (
            <span
              key={idx}
              ref={(node) => {
                trailRefs.current[idx] = node;
              }}
              className="tour-trail-dot"
              style={{ width: dot.size, height: dot.size }}
              aria-hidden="true"
            />
          ))}

          {/* Animated Minimalist Guide Pointer */}
          <div
            ref={pointerRef}
            className={`tour-pointer ${pointerVisible ? 'is-visible' : ''} ${
              isClicking ? 'is-clicking' : ''
            }`}
            aria-hidden="true"
          >
            <span className="tour-pointer-ring" />
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              className="tour-pointer-cursor"
              fill="none"
            >
              <path
                d="M4.5 3.5L19.5 11.2L12.6 13.4L10.1 20.2L4.5 3.5Z"
                fill="currentColor"
                stroke="var(--bg)"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </>
      )}

      {/* Compact Floating Tour HUD */}
      <div className="tour-hud" role="region" aria-label="Guided portfolio tour">
        <div className="tour-hud-inner">
          <span className="tour-hud-step mono-meta">
            {formattedStep}/{formattedTotal}
          </span>

          <span className="tour-hud-caption">{currentStep.caption}</span>

          <div className="tour-hud-actions">
            <button
              type="button"
              className="tour-hud-btn"
              onClick={() => {
                setIsPaused(true);
                setStepIndex((prev) => Math.max(0, prev - 1));
              }}
              disabled={stepIndex === 0}
              aria-label="Previous tour step"
              title="Previous step"
            >
              <ChevronLeft size={14} strokeWidth={2} />
            </button>

            <button
              type="button"
              className="tour-hud-btn"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Resume tour' : 'Pause tour'}
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play size={13} strokeWidth={2} /> : <Pause size={13} strokeWidth={2} />}
            </button>

            <button
              type="button"
              className="tour-hud-btn"
              onClick={handleNextOrReplay}
              aria-label={isLastStep ? 'Replay tour' : 'Next tour step'}
              title={isLastStep ? 'Replay' : 'Next step'}
            >
              {isLastStep ? (
                <RotateCcw size={13} strokeWidth={2} />
              ) : (
                <ChevronRight size={14} strokeWidth={2} />
              )}
            </button>

            <button
              type="button"
              className="tour-hud-btn tour-hud-close"
              onClick={onStop}
              aria-label="Exit guided tour"
              title="Exit tour (Esc)"
            >
              <X size={14} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
