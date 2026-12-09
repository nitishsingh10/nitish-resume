import React from 'react';
import { ArrowUp } from 'lucide-react';
import { CONTACT } from '../constants';

const Footer = () => (
  <footer className="site-footer">
    <div className="layout-shell footer-main">
      <a className="footer-brand-wrap" href="#home" aria-label="Back to top">
        <span className="footer-brand">
          N<span>.</span>
        </span>
        <span style={{ fontWeight: 600, fontSize: 14, letterSpacing: '-0.02em' }}>Nitish Singh</span>
      </a>

      <p className="footer-tagline">
        Full-Stack Development · Applied AI &amp; Machine Learning · Developer Tools
      </p>

      <a className="pill-cta pill-cta-outline" href="#home">
        <span className="pill-cta-icon" aria-hidden="true">
          <ArrowUp size={13} />
        </span>
        <span>Back to top</span>
      </a>
    </div>

    <div className="layout-shell footer-bottom">
      <span>© {new Date().getFullYear()} Nitish Singh</span>
      <span>{CONTACT.location.toUpperCase()} · {CONTACT.email}</span>
    </div>
  </footer>
);

export default Footer;
