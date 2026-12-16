import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Github, Linkedin, MapPin } from 'lucide-react';
import { CONTACT, HERO } from '../constants';
import Aurora from './reactbits/Aurora';
import SoftAurora from './reactbits/SoftAurora';
import BlurText from './reactbits/BlurText';
import ShinyText from './reactbits/ShinyText';
import Magnet from './reactbits/Magnet';

const Hero = ({ theme }) => {
  const reduceMotion = useReducedMotion();
  const stops = theme?.auroraStops || ['#ff2e17', '#ff7b39', '#d81b45', '#ff9d5c'];
  const c1 = theme?.accent || '#ff4520';
  const c2 = theme?.accentBright || '#ffad66';

  const enter = (delay) =>
    reduceMotion
      ? { initial: false, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.32, delay: delay * 0.35, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      className="hero-section"
      id="home"
      style={theme?.heroBg ? { background: theme.heroBg } : undefined}
    >
      <div className="hero-aurora-layer" aria-hidden="true">
        <Aurora
          colorStops={stops}
          amplitude={1.25}
          blend={0.62}
          height={0.56}
          glow={0.9}
          brightness={1.2}
          layers={3}
          speed={0.85}
          mouseInteraction={true}
        />
      </div>

      <div className="hero-soft-aurora-layer" aria-hidden="true">
        <SoftAurora
          color1={c1}
          color2={c2}
          speed={0.65}
          scale={1.35}
          bandHeight={0.46}
          bandSpread={1.15}
          tilt={-14}
          brightness={1.1}
          opacity={0.85}
          clickPulse={true}
        />
      </div>

      <div className="hero-ambient-vignette" aria-hidden="true" />
      <div className="hero-bottom-fade" aria-hidden="true" />

      <div className="hero-stage">
        <motion.div
          className="hero-center-portrait"
          initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.4, delay: 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-portrait-aura-ring" aria-hidden="true" />
          <img
            className="hero-portrait-img"
            src="/nitish-professional.png"
            alt="Nitish Singh, Full-Stack Developer and Applied AI builder"
            fetchPriority="high"
          />
        </motion.div>

        <div className="hero-editorial-grid">
          <div className="hero-left-col">
            <motion.div className="hero-role-badge" {...enter(0.05)}>
              <span className="hero-role-dot" aria-hidden="true" />
              <ShinyText
                text="SOFTWARE ENGINEERING · APPLIED AI · ROBOTICS"
                color="rgba(255, 240, 234, 0.94)"
                shineColor="#ffffff"
                speed={2.6}
                delay={1.6}
                className="hero-role-text"
              />
            </motion.div>

            <BlurText
              as="h1"
              text={`${HERO.name}.`}
              trigger="load"
              animateBy="words"
              direction="bottom"
              delay={35}
              stepDuration={0.22}
              blur={6}
              distance={16}
              className="hero-title"
            />

            <motion.p className="hero-headline-sub" {...enter(0.2)}>
              {HERO.headline}
            </motion.p>
          </div>

          <motion.div className="hero-right-col" {...enter(0.26)}>
            <p className="hero-tagline">{HERO.tagline}</p>

            <div className="hero-actions">
              <Magnet padding={38} magnetStrength={4.5} maxOffset={6}>
                <a className="pill-cta pill-cta-white" href="#projects">
                  <span className="pill-cta-icon" aria-hidden="true">
                    <ArrowRight size={14} />
                  </span>
                  <span>View Projects</span>
                </a>
              </Magnet>

              <Magnet padding={38} magnetStrength={4.5} maxOffset={6}>
                <a className="pill-cta pill-cta-coral" href="#contact">
                  <span className="pill-cta-icon" aria-hidden="true">
                    <ArrowRight size={14} />
                  </span>
                  <span>Contact Me</span>
                </a>
              </Magnet>

              <div className="hero-social-pills">
                <a
                  className="hero-social-link"
                  href={CONTACT.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={15} aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  className="hero-social-link"
                  href={CONTACT.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin size={15} aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

            <div className="hero-meta">
              <span className="hero-meta-item">
                <MapPin size={13} aria-hidden="true" />
                {HERO.location}
              </span>
              <span className="hero-meta-sep" aria-hidden="true" />
              <span>{HERO.affiliation}</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
