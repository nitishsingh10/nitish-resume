import { useEffect, useRef } from 'react';
import './TiltedCard.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const parseColor = (value) => {
  const text = String(value || '').trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const full = hex[1].length === 3 ? hex[1].replace(/./g, (digit) => digit + digit) : hex[1];
    return [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16));
  }
  return null;
};

const toLength = (value) => (typeof value === 'number' ? `${value}px` : value);

const step = (state, key, target, omega, zeta, dt) => {
  const velocity = `v${key}`;
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let index = 0; index < steps; index += 1) {
    state[velocity] += (omega * omega * (target - state[key]) - 2 * zeta * omega * state[velocity]) * h;
    state[key] += state[velocity] * h;
  }
  const settled = Math.abs(target - state[key]) < 0.001 && Math.abs(state[velocity]) < 0.01;
  if (settled) {
    state[key] = target;
    state[velocity] = 0;
  }
  return !settled;
};

/**
 * Interactive 3D perspective card with spring physics and specular glare adapted from React Bits.
 */
const TiltedCard = ({
  imageSrc,
  altText = 'Project showcase artwork',
  scaleOnHover = 1.03,
  rotateAmplitude = 9,
  overlayContent = null,
  overlayDepth = 28,
  children,
  radius = 16,
  perspective = 900,
  smoothness = 0.58,
  glare = 0.45,
  glareColor = '#ffb499',
  shadow = 0.45,
  parallax = 1,
  className = '',
  style,
}) => {
  const figureRef = useRef(null);
  const bodyRef = useRef(null);
  const shadowRef = useRef(null);
  const wakeRef = useRef(null);

  const settings = {
    amplitude: clamp(rotateAmplitude, 0, 45),
    scale: Math.max(0.5, scaleOnHover),
    smoothness: clamp(smoothness, 0, 1),
    glare: clamp(glare, 0, 1),
    shadow: clamp(shadow, 0, 1),
    parallax: Math.max(0, parallax),
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    wakeRef.current?.();
  });

  useEffect(() => {
    const figure = figureRef.current;
    const body = bodyRef.current;
    if (!figure || !body) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = {
      rx: 0,
      vrx: 0,
      ry: 0,
      vry: 0,
      lift: 0,
      vlift: 0,
    };
    const pointer = { nx: 0, ny: 0, inside: false, mouse: false };
    let raf = 0;
    let last = 0;
    let visible = true;

    const frame = (now) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = clamp((now - last) / 1000 || 0, 0, 0.05);
      last = Math.max(last, now);
      let busy = false;

      const amplitude = s.amplitude * (reduced ? 0 : 1);
      const hovering = pointer.inside && pointer.mouse && !reduced;
      const inputX = hovering ? pointer.nx : 0;
      const inputY = hovering ? pointer.ny : 0;

      const omega = 20 * Math.pow(0.2, s.smoothness);
      const zeta = 1 - 0.3 * s.smoothness;
      const lifted = hovering ? 1 : 0;

      busy = step(state, 'rx', -inputY * amplitude, omega, zeta, dt) || busy;
      busy = step(state, 'ry', inputX * amplitude, omega, zeta, dt) || busy;
      busy = step(state, 'lift', lifted, omega, Math.max(zeta, 0.85), dt) || busy;

      const active = lifted > 0 || state.lift > 0.01;
      if (active !== figure.hasAttribute('data-active')) figure.toggleAttribute('data-active', active);
      const scale = 1 + (s.scale - 1) * state.lift;
      const rx = state.rx;
      const ry = state.ry;
      const radiansX = (rx * Math.PI) / 180;
      const radiansY = (ry * Math.PI) / 180;

      body.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      body.style.setProperty('--tc-px', (Math.sin(radiansY) * s.parallax).toFixed(4));
      body.style.setProperty('--tc-py', (-Math.sin(radiansX) * s.parallax).toFixed(4));

      const reach = Math.max(amplitude, 1);
      body.style.setProperty('--tc-gx', `${(50 + (ry / reach) * 44).toFixed(2)}%`);
      body.style.setProperty('--tc-gy', `${(50 - (rx / reach) * 44).toFixed(2)}%`);
      const energy = Math.min(1, Math.hypot(rx, ry) / reach);
      body.style.setProperty('--tc-glare', (s.glare * Math.max(state.lift, energy)).toFixed(3));

      const shade = shadowRef.current;
      if (shade) {
        const offsetX = -Math.sin(radiansY) * 18;
        const offsetY = 10 + 14 * state.lift + Math.sin(radiansX) * 14;
        shade.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0) scale(${(scale * 0.92).toFixed(4)})`;
        shade.style.opacity = (s.shadow * (0.35 + 0.5 * state.lift)).toFixed(3);
      }

      if (busy && visible) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const track = (event) => {
      const rect = figure.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      pointer.nx = clamp((x - width / 2) / (width / 2), -1, 1);
      pointer.ny = clamp((y - height / 2) / (height / 2), -1, 1);
    };

    const onEnter = (event) => {
      pointer.inside = true;
      pointer.mouse = event.pointerType === 'mouse' || event.pointerType === 'pen';
      track(event);
      wake();
    };

    const onMove = (event) => {
      pointer.mouse = event.pointerType === 'mouse' || event.pointerType === 'pen';
      if (!pointer.inside && pointer.mouse) pointer.inside = true;
      track(event);
      wake();
    };

    const onLeave = () => {
      pointer.inside = false;
      wake();
    };

    figure.addEventListener('pointerenter', onEnter);
    figure.addEventListener('pointermove', onMove);
    figure.addEventListener('pointerleave', onLeave);

    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    observer.observe(figure);

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      observer.disconnect();
      figure.removeEventListener('pointerenter', onEnter);
      figure.removeEventListener('pointermove', onMove);
      figure.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const corner = toLength(radius);
  const glareRgb = (parseColor(glareColor) || [255, 255, 255]).join(', ');
  const bleed = Math.ceil(Math.sin((clamp(rotateAmplitude, 0, 45) * Math.PI) / 180) * 18 * Math.max(0, parallax)) + 2;

  return (
    <figure
      ref={figureRef}
      className={`tilted-card ${className}`.trim()}
      style={{
        perspective: toLength(perspective),
        ...style,
      }}
    >
      <div ref={shadowRef} className="tilted-card__shadow" aria-hidden="true" style={{ borderRadius: corner }} />
      <div
        ref={bodyRef}
        className="tilted-card__body"
        style={{
          '--tc-radius': corner,
          '--tc-glare-rgb': glareRgb,
        }}
      >
        <div className="tilted-card__face">
          {imageSrc && (
            <img
              className="tilted-card__img"
              src={imageSrc}
              alt={altText}
              loading="lazy"
              draggable={false}
              style={{
                '--tc-depth': -16,
                top: `-${bleed}px`,
                left: `-${bleed}px`,
                width: `calc(100% + ${bleed * 2}px)`,
                height: `calc(100% + ${bleed * 2}px)`,
              }}
            />
          )}
          {children}
          <span className="tilted-card__glare" aria-hidden="true" />
          <span className="tilted-card__rim" aria-hidden="true" />
          <span className="tilted-card__edge" aria-hidden="true" />
        </div>
        {overlayContent && (
          <div className="tilted-card__overlay" style={{ '--tc-lift': `${overlayDepth}px` }}>
            {overlayContent}
          </div>
        )}
      </div>
    </figure>
  );
};

export default TiltedCard;
