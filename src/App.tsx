import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { profile } from './data/portfolio';
import { AmbientCanvas } from './components/AmbientCanvas';
import { Navigation, type SectionId } from './components/Navigation';
import { PortraitFrame, type PortraitPose } from './components/PortraitFrame';
import { WorkSection } from './components/WorkSection';
import { JourneyCarousel } from './components/JourneyCarousel';
import { ServicesSection } from './components/ServicesSection';
import { StackSection } from './components/StackSection';
import { ContactSection } from './components/ContactSection';
import { GuidedTour } from './components/GuidedTour';
import { CharacterIntervention } from './components/CharacterIntervention';
import type { InterventionPhase } from './components/DroneOverlay';
import { IntroLoader, shouldShowIntro } from './components/IntroLoader';
import { CursorEffect } from './components/CursorEffect';

const DroneOverlay = lazy(() => import('./components/DroneOverlay'));

type ThemeMode = 'dark' | 'light';

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access issues
  }
  return 'dark';
}

const SECTION_IDS: SectionId[] = ['about', 'work', 'journey', 'services', 'contact'];

const SCOLD_LINES = [
  'Hey—behave. Stop bothering our visitor.',
  'Quit buzzing around—let them browse.',
  'Back to your corner, please.',
];

function clampViewport(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.min(window.innerWidth - 56, Math.max(56, x)),
    y: Math.min(window.innerHeight - 108, Math.max(84, y)),
  };
}

