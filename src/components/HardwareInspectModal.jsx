import React, { useEffect } from 'react';
import { BookOpen, Cpu, ExternalLink, Pause, Play, Server, X } from 'lucide-react';
import { PROJECTS, SKILLS } from '../constants';
import { SHELF_BOOKS, getShelfBookById } from '../workstation/shelfBooks';

const HardwareInspectModal = ({
  inspectTarget,
  robotRunning,
  onToggleRobot,
  onSelectBook,
  onClose,
  onOpenPortfolioSection,
}) => {
  useEffect(() => {
    if (!inspectTarget) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectTarget, onClose]);

  if (!inspectTarget) return null;

  if (inspectTarget.startsWith('book:')) {
    const bookId = inspectTarget.replace('book:', '');
    const book = getShelfBookById(bookId);
    const interactiveBooks = SHELF_BOOKS.filter((b) => b.interactive);
    if (!book) return null;

    return (
      <div className="ws-inspect-card" role="region" aria-label={`${book.title} bookshelf volume`}>
        <div className="ws-inspect-head">
          <span className="ws-inspect-badge">
            <BookOpen size={14} />
            BOOKSHELF · INTERACTIVE VOLUME
          </span>
          <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close inspector">
            <X size={15} />
          </button>
        </div>

        <h4>{book.title}</h4>
        <p className="ws-inspect-desc">{book.description}</p>

        <div className="ws-inspect-metrics">
          <div>
            <span>Domain</span>
            <strong>{book.subtitle}</strong>
          </div>
          <div>
            <span>Shelf Volumes</span>
            <strong>{interactiveBooks.length} Interactive · Expandable</strong>
          </div>
        </div>

        {interactiveBooks.length > 1 && (
          <div className="ws-inspect-stack-list">
            {interactiveBooks.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ws-chip-btn"
                onClick={() => onSelectBook?.(`book:${item.id}`)}
              >
                {item.title}
              </button>
            ))}
          </div>
        )}

        <div className="ws-inspect-actions">
          {book.url && (
            <a
              className="ws-chip-btn is-accent"
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={13} />
              <span>Open {book.subtitle}</span>
            </a>
          )}
        </div>
      </div>
    );
  }

  if (inspectTarget === 'robot') {
    const robotProject = PROJECTS.find((p) => p.id === 'line-following-robot');
    return (
      <div className="ws-inspect-card" role="region" aria-label="ESP32 Line-Follower Inspector">
        <div className="ws-inspect-head">
          <span className="ws-inspect-badge">
            <Cpu size={14} />
            BOT-06 · HARDWARE LAB
          </span>
          <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close inspector">
            <X size={15} />
          </button>
        </div>

        <h4>{robotProject?.title || 'Line-Following Robot'}</h4>
        <p className="ws-inspect-desc">{robotProject?.description}</p>

        <div className="ws-inspect-metrics">
          <div>
            <span>MCU</span>
            <strong>ESP32 DevKit</strong>
          </div>
          <div>
            <span>Sensor Array</span>
            <strong>RLS-08 + ADS1115</strong>
          </div>
          <div>
            <span>Control</span>
            <strong>PID Closed-Loop</strong>
          </div>
          <div>
            <span>State</span>
            <strong>{robotRunning ? 'TRACKING ACTIVE' : 'STANDBY'}</strong>
          </div>
        </div>

        <div className="ws-inspect-actions">
          <button type="button" className="ws-chip-btn is-accent" onClick={onToggleRobot}>
            {robotRunning ? <Pause size={13} /> : <Play size={13} />}
            <span>{robotRunning ? 'Pause PID Loop' : 'Run PID Loop'}</span>
          </button>
          <button
            type="button"
            className="ws-chip-btn"
            onClick={() => {
              onClose();
              onOpenPortfolioSection('#projects');
            }}
          >
            <ExternalLink size={13} />
            <span>View Project #06</span>
          </button>
        </div>
      </div>
    );
  }

  if (inspectTarget === 'workstation') {
    return (
      <div className="ws-inspect-card" role="region" aria-label="Workstation Engineering Stack">
        <div className="ws-inspect-head">
          <span className="ws-inspect-badge">
            <Server size={14} />
            MAC STUDIO WORKSTATION
          </span>
          <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close inspector">
            <X size={15} />
          </button>
        </div>

        <h4>Engineering &amp; Runtime Stack</h4>
        <p className="ws-inspect-desc">
          Built around full-stack TypeScript/Python systems, distributed databases, PyTorch RL workflows, and real-time hardware tooling.
        </p>

        <div className="ws-inspect-stack-list">
          {SKILLS.slice(0, 4).map((group) => (
            <div key={group.id} className="ws-inspect-stack-row">
              <span>{group.category}</span>
              <strong>{group.items.slice(0, 4).join(' · ')}</strong>
            </div>
          ))}
        </div>

        <div className="ws-inspect-actions">
          <button
            type="button"
            className="ws-chip-btn is-accent"
            onClick={() => {
              onClose();
              onOpenPortfolioSection('#skills');
            }}
          >
            <ExternalLink size={13} />
            <span>Explore Full Toolkit</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default HardwareInspectModal;
