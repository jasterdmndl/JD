import { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  Compass,
  FolderGit2,
  Mail,
  Moon,
  Square,
  Sun,
  User,
} from 'lucide-react';
import { profile } from '../data/portfolio';

export type SectionId = 'about' | 'work' | 'journey' | 'services' | 'contact';

interface NavigationProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  activeSection: SectionId;
  scrollProgress: number;
  onNavigate: (id: SectionId) => void;
  tourActive: boolean;
  onToggleTour: () => void;
  dockHidden?: boolean;
}

const dockItems: {
  id: SectionId;
  label: string;
  icon: typeof User;
}[] = [
  { id: 'about', label: 'About', icon: User },
  { id: 'work', label: 'Work', icon: FolderGit2 },
  { id: 'journey', label: 'Journey', icon: Award },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'contact', label: 'Contact', icon: Mail },
];

function getManilaClock(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function Navigation({
  theme,
  onToggleTheme,
  activeSection,
  scrollProgress,
  onNavigate,
  tourActive,
  onToggleTour,
  dockHidden = false,
}: NavigationProps) {
  const [clock, setClock] = useState<string>(() => getManilaClock());

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(getManilaClock());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const themeLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  const progressPct = Math.round(scrollProgress * 100);

  return (
    <>
      {/* Minimalist Sticky Top Masthead */}
      <header className="masthead">
        <div className="masthead-inner">
          <div className="masthead-left">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="masthead-brand"
            >
              {profile.name}
            </a>
            <span className="masthead-status">
              <span className="status-dot" aria-hidden="true" />
              <span>{profile.availability}</span>
            </span>
          </div>

          <div className="masthead-center" title="Philippines local time">
            <span className="mono-meta">{clock} GMT+8</span>
            <span className="masthead-sep" aria-hidden="true">·</span>
            <span>Philippines</span>
          </div>

          <div className="masthead-right">
            <button
              type="button"
              onClick={onToggleTour}
              className={`masthead-tour-btn ${tourActive ? 'is-running' : ''}`}
              aria-pressed={tourActive}
              aria-label={tourActive ? 'Stop guided tour' : 'Start guided tour'}
              title={tourActive ? 'Stop guided tour' : 'Start automated demo tour'}
            >
              {tourActive ? (
                <>
                  <Square size={11} strokeWidth={2.2} />
                  <span>Stop tour</span>
                </>
              ) : (
                <>
                  <Compass size={14} strokeWidth={1.85} />
                  <span>Tour</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="icon-btn icon-btn-theme"
              aria-label={themeLabel}
              title={themeLabel}
            >
              {theme === 'dark' ? (
                <Sun size={15} strokeWidth={1.75} />
              ) : (
                <Moon size={15} strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="masthead-cta"
            >
              Start a project
            </button>
          </div>
        </div>
      </header>

      {/* Floating Bottom Navigation Dock */}
      <nav
        className={`bottom-dock ${dockHidden ? 'is-intro-hidden' : ''}`}
        aria-label="Section navigation"
      >
        <div className="bottom-dock-inner">
          {dockItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`dock-item ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                <Icon size={14} strokeWidth={1.85} />
                <span className="dock-label">{item.label}</span>
              </button>
            );
          })}

          <span className="dock-divider" aria-hidden="true" />

          <span className="dock-progress mono-meta" title="Scroll progress">
            {progressPct}%
          </span>
        </div>
      </nav>
    </>
  );
}
