import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { profile } from './data/portfolio';
import { AmbientCanvas } from './components/AmbientCanvas';
import { Navigation, type SectionId } from './components/Navigation';
import { PortraitFrame } from './components/PortraitFrame';
import { WorkSection } from './components/WorkSection';
import { JourneyCarousel } from './components/JourneyCarousel';
import { ServicesSection } from './components/ServicesSection';
import { StackSection } from './components/StackSection';
import { ContactSection } from './components/ContactSection';
import { GuidedTour } from './components/GuidedTour';
import { IntroLoader, shouldShowIntro } from './components/IntroLoader';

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
  const lenisRef = useRef<Lenis | null>(null);
  const portraitColRef = useRef<HTMLDivElement | null>(null);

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
  }, []);

  const toggleTour = useCallback(() => {
    setTourActive((prev) => {
      if (prev) {
        setTourPortraitBloom(false);
        setTourProjectId(null);
        setTourHiFi(false);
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
                <PortraitFrame forceColor={tourPortraitBloom} />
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

      {tourActive && (
        <GuidedTour
          onScrollToTarget={scrollToTarget}
          onStop={stopTour}
          onSetPortraitBloom={setTourPortraitBloom}
          onSetProjectState={handleTourProjectState}
        />
      )}

      {showIntro && (
        <IntroLoader onDockReveal={handleDockReveal} onDone={handleIntroDone} />
      )}
    </>
  );
}
