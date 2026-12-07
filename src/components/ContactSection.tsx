import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import { profile } from '../data/portfolio';

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [sentNote, setSentNote] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !brief.trim()) return;

    const subject = encodeURIComponent(`Freelance inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\nProject details:\n${brief.trim()}`
    );
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setSentNote(`Opening your mail client addressed to ${profile.email}.`);
  };

  return (
    <section id="contact" className="section-block" aria-labelledby="contact-heading">
      <div className="section-head">
        <h2 id="contact-heading" className="section-title">
          Contact
        </h2>
        <span className="section-meta">{profile.availability}</span>
      </div>

      <div className="contact-split">
        <div className="contact-info">
          <p className="contact-lead">
            Need a web app, storefront, or mobile POS built cleanly from start to finish? Let&apos;s talk scope.
          </p>

          <p className="contact-sub">
            Available for freelance engagements and end-to-end product builds. Typically replies within 24 hours.
          </p>

          <div className="contact-channels">
            <a href={`mailto:${profile.email}`} className="btn-primary">
              <span>{profile.email}</span>
              <ArrowUpRight size={15} strokeWidth={1.85} />
            </a>

            <button type="button" onClick={handleCopyEmail} className="copy-pill">
              {copied ? (
                <>
                  <Check size={14} strokeWidth={2} />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={14} strokeWidth={1.75} />
                  <span>Copy email</span>
                </>
              )}
            </button>

            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="copy-pill"
            >
              <span>GitHub</span>
              <ArrowUpRight size={14} strokeWidth={1.75} />
            </a>
          </div>
        </div>

        <form className="contact-form-card" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="field">
              <span className="field-label">Your name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="field-input"
              />
            </label>

            <label className="field">
              <span className="field-label">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="field-input"
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">What are you building?</span>
            <textarea
              required
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Share scope, timeline, or links if you have them..."
              className="field-textarea"
            />
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-primary">
              <Send size={14} strokeWidth={1.85} />
              <span>Send inquiry</span>
            </button>

            {sentNote && <span className="form-note is-success">{sentNote}</span>}
          </div>
        </form>
      </div>
    </section>
  );
}
