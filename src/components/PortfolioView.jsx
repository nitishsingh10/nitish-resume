import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Navbar from './Navbar';
import Hero from './Hero';
import Projects from './Projects';
import Skills from './Skills';
import Education from './Education';
import Leadership from './Leadership';
import ContactForm from './ContactForm';
import Footer from './Footer';
import ClickSpark from './reactbits/ClickSpark';

const DISCIPLINES = [
  'FULL-STACK DEVELOPMENT',
  'APPLIED AI & MACHINE LEARNING',
  'DEVELOPER TOOLS',
  'ROBOTICS & EMBEDDED SYSTEMS',
  'DATABASE ENGINEERING',
];

const PortfolioView = ({ theme }) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });

  return (
    <ClickSpark sparkColor={[theme.accentBright, theme.auroraStops?.[1] || '#ffb067', theme.accent]} sparkSize={10} sparkRadius={22} sparkCount={7}>
      <div className="portfolio-app" data-surface={theme.isDark ? 'dark' : 'light'}>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
        <Navbar />

        <main id="main-content">
          <Hero theme={theme} />

          <div className="editorial-canvas">
            <div className="discipline-ribbon" aria-hidden="true">
              <div className="discipline-ribbon-track">
                {[0, 1].map((copy) => (
                  <div className="discipline-ribbon-group" key={copy}>
                    {DISCIPLINES.map((item) => (
                      <React.Fragment key={`${copy}-${item}`}>
                        <span>{item}</span>
                        <i />
                      </React.Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <Projects theme={theme} />
            <Skills theme={theme} />
            <Education theme={theme} />
            <Leadership theme={theme} />
            <ContactForm theme={theme} />
          </div>
        </main>

        <Footer />
      </div>
    </ClickSpark>
  );
};

export default PortfolioView;
