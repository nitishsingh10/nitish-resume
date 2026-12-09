import React, { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Github, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import { CONTACT } from '../constants';
import Aurora from './reactbits/Aurora';
import Particles from './reactbits/Particles';
import BorderGlow from './reactbits/BorderGlow';
import SpotlightCard from './reactbits/SpotlightCard';
import StarBorder from './reactbits/StarBorder';
import BlurText from './reactbits/BlurText';
import ShinyText from './reactbits/ShinyText';
import DecryptedText from './reactbits/DecryptedText';
import Magnet from './reactbits/Magnet';

const ContactForm = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const reduceMotion = useReducedMotion();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('Sending your note…');

    try {
      const response = await fetch('https://formspree.io/f/mjgpnlod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error('Message could not be sent.');
      setStatus('Thanks for reaching out — I’ll be in touch soon.');
      setFormData({ name: '', email: '', message: '' });
    } catch {
      setStatus('Couldn’t send right now. Please email me directly at connect@nitishsingh.in.');
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const rowAnim = (delay) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, x: -14 },
          whileInView: { opacity: 1, x: 0 },
          transition: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
          viewport: { once: true, amount: 0.2 },
        };

  return (
    <section className="contact-section" id="contact" ref={sectionRef}>
      <div className="layout-shell">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.58, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true, amount: 0.15 }}
        >
          <BorderGlow
            backgroundColor="#111114"
            borderRadius={26}
            glowColor="14 90 62"
            glowRadius={38}
            glowIntensity={0.95}
            coneSpread={28}
            colors={['#e54322', '#ff8c42', '#ff5a36']}
            fillOpacity={0.42}
            animated={inView}
          >
            <div className="contact-card">
              <div className="contact-aurora-bg" aria-hidden="true">
                <Aurora
                  colorStops={['#e54322', '#ff7b39', '#a61c24']}
                  amplitude={1.05}
                  blend={0.65}
                  height={0.62}
                  glow={0.8}
                  brightness={0.95}
                  layers={2}
                  speed={0.62}
                  direction="bottom"
                />
              </div>

              <div className="contact-particles-bg" aria-hidden="true">
                <Particles
                  particleCount={110}
                  particleSpread={9}
                  speed={0.14}
                  particleColors={['#ff6e48', '#ffb067', '#ffffff']}
                  particleBaseSize={58}
                  connections={true}
                  connectionDistance={115}
                  hoverEffect="attract"
                  hoverRadius={160}
                  clickBurst={true}
                  drift="up"
                  driftSpeed={0.32}
                  opacity={0.78}
                />
              </div>

              <div className="contact-copy">
                <p className="section-eyebrow">
                  <span className="section-eyebrow-dot" aria-hidden="true" />
                  <DecryptedText text="05 · Contact" animateOn="view" speed={35} />
                </p>

                <h2 className="contact-heading">
                  <BlurText
                    as="span"
                    text="Let's build something"
                    trigger="view"
                    animateBy="words"
                    direction="bottom"
                    delay={75}
                    stepDuration={0.36}
                    blur={7}
                    distance={18}
                  />
                  <motion.em
                    initial={reduceMotion ? false : { opacity: 0, y: 12, filter: 'blur(6px)' }}
                    whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : 0.25 }}
                    viewport={{ once: true, amount: 0.2 }}
                  >
                    useful.
                  </motion.em>
                </h2>

                <motion.p className="contact-summary" {...rowAnim(0.16)}>
                  Open to software engineering &amp; applied AI internships, hackathon collaborations, and technical conversations.
                </motion.p>

                <div className="contact-details-list">
                  <motion.span className="contact-detail-row" {...rowAnim(0.22)}>
                    <MapPin size={17} aria-hidden="true" />
                    <span>{CONTACT.location}</span>
                  </motion.span>

                  <motion.a className="contact-detail-row" href={`mailto:${CONTACT.email}`} {...rowAnim(0.28)}>
                    <Mail size={17} aria-hidden="true" />
                    <span>{CONTACT.email}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </motion.a>

                  <motion.a className="contact-detail-row" href={CONTACT.phoneHref} {...rowAnim(0.34)}>
                    <Phone size={17} aria-hidden="true" />
                    <span>{CONTACT.phone}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </motion.a>
                </div>

                <motion.div className="contact-socials" {...rowAnim(0.4)}>
                  <Magnet padding={28} magnetStrength={4.5} maxOffset={5}>
                    <a
                      className="contact-social-pill"
                      href={CONTACT.github}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={16} aria-hidden="true" />
                      <span>GitHub</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </Magnet>
                  <Magnet padding={28} magnetStrength={4.5} maxOffset={5}>
                    <a
                      className="contact-social-pill"
                      href={CONTACT.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Linkedin size={16} aria-hidden="true" />
                      <span>LinkedIn</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  </Magnet>
                </motion.div>
              </div>

              <SpotlightCard
                as="form"
                theme="dark"
                spotlightColor="#ff6e48"
                intensity={0.22}
                borderGlow={0.55}
                proximity={72}
                className="contact-form"
                onSubmit={handleSubmit}
              >
                <div className="contact-form-heading">
                  <ShinyText
                    text="SEND A MESSAGE"
                    color="#ff8a65"
                    shineColor="#ffffff"
                    speed={2.4}
                    delay={1.8}
                  />
                  <span aria-hidden="true">↘</span>
                </div>

                <label>
                  <span>Your name</span>
                  <input
                    name="name"
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    required
                    value={formData.name}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  <span>Your email</span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="alex@company.com"
                    required
                    value={formData.email}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  <span>Message</span>
                  <textarea
                    name="message"
                    rows="3"
                    placeholder="Internship role, project collaboration, or technical inquiry…"
                    required
                    value={formData.message}
                    onChange={handleChange}
                  />
                </label>

                <div className="contact-submit-wrap">
                  <StarBorder
                    as="button"
                    type="submit"
                    className="pill-cta pill-cta-coral contact-submit"
                    color="#ffe0cc"
                    trailColor="#ff7b39"
                    backgroundColor="#e54322"
                    textColor="#ffffff"
                    borderColor="rgba(255, 200, 170, 0.35)"
                    duration={3.2}
                    stars={2}
                    sparkle={true}
                    hover="lap"
                    disabled={status.startsWith('Sending')}
                  >
                    <span className="pill-cta-icon" aria-hidden="true">
                      <Send size={13} />
                    </span>
                    <span>{status.startsWith('Sending') ? 'Sending…' : 'Send Message'}</span>
                  </StarBorder>
                </div>

                <p className="form-status" aria-live="polite">
                  {status}
                </p>
              </SpotlightCard>
            </div>
          </BorderGlow>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactForm;
