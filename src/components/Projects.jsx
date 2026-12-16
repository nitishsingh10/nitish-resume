import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ExternalLink, Github, Wrench } from 'lucide-react';
import { CONTACT, PROJECT_FILTERS, PROJECTS } from '../constants';
import SpotlightCard from './reactbits/SpotlightCard';
import TiltedCard from './reactbits/TiltedCard';
import Magnet from './reactbits/Magnet';
import DecryptedText from './reactbits/DecryptedText';

const Projects = ({ theme }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const reduceMotion = useReducedMotion();
  const cardTheme = theme?.isDark ? 'dark' : 'light';
  const spotlight = theme?.accent || '#e54322';

  const visibleProjects =
    activeFilter === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.filters.includes(activeFilter));

  return (
    <section className="section-block" id="projects">
      <div className="layout-shell">
        <div className="section-header-grid">
          <p className="section-eyebrow">
            <span className="section-eyebrow-dot" aria-hidden="true" />
            <DecryptedText text="01 · Work Showcase" animateOn="view" speed={35} />
          </p>

          <div className="section-heading-col">
            <h2>
              Selected Engineering <em>Work.</em>
            </h2>
            <p className="section-subtitle">
              Full-stack web platforms, developer tooling, applied AI &amp; deep reinforcement learning experiments, and ongoing embedded robotics systems.
            </p>
          </div>

          <div>
            <Magnet padding={36} magnetStrength={5} maxOffset={5}>
              <a
                className="pill-cta pill-cta-coral"
                href={CONTACT.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="pill-cta-icon" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
                <span>GitHub Profile</span>
              </a>
            </Magnet>
          </div>
        </div>

        <div className="project-filter-bar" role="tablist" aria-label="Filter projects by engineering focus">
          {PROJECT_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`project-filter-btn${isActive ? ' is-active' : ''}`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="projectFilterActive"
                    className="project-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  />
                )}
                <span className="project-filter-label">{filter.label}</span>
              </button>
            );
          })}
        </div>

        <motion.div className="projects-grid" layout>
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => {
              const primaryUrl = project.liveDemo || project.github;
              const previewCard = (
                <TiltedCard
                  className="project-tilted-wrap"
                  imageSrc={project.image}
                  altText={project.imageAlt}
                  rotateAmplitude={8}
                  scaleOnHover={1.03}
                  glare={0.42}
                  glareColor="#ffb899"
                  shadow={0.4}
                  radius={14}
                  overlayContent={
                    <div className="project-visual-meta">
                      <span className="project-num-badge">{project.number}</span>
                      {project.status && (
                        <span className="project-status-badge is-ongoing">
                          <span className="project-status-pulse" aria-hidden="true" />
                          {project.status}
                        </span>
                      )}
                      {project.event && (
                        <span className="project-status-badge is-event">{project.event}</span>
                      )}
                    </div>
                  }
                />
              );

              return (
              <motion.div
                key={project.id}
                layout
                initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : (index % 2) * 0.05 }}
              >
                <SpotlightCard
                  as="article"
                  theme={cardTheme}
                  spotlightColor={spotlight}
                  intensity={0.14}
                  borderGlow={0.42}
                  proximity={64}
                  className="project-card"
                >
                  {primaryUrl ? (
                    <a
                      href={primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-media-link"
                      aria-label={`Open ${project.title}`}
                    >
                      {previewCard}
                    </a>
                  ) : (
                    previewCard
                  )}

                  <div className="project-body">
                    <p className="project-category">{project.category}</p>
                    <h3 className="project-title">
                      {primaryUrl ? (
                        <a
                          href={primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-title-link"
                        >
                          {project.title}
                        </a>
                      ) : (
                        project.title
                      )}
                    </h3>
                    <p className="project-desc">{project.description}</p>

                    <ul className="project-highlights">
                      {project.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className="project-tags" aria-label={`${project.title} technologies`}>
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>

                    <div className="project-footer">
                      {project.github && (
                        <Magnet padding={24} magnetStrength={5} maxOffset={4}>
                          <a
                            className="pill-cta pill-cta-dark"
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span className="pill-cta-icon" aria-hidden="true">
                              <Github size={13} />
                            </span>
                            <span>GitHub</span>
                          </a>
                        </Magnet>
                      )}

                      {project.liveDemo && (
                        <Magnet padding={24} magnetStrength={5} maxOffset={4}>
                          <a
                            className="pill-cta pill-cta-outline"
                            href={project.liveDemo}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span className="pill-cta-icon" aria-hidden="true">
                              <ExternalLink size={13} />
                            </span>
                            <span>{project.liveLabel || 'Live Demo'}</span>
                          </a>
                        </Magnet>
                      )}

                      {!project.github && !project.liveDemo && project.status && (
                        <span className="ongoing-pill">
                          <Wrench size={13} aria-hidden="true" />
                          <span>{project.status} · Robotics Club</span>
                        </span>
                      )}
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};

export default Projects;
