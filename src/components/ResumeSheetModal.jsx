import React, { useEffect } from 'react';
import { ExternalLink, FileText, Printer, X } from 'lucide-react';
import { CONTACT, EDUCATION, HERO, LEADERSHIP, PROJECTS, SKILLS } from '../constants';

const ResumeSheetModal = ({ open, onClose, onOpenPortfolio }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="ws-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Nitish Singh Printable Resume Sheet"
      onClick={onClose}
    >
      <div className="ws-cv-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ws-modal-head ws-no-print">
          <div className="ws-modal-title-group">
            <span className="ws-modal-icon">
              <FileText size={16} />
            </span>
            <div>
              <h3>Resume Sheet · One-Page CV</h3>
              <p className="ws-modal-sub">Architectural Notebook Export</p>
            </div>
          </div>

          <div className="ws-modal-head-actions">
            <button type="button" className="ws-chip-btn" onClick={() => window.print()}>
              <Printer size={13} />
              <span>Print / PDF</span>
            </button>
            {onOpenPortfolio && (
              <button
                type="button"
                className="ws-chip-btn is-accent"
                onClick={() => {
                  onClose();
                  onOpenPortfolio();
                }}
              >
                <ExternalLink size={13} />
                <span>Open Full Site</span>
              </button>
            )}
            <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close Resume Sheet">
              <X size={17} />
            </button>
          </div>
        </div>

        <article className="ws-cv-paper">
          <header className="ws-cv-header">
            <div>
              <h1>{HERO.name}</h1>
              <p className="ws-cv-headline">{HERO.headline}</p>
            </div>
            <div className="ws-cv-contact">
              <span>{CONTACT.location}</span>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              <span>github.com/nitishsingh10 · linkedin.com/in/nitishsingh100</span>
            </div>
          </header>

          <section className="ws-cv-section">
            <h4>Education</h4>
            <div className="ws-cv-row">
              <strong>
                {EDUCATION.institution} — {EDUCATION.degree}
              </strong>
              <span>{EDUCATION.period}</span>
            </div>
            <p className="ws-cv-muted">
              {EDUCATION.location} · {EDUCATION.semesters.map((s) => `${s.label}: ${s.score}`).join(' | ')}
            </p>
          </section>

          <section className="ws-cv-section">
            <h4>Engineering Projects</h4>
            <div className="ws-cv-projects">
              {PROJECTS.map((project) => (
                <div key={project.id} className="ws-cv-project-item">
                  <div className="ws-cv-row">
                    <strong>
                      {project.liveDemo || project.github ? (
                        <a
                          href={project.liveDemo || project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ws-cv-project-link"
                        >
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}{' '}
                      <small>({project.category})</small>
                    </strong>
                    <span>
                      {project.liveDemo ? (
                        <>
                          <a
                            href={project.liveDemo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ws-cv-project-link"
                          >
                            {project.liveDemo.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                          </a>{' '}
                          ·{' '}
                        </>
                      ) : null}
                      {project.tags.slice(0, 4).join(' · ')}
                    </span>
                  </div>
                  <p>{project.description}</p>
                  <ul>
                    {project.highlights.slice(0, 2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="ws-cv-section">
            <h4>Technical Skills</h4>
            <div className="ws-cv-skills">
              {SKILLS.map((group) => (
                <p key={group.id}>
                  <strong>{group.category}:</strong> {group.items.join(', ')}
                </p>
              ))}
            </div>
          </section>

          <section className="ws-cv-section">
            <h4>Leadership &amp; Communities</h4>
            {LEADERSHIP.map((item) => (
              <p key={item.id}>
                <strong>{item.role}</strong> ({item.organization}) — {item.points.join(' ')}
              </p>
            ))}
          </section>
        </article>
      </div>
    </div>
  );
};

export default ResumeSheetModal;
