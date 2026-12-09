import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Cpu, Terminal, Trophy } from 'lucide-react';
import { CONTACT, LEADERSHIP } from '../constants';
import SpotlightCard from './reactbits/SpotlightCard';
import Magnet from './reactbits/Magnet';
import DecryptedText from './reactbits/DecryptedText';

const LEADERSHIP_ICONS = {
  'tech-club': Terminal,
  'robotics-club': Cpu,
  hackathons: Trophy,
};

const Leadership = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="leadership-section section-block" id="leadership">
      <div className="layout-shell">
        <div className="section-header-grid">
          <p className="section-eyebrow">
            <span className="section-eyebrow-dot" aria-hidden="true" />
            <DecryptedText text="04 · Leadership & Communities" animateOn="view" speed={35} />
          </p>

          <div className="section-heading-col">
            <h2>
              Building With <em>Communities.</em>
            </h2>
            <p className="section-subtitle">
              Collaborating across campus engineering clubs, hardware builds, and time-boxed AI hackathons.
            </p>
          </div>

          <div>
            <Magnet padding={36} magnetStrength={5} maxOffset={5}>
              <a
                className="pill-cta pill-cta-outline"
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="pill-cta-icon" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
                <span>LinkedIn</span>
              </a>
            </Magnet>
          </div>
        </div>

        <div className="leadership-grid">
          {LEADERSHIP.map((item, index) => {
            const Icon = LEADERSHIP_ICONS[item.id] || Terminal;
            return (
              <motion.div
                key={item.id}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.44, delay: reduceMotion ? 0 : index * 0.07 }}
                viewport={{ once: true, amount: 0.2 }}
              >
                <SpotlightCard
                  as="article"
                  theme="light"
                  spotlightColor="#e54322"
                  intensity={0.12}
                  borderGlow={0.38}
                  proximity={56}
                  className="leadership-card"
                >
                  <div className="leadership-card-top">
                    <span className="skill-icon-box" aria-hidden="true">
                      <Icon size={19} strokeWidth={1.8} />
                    </span>
                    <span className="skill-index">0{index + 1}</span>
                  </div>

                  <p className="leadership-org">{item.organization}</p>
                  <h3>{item.role}</h3>

                  <ul className="leadership-points">
                    {item.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Leadership;
