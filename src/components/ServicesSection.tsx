import { processSteps, services } from '../data/portfolio';

export function ServicesSection() {
  return (
    <section id="services" className="section-block" aria-labelledby="services-heading">
      <div className="section-head">
        <h2 id="services-heading" className="section-title">
          Freelance Services
        </h2>
        <span className="section-meta">End-to-end delivery</span>
      </div>

      <div className="services-list">
        {services.map((service) => (
          <div key={service.id} className="service-row">
            <div className="service-name">{service.title}</div>
            <p className="service-desc">{service.description}</p>
          </div>
        ))}
      </div>

      <div className="process-grid" aria-label="Working process">
        {processSteps.map((step) => (
          <div key={step.id} className="process-step">
            <div className="process-label">{step.title}</div>
            <p className="process-copy">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
