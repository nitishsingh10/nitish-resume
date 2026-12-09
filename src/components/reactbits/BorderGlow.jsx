import { useRef, useEffect } from 'react';
import './BorderGlow.css';

function parseHSL(hslStr) {
  const match = hslStr.match(/([\d.]+)\s*([\d.]+)%?\s*([\d.]+)%?/);
  if (!match) return { h: 14, s: 86, l: 62 };
  return { h: parseFloat(match[1]), s: parseFloat(match[2]), l: parseFloat(match[3]) };
}

function buildGlowVars(glowColor, intensity) {
  const { h, s, l } = parseHSL(glowColor);
  const base = `${h}deg ${s}% ${l}%`;
  return {
    '--glow-color': `hsl(${base} / ${Math.min(100 * intensity, 100)}%)`,
    '--glow-color-30': `hsl(${base} / ${Math.min(35 * intensity, 100)}%)`,
  };
}

const GRADIENT_POSITIONS = ['80% 55%', '20% 25%', '75% 15%'];
const GRADIENT_KEYS = ['--gradient-one', '--gradient-two', '--gradient-three'];

function buildGradientVars(colors) {
  const vars = {};
  for (let i = 0; i < 3; i += 1) {
    const c = colors[Math.min(i, colors.length - 1)];
    vars[GRADIENT_KEYS[i]] = `radial-gradient(at ${GRADIENT_POSITIONS[i]}, ${c} 0px, transparent 55%)`;
  }
  vars['--gradient-base'] = `linear-gradient(${colors[0]} 0 100%)`;
  return vars;
}

function easeOutCubic(x) {
  return 1 - Math.pow(1 - x, 3);
}

function easeInCubic(x) {
  return x * x * x;
}

function animateValue({ start = 0, end = 100, duration = 1000, delay = 0, ease = easeOutCubic, onUpdate, onEnd }) {
  const t0 = performance.now() + delay;
  let frame = 0;
  function tick() {
    const elapsed = performance.now() - t0;
    const t = Math.min(elapsed / duration, 1);
    onUpdate(start + (end - start) * ease(t));
    if (t < 1) frame = requestAnimationFrame(tick);
    else if (onEnd) onEnd();
  }
  const timer = setTimeout(() => {
    frame = requestAnimationFrame(tick);
  }, delay);
  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
  };
}

/**
 * Interactive cursor-tracking edge glow card adapted from React Bits (DavidHDev/react-bits).
 * Optimized with cached bounds and rAF-throttled pointer updates.
 */
const BorderGlow = ({
  children,
  className = '',
  edgeSensitivity = 25,
  glowColor = '14 86 62',
  backgroundColor = '#111114',
  borderRadius = 26,
  glowRadius = 36,
  glowIntensity = 0.9,
  coneSpread = 28,
  animated = false,
  colors = ['#e54322', '#ff8c42', '#ff5a36'],
}) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;

    let rect = null;
    let rectDirty = true;
    let raf = 0;
    let pending = null;

    const getRect = () => {
      if (rectDirty || !rect) {
        rect = card.getBoundingClientRect();
        rectDirty = false;
      }
      return rect;
    };

    const flush = () => {
      raf = 0;
      if (!pending) return;
      const { clientX, clientY } = pending;
      pending = null;
      const box = getRect();
      const cx = box.width / 2;
      const cy = box.height / 2;
      const dx = clientX - box.left - cx;
      const dy = clientY - box.top - cy;
      const kx = dx !== 0 ? cx / Math.abs(dx) : Infinity;
      const ky = dy !== 0 ? cy / Math.abs(dy) : Infinity;
      const edge = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
      let angle = dx === 0 && dy === 0 ? 0 : Math.atan2(dy, dx) * (180 / Math.PI) + 90;
      if (angle < 0) angle += 360;

      card.style.setProperty('--edge-proximity', `${(edge * 100).toFixed(1)}`);
      card.style.setProperty('--cursor-angle', `${angle.toFixed(1)}deg`);
    };

    const onMove = (e) => {
      pending = { clientX: e.clientX, clientY: e.clientY };
      if (!raf) raf = requestAnimationFrame(flush);
    };

    const markDirty = () => {
      rectDirty = true;
    };

    const resizeObserver = new ResizeObserver(markDirty);
    resizeObserver.observe(card);
    card.addEventListener('pointerenter', markDirty, { passive: true });
    card.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', markDirty, { passive: true, capture: true });

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      card.removeEventListener('pointerenter', markDirty);
      card.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', markDirty, { capture: true });
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!animated || reduced || !cardRef.current) return undefined;
    const card = cardRef.current;
    const angleStart = 110;
    const angleEnd = 465;
    card.classList.add('sweep-active');
    card.style.setProperty('--cursor-angle', `${angleStart}deg`);

    const animations = [
      animateValue({ duration: 450, onUpdate: (v) => card.style.setProperty('--edge-proximity', v) }),
      animateValue({
        ease: easeInCubic,
        duration: 1400,
        end: 50,
        onUpdate: (v) => {
          card.style.setProperty('--cursor-angle', `${(angleEnd - angleStart) * (v / 100) + angleStart}deg`);
        },
      }),
      animateValue({
        ease: easeOutCubic,
        delay: 1400,
        duration: 2100,
        start: 50,
        end: 100,
        onUpdate: (v) => {
          card.style.setProperty('--cursor-angle', `${(angleEnd - angleStart) * (v / 100) + angleStart}deg`);
        },
      }),
      animateValue({
        ease: easeInCubic,
        delay: 2400,
        duration: 1300,
        start: 100,
        end: 0,
        onUpdate: (v) => card.style.setProperty('--edge-proximity', v),
        onEnd: () => card.classList.remove('sweep-active'),
      }),
    ];

    return () => {
      animations.forEach((cancel) => cancel());
      card.classList.remove('sweep-active');
    };
  }, [animated]);

  const glowVars = buildGlowVars(glowColor, glowIntensity);

  return (
    <div
      ref={cardRef}
      className={`border-glow-card ${className}`.trim()}
      style={{
        '--card-bg': backgroundColor,
        '--edge-sensitivity': edgeSensitivity,
        '--border-radius': `${borderRadius}px`,
        '--glow-padding': `${glowRadius}px`,
        '--cone-spread': coneSpread,
        ...glowVars,
        ...buildGradientVars(colors),
      }}
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};

export default BorderGlow;
