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

const LEADERSHIP_TAGS = {
  'tech-club': 'Campus Tech',
  'robotics-club': 'Hardware & PID',
  hackathons: 'Yugaantar 2026',
};

const Leadership = ({ theme }) => {
  const reduceMotion = useReducedMotion();
  const cardTheme = theme?.isDark ? 'dark' : 'light';
  const spotlight = theme?.accent || '#e54322';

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

        <div className="leadership-ledger">
          {LEADERSHIP.map((item, index) => {
            const Icon = LEADERSHIP_ICONS[item.id] || Terminal;
            const num = `0${index + 1}`;

            return (
              <motion.div
                key={item.id}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.45, delay: reduceMotion ? 0 : index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                viewport={{ once: true, amount: 0.25 }}
              >
                <SpotlightCard
                  as="article"
                  theme={cardTheme}
                  spotlightColor={spotlight}
                  intensity={0.14}
                  borderGlow={0.44}
                  proximity={64}
                  className="leadership-strip"
                >
                  <div className="leadership-strip-grid">
                    <div className="leadership-strip-meta">
                      <span className="leadership-strip-num">{num}</span>
                      <span className="leadership-strip-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                    </div>

                    <div className="leadership-strip-title">
                      <p className="leadership-org">{item.organization}</p>
                      <h3>{item.role}</h3>
                      <span className="leadership-focus-pill">{LEADERSHIP_TAGS[item.id]}</span>
                    </div>

                    <ul className="leadership-points leadership-strip-points">
                      {item.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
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

export default Leadership;
