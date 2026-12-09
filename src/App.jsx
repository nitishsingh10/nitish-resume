import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Education from './components/Education';
import Leadership from './components/Leadership';
import ContactForm from './components/ContactForm';
import Footer from './components/Footer';
import ClickSpark from './components/reactbits/ClickSpark';

const DISCIPLINES = [
  'FULL-STACK DEVELOPMENT',
  'APPLIED AI & MACHINE LEARNING',
  'DEVELOPER TOOLS',
  'ROBOTICS & EMBEDDED SYSTEMS',
  'DATABASE ENGINEERING',
];

function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 110, damping: 28, restDelta: 0.001 });

  return (
    <ClickSpark sparkColor={['#ff5f3d', '#ffb067', '#e54322']} sparkSize={10} sparkRadius={22} sparkCount={7}>
      <div className="portfolio-app">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
        <Navbar />

        <main id="main-content">
          <Hero />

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

            <Projects />
            <Skills />
            <Education />
            <Leadership />
            <ContactForm />
          </div>
        </main>

        <Footer />
      </div>
    </ClickSpark>
  );
}

export default App;
