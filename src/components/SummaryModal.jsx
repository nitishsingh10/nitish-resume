import React, { useEffect, useState } from 'react';
import {
  Award,
  Code2,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Monitor,
  Sparkles,
  X,
} from 'lucide-react';
import { CONTACT, EDUCATION, HERO, LEADERSHIP, PROJECTS, SKILLS } from '../constants';
import SpotlightCard from './reactbits/SpotlightCard';
import DecryptedText from './reactbits/DecryptedText';
import CountUp from './reactbits/CountUp';
import ShinyText from './reactbits/ShinyText';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Sparkles },
  { id: 'projects', label: 'Projects (6)', icon: FolderGit2 },
  { id: 'skills', label: 'Tech Stack', icon: Code2 },
  { id: 'academics', label: 'Education & Clubs', icon: GraduationCap },
];

const SummaryModal = ({
  open,
  initialTab = 'overview',
  theme,
  onClose,
  onOpenPortfolioSection,
  onOpenCv,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const accent = theme?.accent || '#e54322';
  const accentBright = theme?.accentBright || '#ff6e48';

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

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
      aria-label="Nitish Singh Resume Summary"
      onClick={onClose}
    >
      <div className="ws-summary-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ws-modal-head">
          <div className="ws-modal-title-group">
            <span className="ws-modal-icon">
              <Sparkles size={16} />
            </span>
            <div>
              <h3>
                <DecryptedText text="Resume Summary · Nitish Singh" animateOn="mount" speed={28} />
              </h3>
              <p className="ws-modal-sub">{HERO.headline}</p>
            </div>
          </div>

          <div className="ws-modal-head-actions">
            {onOpenCv && (
              <button
                type="button"
                className="ws-chip-btn"
                onClick={() => {
                  onClose();
                  onOpenCv();
                }}
              >
                <FileText size={13} />
                <span>Print CV</span>
              </button>
            )}
            {onOpenPortfolioSection && (
              <button
                type="button"
                className="ws-chip-btn is-accent"
                onClick={() => {
                  onClose();
                  onOpenPortfolioSection(
                    activeTab === 'projects'
                      ? '#projects'
                      : activeTab === 'skills'
                        ? '#skills'
                        : activeTab === 'academics'
                          ? '#education'
                          : '#home',
                  );
                }}
              >
                <Monitor size={13} />
                <span>Open Full Site</span>
              </button>
            )}
            <button type="button" className="ws-close-btn" onClick={onClose} aria-label="Close summary">
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Summary Tab Switcher */}
        <div className="ws-summary-tabs" role="tablist" aria-label="Summary sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ws-summary-tab${active ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="ws-summary-body">
          {activeTab === 'overview' && (
            <div className="ws-summary-overview">
              <SpotlightCard
                theme="dark"
                spotlightColor={accentBright}
                intensity={0.22}
                borderGlow={0.45}
                className="ws-summary-hero-card"
              >
                <div className="ws-summary-hero-top">
                  <img
                    src="/nitish-professional.png"
                    alt="Nitish Singh"
                    className="ws-summary-avatar"
                  />
                  <div>
                    <ShinyText
                      text="AVAILABLE FOR SOFTWARE & APPLIED AI INTERNSHIPS"
                      color={accentBright}
                      shineColor="#ffffff"
                      speed={2.8}
                      className="ws-summary-badge"
                    />
                    <h4>{HERO.name}</h4>
                    <p>{HERO.tagline}</p>
                    <div className="ws-summary-meta">
                      <span>
                        <MapPin size={12} /> {HERO.location}
                      </span>
                      <span>{HERO.affiliation}</span>
                    </div>
                  </div>
                </div>
              </SpotlightCard>

              <div className="ws-summary-stats">
                <SpotlightCard theme="dark" spotlightColor={accent} intensity={0.18} className="ws-stat-card">
                  <span className="ws-stat-val">
                    <CountUp to={PROJECTS.length} duration={0.8} trigger="load" />
                  </span>
                  <span className="ws-stat-label">Featured Builds</span>
                </SpotlightCard>

                <SpotlightCard theme="dark" spotlightColor={accent} intensity={0.18} className="ws-stat-card">
                  <span className="ws-stat-val">
                    <CountUp to={9.3} decimals={1} duration={0.9} trigger="load" />
                  </span>
                  <span className="ws-stat-label">Sem 2 GPA / 10</span>
                </SpotlightCard>

                <SpotlightCard theme="dark" spotlightColor={accent} intensity={0.18} className="ws-stat-card">
                  <span className="ws-stat-val">
                    <CountUp to={36} duration={1.0} trigger="load" />
                  </span>
                  <span className="ws-stat-label">Code Simulators</span>
                </SpotlightCard>

                <SpotlightCard theme="dark" spotlightColor={accent} intensity={0.18} className="ws-stat-card">
                  <span className="ws-stat-val">
                    <CountUp to={SKILLS.length} duration={0.7} trigger="load" />
                  </span>
                  <span className="ws-stat-label">Engineering Domains</span>
                </SpotlightCard>
              </div>

              <div className="ws-summary-quick-links">
                <a href={`mailto:${CONTACT.email}`} className="ws-chip-btn">
                  <Mail size={13} />
                  <span>{CONTACT.email}</span>
                </a>
                <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" className="ws-chip-btn">
                  <Github size={13} />
                  <span>GitHub</span>
                  <ExternalLink size={11} />
                </a>
                <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" className="ws-chip-btn">
                  <Linkedin size={13} />
                  <span>LinkedIn</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="ws-summary-grid">
              {PROJECTS.map((project) => (
                <SpotlightCard
                  key={project.id}
                  theme="dark"
                  spotlightColor={accent}
                  intensity={0.18}
                  borderGlow={0.38}
                  className="ws-summary-proj-card"
                >
                  <div className="ws-summary-proj-head">
                    <span className="ws-summary-num">{project.number}</span>
                    <span className="ws-summary-cat">{project.category}</span>
                  </div>
                  <h5>
                    {project.liveDemo || project.github ? (
                      <a
                        href={project.liveDemo || project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ws-summary-title-link"
                      >
                        {project.title}
                      </a>
                    ) : (
                      project.title
                    )}
                  </h5>
                  <p>{project.description}</p>
                  <div className="ws-summary-tags">
                    {project.tags.slice(0, 5).map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="ws-summary-links">
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer">
                        <Github size={12} /> GitHub
                      </a>
                    )}
                    {project.liveDemo && (
                      <a href={project.liveDemo} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={12} /> {project.liveLabel || 'Live Demo'}
                      </a>
                    )}
                  </div>
                </SpotlightCard>
              ))}
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="ws-summary-grid">
              {SKILLS.map((group) => (
                <SpotlightCard
                  key={group.id}
                  theme="dark"
                  spotlightColor={accentBright}
                  intensity={0.16}
                  borderGlow={0.35}
                  className="ws-summary-skill-card"
                >
                  <h5>{group.category}</h5>
                  <div className="ws-summary-tags">
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </SpotlightCard>
              ))}
            </div>
          )}

          {activeTab === 'academics' && (
            <div className="ws-summary-academics">
              <SpotlightCard
                theme="dark"
                spotlightColor={accent}
                intensity={0.18}
                borderGlow={0.4}
                className="ws-summary-edu-card"
              >
                <div className="ws-summary-proj-head">
                  <span className="ws-summary-num">
                    <GraduationCap size={14} />
                  </span>
                  <span className="ws-summary-cat">{EDUCATION.period}</span>
                </div>
                <h5>
                  {EDUCATION.institution} · {EDUCATION.degree}
                </h5>
                <p>{EDUCATION.location}</p>
                <div className="ws-summary-gpas">
                  {EDUCATION.semesters.map((s) => (
                    <div key={s.label}>
                      <span>{s.label}</span>
                      <strong>{s.score}</strong>
                    </div>
                  ))}
                </div>
              </SpotlightCard>

              <div className="ws-summary-grid">
                {LEADERSHIP.map((item) => (
                  <SpotlightCard
                    key={item.id}
                    theme="dark"
                    spotlightColor="#ff6e48"
                    intensity={0.16}
                    borderGlow={0.35}
                    className="ws-summary-skill-card"
                  >
                    <div className="ws-summary-proj-head">
                      <span className="ws-summary-num">
                        <Award size={13} />
                      </span>
                      <span className="ws-summary-cat">{item.organization}</span>
                    </div>
                    <h5>{item.role}</h5>
                    <ul className="ws-summary-ul">
                      {item.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;
