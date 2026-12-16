import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BrainCircuit, Code2, Database, Layout, Server, Wrench } from 'lucide-react';
import { SKILLS } from '../constants';
import SpotlightCard from './reactbits/SpotlightCard';
import DecryptedText from './reactbits/DecryptedText';

const CATEGORY_ICONS = {
  languages: Code2,
  frontend: Layout,
  backend: Server,
  databases: Database,
  'ai-ml': BrainCircuit,
  tools: Wrench,
};

const CATEGORY_NOTES = {
  languages: 'SYSTEMS · SCRIPTING · QUERIES',
  frontend: 'INTERFACES · DESIGN SYSTEMS',
  backend: 'APIS · STREAMING · SERVICES',
  databases: 'RELATIONAL · DOCUMENT · CACHE',
  'ai-ml': 'MODELS · RL · LLM INTEGRATION',
  tools: 'CONTAINERS · CLOUD · WORKFLOWS',
};

const Skills = ({ theme }) => {
  const reduceMotion = useReducedMotion();
  const cardTheme = theme?.isDark ? 'dark' : 'light';
  const spotlight = theme?.accent || '#e54322';

  return (
    <section className="skills-section section-block" id="skills">
      <div className="layout-shell">
        <div className="section-header-grid">
          <p className="section-eyebrow">
            <span className="section-eyebrow-dot" aria-hidden="true" />
            <DecryptedText text="02 · Technical Skills" animateOn="view" speed={35} />
          </p>

          <div className="section-heading-col">
            <h2>
              Core Engineering <em>Toolkit.</em>
            </h2>
            <p className="section-subtitle">
              Languages, frameworks, data layers, and ML tools used across my full-stack applications, developer tooling, and hardware experiments.
            </p>
          </div>

          <div />
        </div>

        <div className="staggered-flow">
          <div className="staggered-spine" aria-hidden="true" />

          {SKILLS.map((group, index) => {
            const Icon = CATEGORY_ICONS[group.id] || Code2;
            const isRight = index % 2 === 1;
            const num = `0${index + 1}`;

            return (
              <div
                key={group.id}
                className={`staggered-row ${isRight ? 'is-right' : 'is-left'}`}
              >
                <div className="staggered-node" aria-hidden="true">
                  <span />
                </div>

                <div className="staggered-aside" aria-hidden="true">
                  <span className="staggered-aside-num">{num}</span>
                  <span className="staggered-aside-label">{CATEGORY_NOTES[group.id] || ''}</span>
                </div>

                <motion.div
                  className="staggered-card-slot"
                  initial={reduceMotion ? false : { opacity: 0, x: isRight ? 26 : -26, y: 12 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.48, ease: [0.22, 1, 0.36, 1] }}
                  viewport={{ once: true, amount: 0.25 }}
                >
                  <SpotlightCard
                    as="article"
                    theme={cardTheme}
                    spotlightColor={spotlight}
                    intensity={0.14}
                    borderGlow={0.42}
                    proximity={60}
                    className="skill-card"
                  >
                    <div className="skill-card-head">
                      <span className="skill-icon-box" aria-hidden="true">
                        <Icon size={19} strokeWidth={1.8} />
                      </span>
                      <span className="skill-index">{num}</span>
                    </div>

                    <h3>{group.category}</h3>

                    <div className="skill-pills">
                      {group.items.map((item) => (
                        <span key={item}>{item}</span>
                      ))}
                    </div>
                  </SpotlightCard>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
