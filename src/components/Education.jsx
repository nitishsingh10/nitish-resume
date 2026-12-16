import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, GraduationCap, MapPin } from 'lucide-react';
import { EDUCATION } from '../constants';
import SpotlightCard from './reactbits/SpotlightCard';
import DecryptedText from './reactbits/DecryptedText';

const SEMESTER_FILL = {
  'Semester 1 GPA': '80%',
  'Semester 2 GPA': '93%',
};

const Education = ({ theme }) => {
  const reduceMotion = useReducedMotion();
  const cardTheme = theme?.isDark ? 'dark' : 'light';
  const spotlight = theme?.accent || '#e54322';

  return (
    <section className="section-block" id="education">
      <div className="layout-shell">
        <div className="section-header-grid">
          <p className="section-eyebrow">
            <span className="section-eyebrow-dot" aria-hidden="true" />
            <DecryptedText text="03 · Education" animateOn="view" speed={35} />
          </p>

          <div className="section-heading-col">
            <h2>
              Academic <em>Foundation.</em>
            </h2>
            <p className="section-subtitle">
              Undergraduate coursework in computer science paired with hands-on systems, AI, and hardware engineering.
            </p>
          </div>

          <div />
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.48 }}
          viewport={{ once: true, amount: 0.25 }}
        >
          <SpotlightCard
            as="article"
            theme={cardTheme}
            spotlightColor={spotlight}
            intensity={0.1}
            borderGlow={0.34}
            proximity={60}
            className="education-card"
          >
            <div className="education-grid">
              <div>
                <span className="education-eyebrow">
                  <GraduationCap size={15} aria-hidden="true" />
                  Undergraduate Degree
                </span>
                <h3 className="education-institution">{EDUCATION.institution}</h3>
                <p className="education-degree">{EDUCATION.degree}</p>
                <div className="education-meta">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Calendar size={13} aria-hidden="true" />
                    {EDUCATION.period}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} aria-hidden="true" />
                    {EDUCATION.location}
                  </span>
                </div>
              </div>

              <div className="semester-grid">
                {EDUCATION.semesters.map((sem) => (
                  <div className="semester-box" key={sem.label}>
                    <span className="semester-label">{sem.label}</span>
                    <span className="semester-score">{sem.score}</span>
                    <div className="semester-bar" aria-hidden="true">
                      <div
                        className="semester-bar-fill"
                        style={{ width: SEMESTER_FILL[sem.label] || '80%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
};

export default Education;
