import { skills, type SkillCategory } from '../data/portfolio';

const categoryOrder: SkillCategory[] = ['Frontend', 'Backend & Core', 'Mobile & Tools'];

export function StackSection() {
  return (
    <section id="stack" className="section-block" aria-labelledby="stack-heading">
      <div className="section-head">
        <h2 id="stack-heading" className="section-title">
          Technical Stack
        </h2>
        <span className="section-meta mono-meta">{skills.length} tools</span>
      </div>

      <div className="stack-groups">
        {categoryOrder.map((category) => {
          const items = skills.filter((skill) => skill.category === category);
          return (
            <div key={category} className="stack-group">
              <div className="stack-cat">{category}</div>
              <div className="stack-pills">
                {items.map((skill) => (
                  <span key={skill.id} className="stack-pill">
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