function getDroneRetreatTarget(): { x: number; y: number } {
  const card = document.querySelector<HTMLElement>('.portrait-card');
  const rect = card?.getBoundingClientRect();
  if (rect && rect.bottom > -24 && rect.top < window.innerHeight + 24 && rect.width > 0) {
    return {
      x: rect.left + rect.width * 1.02,
      y: rect.top + rect.height * 0.08,
    };
  }
  return { x: window.innerWidth - 68, y: 84 };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [showIntro, setShowIntro] = useState<boolean>(() => shouldShowIntro());
  const [dockRevealed, setDockRevealed] = useState<boolean>(() => !shouldShowIntro());
  const [activeSection, setActiveSection] = useState<SectionId>('about');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({
    about: true,
    work: true,
  });
  const [tourActive, setTourActive] = useState(false);
  const [tourPortraitBloom, setTourPortraitBloom] = useState(false);
  const [tourProjectId, setTourProjectId] = useState<string | null>(null);
  const [tourHiFi, setTourHiFi] = useState(false);
  const [tourDroneScanning, setTourDroneScanning] = useState(false);
  const [idleDroneScanning, setIdleDroneScanning] = useState(false);
  const [droneParked, setDroneParked] = useState(false);
  const [annoyActive, setAnnoyActive] = useState(false);
  const [afkActive, setAfkActive] = useState(false);
  const [droneBuzzing, setDroneBuzzing] = useState(false);
  const [interventionPhase, setInterventionPhase] = useState<InterventionPhase>('idle');
  const [characterVisible, setCharacterVisible] = useState(false);
  const [characterLine, setCharacterLine] = useState(SCOLD_LINES[0]);
  const [bubblePos, setBubblePos] = useState({ x: 300, y: 200 });
  const [portraitInView, setPortraitInView] = useState(true);
  const [portraitPose, setPortraitPose] = useState<PortraitPose>('center');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const lenisRef = useRef<Lenis | null>(null);
  const portraitColRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedDroneSkitRef = useRef(false);
  const annoyCountRef = useRef(0);
  const annoyActiveRef = useRef(false);
  annoyActiveRef.current = annoyActive || afkActive;
  const cursorPosRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.52 : 500,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.45 : 340,
  });
  const droneFocusRef = useRef<{ x: number; y: number } | null>(null);
  const droneTargetRef = useRef({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.84 : 900,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.28 : 220,
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // One-time deadpan portrait-drone skit per page load after intro finishes
  useEffect(() => {
    if (showIntro || tourActive || prefersReducedMotion) {
      droneFocusRef.current = null;
      setIdleDroneScanning(false);
      setPortraitPose('center');
      return;
    }

    const anchor = { ax: 0.96, ay: 0.14 };
    let faceTrackActive = !hasPlayedDroneSkitRef.current;
    let lastInView: boolean | null = null;
    const timers: number[] = [];

    const syncToPortrait = () => {
      const card = document.querySelector<HTMLElement>('.portrait-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const inView =
        rect.bottom > -24 && rect.top < window.innerHeight + 24 && rect.width > 0;

      if (!annoyActiveRef.current) {
        droneTargetRef.current = {
          x: rect.left + rect.width * anchor.ax,
          y: rect.top + rect.height * anchor.ay,
        };
        droneFocusRef.current = faceTrackActive
          ? {
              x: rect.left + rect.width * 0.5,
              y: rect.top + rect.height * 0.34,
            }
          : null;
      }

      if (lastInView !== inView) {
        lastInView = inView;
        setPortraitInView(inView);
      }
    };

    const onSync = () => syncToPortrait();
    window.addEventListener('scroll', onSync, { passive: true });
    window.addEventListener('resize', onSync, { passive: true });

    if (hasPlayedDroneSkitRef.current) {
      anchor.ax = 1.02;
      anchor.ay = 0.08;
      faceTrackActive = false;
      setDroneParked(true);
      setIdleDroneScanning(false);
      setPortraitPose('center');
      syncToPortrait();
    } else {
      setDroneParked(false);
      setIdleDroneScanning(false);
      setPortraitPose('center');
      syncToPortrait();

      const schedule = (delayMs: number, fn: () => void) => {
        timers.push(window.setTimeout(fn, delayMs));
      };

      // 1. Dart left & scan
      schedule(1100, () => {
        anchor.ax = 0.14;
        anchor.ay = 0.30;
        setIdleDroneScanning(true);
        syncToPortrait();
      });
      schedule(1280, () => setPortraitPose('left'));
      schedule(2000, () => setIdleDroneScanning(false));

      // 2. Zip above head
      schedule(3100, () => {
        anchor.ax = 0.52;
        anchor.ay = 0.06;
        syncToPortrait();
      });
      schedule(3280, () => setPortraitPose('up'));

      // 3. Hover too close on the right & scan
      schedule(5000, () => {
        anchor.ax = 0.80;
        anchor.ay = 0.33;
        setIdleDroneScanning(true);
        syncToPortrait();
      });
      schedule(5180, () => setPortraitPose('right'));

      // 4. Deadpan irritated glare -> drone flinches & powers down at top-right corner
      schedule(6350, () => setPortraitPose('irritated'));
      schedule(7250, () => {
        setIdleDroneScanning(false);
        anchor.ax = 1.02;
        anchor.ay = 0.08;
        faceTrackActive = false;
        setDroneParked(true);
        hasPlayedDroneSkitRef.current = true;
        syncToPortrait();
      });

      // 5. Face returns calmly to center
      schedule(8900, () => setPortraitPose('center'));
    }

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('scroll', onSync);
      window.removeEventListener('resize', onSync);
      droneFocusRef.current = null;
      setIdleDroneScanning(false);
      setPortraitPose('center');
    };
  }, [showIntro, tourActive, prefersReducedMotion]);

  // Track latest cursor position for mischievous drone visits
  useEffect(() => {
    if (prefersReducedMotion) return;
    const onPointerMove = (e: PointerEvent) => {
      cursorPosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [prefersReducedMotion]);

  // Schedule occasional random drone-annoying episodes (max 3 per visit)
  useEffect(() => {
    if (
      showIntro ||
      tourActive ||
      prefersReducedMotion ||
      !droneParked ||
      annoyActive ||
      afkActive ||
      annoyCountRef.current >= 3
    ) {
      return;
    }

    const delayMs =
      annoyCountRef.current === 0
        ? 16000 + Math.random() * 6000
        : 25000 + Math.random() * 15000;

    const timer = window.setTimeout(() => {
      const idx = annoyCountRef.current;
      annoyCountRef.current += 1;
      setCharacterLine(SCOLD_LINES[idx % SCOLD_LINES.length]);
      setAnnoyActive(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [showIntro, tourActive, prefersReducedMotion, droneParked, annoyActive, afkActive]);

  // Run buzz-around-visitor + 3D character bonk/scold + drone retreat sequence
  useEffect(() => {
    if (!annoyActive || tourActive || prefersReducedMotion) {
      setDroneBuzzing(false);
      setInterventionPhase('idle');
      setCharacterVisible(false);
      return;
    }

    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const buzzNearCursor = (dx: number, dy: number) => {
      const c = cursorPosRef.current;
      droneTargetRef.current = clampViewport(c.x + dx, c.y + dy);
      droneFocusRef.current = c;
    };

    setDroneBuzzing(true);
    setIdleDroneScanning(true);
    setInterventionPhase('idle');
    buzzNearCursor(54, -36);

    schedule(850, () => buzzNearCursor(-64, 24));
    schedule(1700, () => buzzNearCursor(42, 46));

    // 3D character hops in toward the buzzing drone
    schedule(2400, () => {
      const dx = droneTargetRef.current.x;
      const dy = droneTargetRef.current.y;
      const charScreenX = dx >= window.innerWidth * 0.5 ? dx - 115 : dx + 115;
      droneFocusRef.current = { x: charScreenX, y: dy };
      setInterventionPhase('approach');
    });

    // She bonks/swats the drone
    schedule(3150, () => {
      const dx = droneTargetRef.current.x;
      const dy = droneTargetRef.current.y;
      const charScreenX = dx >= window.innerWidth * 0.5 ? dx - 115 : dx + 115;
      setBubblePos({ x: charScreenX, y: dy - 78 });
      setInterventionPhase('bonk');
    });

    // Drone recoils & retreats to corner perch while she scolds it
    schedule(3550, () => {
      setInterventionPhase('scold');
      setCharacterVisible(true);
      setIdleDroneScanning(false);
      setDroneBuzzing(false);
      droneFocusRef.current = null;
      droneTargetRef.current = getDroneRetreatTarget();
    });

    // Character hops back off-screen
    schedule(5100, () => {
      setCharacterVisible(false);
      setInterventionPhase('exit');
    });

    schedule(5850, () => {
      setInterventionPhase('idle');
      setAnnoyActive(false);
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      droneFocusRef.current = null;
      setIdleDroneScanning(false);
      setDroneBuzzing(false);
      setInterventionPhase('idle');
      setCharacterVisible(false);
      setAnnoyActive(false);
    };
  }, [annoyActive, tourActive, prefersReducedMotion]);

  // AFK idle detector (~18s without pointer/scroll/keyboard/touch activity)
  useEffect(() => {
    if (
      showIntro ||
      tourActive ||
      prefersReducedMotion ||
      !droneParked ||
      annoyActive ||
      afkActive
    ) {
      return;
    }

    let idleTimer: number | null = null;
    const armTimer = () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setAfkActive(true);
      }, 18000);
    };

    armTimer();

    window.addEventListener('pointermove', armTimer, { passive: true });
    window.addEventListener('wheel', armTimer, { passive: true });
    window.addEventListener('keydown', armTimer, { passive: true });
    window.addEventListener('touchstart', armTimer, { passive: true });
    window.addEventListener('pointerdown', armTimer, { passive: true });

    return () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', armTimer);
      window.removeEventListener('wheel', armTimer);
      window.removeEventListener('keydown', armTimer);
      window.removeEventListener('touchstart', armTimer);
      window.removeEventListener('pointerdown', armTimer);
    };
  }, [showIntro, tourActive, prefersReducedMotion, droneParked, annoyActive, afkActive]);

  // AFK close-up peek & caught-red-handed startle on visitor return
  useEffect(() => {
    if (!afkActive || tourActive || prefersReducedMotion) {
      return;
    }

    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const startCursor = { ...cursorPosRef.current };
    let woke = false;
    let hasPeeked = false;

    setIdleDroneScanning(false);
    droneFocusRef.current = null;
    droneTargetRef.current = {
      x: window.innerWidth * 0.56,
      y: window.innerHeight * 0.5,
    };
    setInterventionPhase('afk-drone');

    schedule(2000, () => {
      hasPeeked = true;
      setInterventionPhase('afk-stare');
      setBubblePos({
        x: window.innerWidth * 0.5,
        y: window.innerHeight - 210,
      });
      setCharacterLine('Hello...?');
      setCharacterVisible(true);
    });

    schedule(4600, () => {
      setCharacterLine('Are you still there?');
    });

    const triggerWake = () => {
      if (woke) return;
      woke = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers.length = 0;
      removeWakeListeners();
      droneTargetRef.current = getDroneRetreatTarget();

      if (!hasPeeked) {
        setInterventionPhase('idle');
        setAfkActive(false);
        return;
      }

      setInterventionPhase('afk-startle');
      setBubblePos({
        x: window.innerWidth * 0.5,
        y: window.innerHeight - 220,
      });
      setCharacterLine(Math.random() < 0.5 ? "AHH! You're back!" : 'WHOA—caught!');
      setCharacterVisible(true);

      schedule(950, () => {
        setCharacterLine(Math.random() < 0.5 ? 'Act normal... act normal...' : 'Nothing to see here...');
      });

      schedule(2650, () => {
        setCharacterVisible(false);
        setInterventionPhase('idle');
        setAfkActive(false);
      });
    };

    const onPointerWake = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - startCursor.x, e.clientY - startCursor.y) > 8) {
        triggerWake();
      }
    };

    const removeWakeListeners = () => {
      window.removeEventListener('pointermove', onPointerWake);
      window.removeEventListener('wheel', triggerWake);
      window.removeEventListener('keydown', triggerWake);
      window.removeEventListener('touchstart', triggerWake);
      window.removeEventListener('pointerdown', triggerWake);
    };

    window.addEventListener('pointermove', onPointerWake, { passive: true });
    window.addEventListener('wheel', triggerWake, { passive: true });
    window.addEventListener('keydown', triggerWake, { passive: true });
    window.addEventListener('touchstart', triggerWake, { passive: true });
    window.addEventListener('pointerdown', triggerWake, { passive: true });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      removeWakeListeners();
      setCharacterVisible(false);
      setInterventionPhase('idle');
      setAfkActive(false);
    };
  }, [afkActive, tourActive, prefersReducedMotion]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const stepped =
        docHeight <= 0
          ? 0
          : Math.round(Math.min(1, Math.max(0, window.scrollY / docHeight)) * 100) / 100;
      setScrollProgress((prev) => (prev === stepped ? prev : stepped));

      if (portraitColRef.current) {
        if (!prefersReducedMotion && window.innerWidth >= 960) {
          const offset = Math.min(28, window.scrollY * 0.045);
          portraitColRef.current.style.transform = `translate3d(0, ${offset}px, 0)`;
        } else {
          portraitColRef.current.style.transform = '';
        }
      }

      // Deterministic active-section scroll spy
      if (window.scrollY < 140) {
        setActiveSection('about');
      } else if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveSection('contact');
      } else {
        const triggerY = window.innerHeight * 0.35;
        let current: SectionId = 'about';
        for (const id of SECTION_IDS) {
          const el = document.getElementById(id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= triggerY) {
            current = id;
          }
        }
        setActiveSection(current);
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          if (entry.isIntersecting) {
            setRevealed((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          }
        }
      },
      {
        rootMargin: '-10% 0px -18% 0px',
        threshold: [0, 0.15, 0.4, 0.75],
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      observer.disconnect();
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleDockReveal = useCallback(() => {
    setDockRevealed(true);
  }, []);

  const handleIntroDone = useCallback(() => {
    setDockRevealed(true);
    setShowIntro(false);
  }, []);

  const stopTour = useCallback(() => {
    setTourActive(false);
    setTourPortraitBloom(false);
    setTourProjectId(null);
    setTourHiFi(false);
    setTourDroneScanning(false);
  }, []);

  const toggleTour = useCallback(() => {
    setTourActive((prev) => {
      if (prev) {
        setTourPortraitBloom(false);
        setTourProjectId(null);
        setTourHiFi(false);
        setTourDroneScanning(false);
        return false;
      }
      return true;
    });
  }, []);

  const handleTourProjectState = useCallback((projectId: string | null, hiFi: boolean) => {
    setTourProjectId(projectId);
    setTourHiFi(hiFi);
  }, []);

  const scrollToSection = useCallback((id: SectionId) => {
    setActiveSection(id);
    if (id === 'about') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -84 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToTarget = useCallback((selector: string, offset = -120) => {
    if (selector === '#about') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.15 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset, duration: 1.15 });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const revealClass = (id: SectionId) =>
    `reveal-block ${revealed[id] ? 'is-in' : 'is-pre'}`;

  return (
    <>
      <AmbientCanvas theme={theme} />

      <div className="page-shell">
        <Navigation
          theme={theme}
          onToggleTheme={toggleTheme}
          activeSection={activeSection}
          scrollProgress={scrollProgress}
          onNavigate={scrollToSection}
          tourActive={tourActive}
          onToggleTour={toggleTour}
          dockHidden={!dockRevealed}
        />

        <main className="page-container">
          {/* Asymmetric 12-Column Editorial Hero */}
          <section id="about" className="hero-section" aria-labelledby="hero-heading">
            <div className="hero-grid">
              <div className="hero-copy">
                <h1 id="hero-heading" className="hero-heading hero-stagger-1">
                  {profile.headline}
                </h1>

                <p className="hero-bio hero-stagger-2">{profile.tagline}</p>

                <div className="hero-actions hero-stagger-3">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => scrollToSection('contact')}
                  >
                    <span>Start a project</span>
                    <ArrowDownRight size={15} strokeWidth={1.9} />
                  </button>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => scrollToSection('work')}
                  >
                    <span>Selected work</span>
                  </button>

                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={14} strokeWidth={1.8} />
                  </a>
                </div>
              </div>

              <div
                ref={portraitColRef}
                className="hero-portrait-col hero-stagger-2"
              >
                <PortraitFrame
                  forceColor={tourPortraitBloom}
                  pose={tourActive ? 'center' : portraitPose}
                />
                <div className="portrait-meta">
                  <span className="portrait-meta-name">{profile.name}</span>
                  <span className="portrait-meta-role">{profile.role} · {profile.location}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Sticky-Split Selected Work Showcase */}
          <div className={revealClass('work')}>
            <WorkSection forcedProjectId={tourProjectId} forcedHiFi={tourHiFi} />
          </div>

          {/* Journey & Credentials Carousel */}
          <div className={revealClass('journey')}>
            <JourneyCarousel />
          </div>

          {/* 2-Column Services & Stack Band */}
          <div className={`${revealClass('services')} band-split`}>
            <ServicesSection />
            <StackSection />
          </div>

          {/* 2-Column Closing Contact */}
          <div className={revealClass('contact')}>
            <ContactSection />
          </div>

          {/* Quiet Anchored Footer */}
          <footer className="site-footer">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <div className="footer-links">
              <a href={`mailto:${profile.email}`}>Email</a>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
              >
                Back to top
              </button>
            </div>
          </footer>
        </main>
      </div>

      {!prefersReducedMotion && (
        <Suspense fallback={null}>
          <DroneOverlay
            targetRef={droneTargetRef}
            focusPointRef={tourActive ? undefined : droneFocusRef}
            isScanning={tourActive ? tourDroneScanning : idleDroneScanning}
            isParked={!tourActive && droneParked && !droneBuzzing && !afkActive}
            interventionPhase={tourActive ? 'idle' : interventionPhase}
            theme={theme}
            visible={!showIntro && (tourActive || portraitInView || annoyActive || afkActive)}
          />
        </Suspense>
      )}

      {!prefersReducedMotion && (
        <CharacterIntervention
          visible={characterVisible && !tourActive}
          line={characterLine}
          x={bubblePos.x}
          y={bubblePos.y}
        />
      )}

      {tourActive && (
        <GuidedTour
          use3DDrone={!prefersReducedMotion}
          droneTargetRef={droneTargetRef}
          onSetDroneScanning={setTourDroneScanning}
          onScrollToTarget={scrollToTarget}
          onStop={stopTour}
          onSetPortraitBloom={setTourPortraitBloom}
          onSetProjectState={handleTourProjectState}
        />
      )}

      {showIntro && (
        <IntroLoader onDockReveal={handleDockReveal} onDone={handleIntroDone} />
      )}

      <CursorEffect enabled={!showIntro && !tourActive && !prefersReducedMotion} />
    </>
  );
}
