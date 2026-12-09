import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';
import Magnet from './reactbits/Magnet';

const navLinks = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Education', href: '#education' },
  { label: 'Leadership', href: '#leadership' },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 36);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <nav className="nav-inner" aria-label="Main navigation">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Nitish Singh, home">
          <span className="brand-monogram">
            N<span>.</span>
          </span>
          <span className="brand-name">Nitish Singh</span>
        </a>

        <div className="desktop-links">
          {navLinks.map((link) => (
            <a href={link.href} key={link.href}>
              {link.label}
            </a>
          ))}
        </div>

        <div className="nav-cta-desktop">
          <Magnet padding={36} magnetStrength={5} maxOffset={5}>
            <a
              className={`pill-cta ${scrolled ? 'pill-cta-dark' : 'pill-cta-white'}`}
              href="#contact"
            >
              <span className="pill-cta-icon" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              <span>Contact Me</span>
            </a>
          </Magnet>
        </div>

        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            className="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {navLinks.map((link) => (
              <a href={link.href} key={link.href} onClick={closeMenu}>
                <span>{link.label}</span>
                <ArrowUpRight size={16} />
              </a>
            ))}
            <a href="#contact" onClick={closeMenu} style={{ color: 'var(--accent)', fontWeight: 600 }}>
              <span>Contact Me</span>
              <ArrowRight size={16} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
