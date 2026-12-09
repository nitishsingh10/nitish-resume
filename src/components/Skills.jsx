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

const Skills = () => {
  const reduceMotion = useReducedMotion();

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

        <div className="skills-grid">
          {SKILLS.map((group, index) => {
            const Icon = CATEGORY_ICONS[group.id] || Code2;
            return (
              <motion.div
                key={group.id}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.42, delay: reduceMotion ? 0 : index * 0.05 }}
                viewport={{ once: true, amount: 0.2 }}
              >
                <SpotlightCard
                  as="article"
                  theme="light"
                  spotlightColor="#e54322"
                  intensity={0.12}
                  borderGlow={0.38}
                  proximity={56}
                  className="skill-card"
                >
                  <div className="skill-card-head">
                    <span className="skill-icon-box" aria-hidden="true">
                      <Icon size={19} strokeWidth={1.8} />
                    </span>
                    <span className="skill-index">0{index + 1}</span>
                  </div>

                  <h3>{group.category}</h3>

                  <div className="skill-pills">
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
