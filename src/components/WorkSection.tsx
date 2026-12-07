import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../data/portfolio';
import { ProjectPreview } from './ProjectPreview';

interface WorkSectionProps {
  forcedProjectId?: string | null;
  forcedHiFi?: boolean;
}

export function WorkSection({ forcedProjectId = null, forcedHiFi = false }: WorkSectionProps) {
  const [activeId, setActiveId] = useState<string>(projects[0]?.id ?? '');
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const forcedRef = useRef<string | null>(forcedProjectId);
  forcedRef.current = forcedProjectId;

  useEffect(() => {
    const isDesktop = () => window.innerWidth >= 960;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!isDesktop() || forcedRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-project-id');
            if (id) setActiveId(id);
          }
        }
      },
      {
        rootMargin: '-38% 0px -42% 0px',
        threshold: 0.1,
      }
    );

    for (const project of projects) {
      const el = itemRefs.current[project.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const currentId = forcedProjectId ?? activeId;
  const activeProject = projects.find((p) => p.id === currentId) ?? projects[0];

  return (
    <section id="work" className="section-block" aria-labelledby="work-heading">
      <div className="section-head">
        <h2 id="work-heading" className="section-title">
          Selected Work
        </h2>
        <span className="section-meta">Hover preview for high-fidelity UI · {projects.length} builds</span>
      </div>

      <div className="work-split">
        {/* Left Sticky Architectural Preview Stage (Desktop) */}
        <div className="work-stage-col">
          <div className="work-stage-card">
            <div key={activeProject.id} className="work-stage-animate">
              <div className="work-stage-canvas">
                <ProjectPreview projectId={activeProject.id} forcedHiFi={forcedHiFi} />
              </div>

              <div className="work-stage-body">
                <div className="work-stage-top">
                  <h3 className="work-stage-title">{activeProject.title}</h3>
                  <span className="work-stage-role">{activeProject.role}</span>
                </div>

                <p className="work-stage-summary">{activeProject.summary}</p>

                <div className="work-stage-footer">
                  <div className="tag-row">
                    {activeProject.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="tag-row">
                    {activeProject.liveUrl && (
                      <a
                        href={activeProject.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-link"
                      >
                        <span>Live</span>
                        <ArrowUpRight size={14} strokeWidth={1.85} />
                      </a>
                    )}
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-link"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight size={14} strokeWidth={1.85} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Scrolling Editorial Project Stack */}
        <div className="work-stack-col">
          {projects.map((project) => {
            const isActive = project.id === activeProject.id;
            return (
              <article
                key={project.id}
                ref={(node) => {
                  itemRefs.current[project.id] = node;
                }}
                data-project-id={project.id}
                className={`work-entry ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => setActiveId(project.id)}
                onClick={() => setActiveId(project.id)}
              >
                {/* Mobile-only inline preview */}
                <div className="work-mobile-preview">
                  <ProjectPreview
                    projectId={project.id}
                    forcedHiFi={forcedHiFi && project.id === activeProject.id}
                  />
                </div>

                <div className="work-entry-head">
                  <button
                    type="button"
                    className="work-entry-title-btn"
                    onClick={() => setActiveId(project.id)}
                    aria-pressed={isActive}
                  >
                    {project.title}
                  </button>
                  <span className="work-entry-role">{project.role}</span>
                </div>

                <p className="work-entry-desc">{project.description}</p>

                <ul className="work-highlights">
                  {project.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className="work-entry-footer">
                  <div className="tag-row">
                    {project.tags.map((tag) => (
                      <span key={tag} className="tag-pill">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="work-entry-link"
                  >
                    <span>Source</span>
                    <ArrowUpRight size={14} strokeWidth={1.85} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
