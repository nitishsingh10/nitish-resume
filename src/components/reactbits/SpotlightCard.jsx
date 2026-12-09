import { useEffect, useRef } from 'react';
import './SpotlightCard.css';

const THEMES = {
  dark: {
    surface: '#141416',
    border: 'rgba(255, 255, 255, 0.1)',
    shadow: '0 24px 48px -24px rgba(0, 0, 0, 0.55)',
    light: '#ff6f4c',
    fill: 0.7,
    edge: 0.9,
  },
  light: {
    surface: '#ffffff',
    border: 'rgba(17, 17, 19, 0.08)',
    shadow: '0 1px 2px rgba(17, 17, 19, 0.04), 0 18px 40px -24px rgba(17, 17, 19, 0.12)',
    light: '#e54322',
    fill: 0.22,
    edge: 0.55,
  },
};

const SHAPES = ['circle', 'beam'];

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const falloff = (color, softness) => {
  const soft = clamp(softness, 0, 1);
  const core = (1 - soft) ** 1.5 * 0.85;
  const stop = (alpha, at) =>
    `color-mix(in srgb, ${color} ${(alpha * 100).toFixed(2)}%, transparent) ${(at * 100).toFixed(2)}%`;
  const list = [stop(1, 0)];
  for (let i = 0; i <= 14; i += 1) {
    const t = core + ((1 - core) * i) / 14;
    const g = (t - core) / (1 - core);
    const smooth = 1 - g * g * (3 - 2 * g);
    const glow = Math.exp(-4.6 * g * g) * (1 - g ** 6);
    list.push(stop(smooth + (glow - smooth) * soft, t));
  }
  return list.join(', ');
};

/**
 * Interactive cursor-spotlight card adapted from React Bits (DavidHDev/react-bits).
 * Optimized to cache layout bounds and gate RAF/pointer processing strictly to visible cards in proximity.
 */
const SpotlightCard = ({
  as: Component = 'div',
  children,
  className = '',
  style,
  spotlightColor,
  intensity = 0.2,
  spotlightSize = 260,
  softness = 0.72,
  shape = 'circle',
  borderGlow = 0.55,
  proximity = 70,
  smoothing = 0.28,
  ambient = false,
  flare = false,
  grain = 0,
  theme = 'light',
  ...rest
}) => {
  const rootRef = useRef(null);
  const lightRef = useRef(null);
  const grainRef = useRef(null);
  const edgeRef = useRef(null);
  const wakeRef = useRef(null);
  const palette = THEMES[theme] ?? THEMES.light;
  const color = spotlightColor ?? palette.light;
  const form = SHAPES.includes(shape) ? shape : 'circle';
  const settings = {
    shape: form,
    fill: falloff(color, softness),
    edge: falloff(color, 1),
    size: Math.max(20, spotlightSize),
    intensity: clamp(intensity, 0, 1) * palette.fill,
    borderGlow: clamp(borderGlow, 0, 1) * palette.edge,
    proximity: Math.max(0, proximity),
    smoothing: clamp(smoothing, 0, 1),
    ambient,
    flare,
    grain: clamp(grain, 0, 1),
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    wakeRef.current?.();
  });

  useEffect(() => {
    const root = rootRef.current;
    const light = lightRef.current;
    const noise = grainRef.current;
    const edge = edgeRef.current;
    if (!root || !light || !noise || !edge) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = { x: 0, y: 0, presence: 0, flare: 0, time: Math.random() * 60, pressed: false, visible: false };
    const pointer = { x: 0, y: 0, active: false };
    const drawn = { light: '', edge: '', noise: '', lo: '', eo: '' };
    let rect = null;
    let rectDirty = true;
    let focus = null;
    let raf = 0;
    let last = 0;
    let alive = true;

    const getRect = () => {
      if (rectDirty || !rect) {
        rect = root.getBoundingClientRect();
        rectDirty = false;
      }
      return rect;
    };

    const gradient = (s, size, x, y, stops) => {
      if (s.shape === 'beam') {
        const reach = Math.max(size * 0.6, y + size * 0.55);
        return `radial-gradient(${(size * 0.55).toFixed(1)}px ${reach.toFixed(1)}px at ${x.toFixed(1)}px 0px, ${stops})`;
      }
      return `radial-gradient(circle ${size.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, ${stops})`;
    };

    const paint = (s) => {
      const lo = Math.min(1, state.presence * s.intensity * (1 + 0.7 * state.flare)).toFixed(3);
      const eo = Math.min(1, state.presence * s.borderGlow * (1 + 0.7 * state.flare)).toFixed(3);
      if (lo !== drawn.lo) {
        drawn.lo = lo;
        light.style.opacity = lo;
      }
      if (eo !== drawn.eo) {
        drawn.eo = eo;
        edge.style.opacity = eo;
      }
      if (state.presence <= 0.002) return;

      const size = s.size * (1 + 0.2 * state.flare);
      const x = Math.round(state.x);
      const y = Math.round(state.y);
      const fill = gradient(s, size, x, y, s.fill);
      const rim = gradient(s, size * 0.6, x, s.shape === 'beam' ? 0 : y, s.edge);
      if (fill !== drawn.light) {
        drawn.light = fill;
        light.style.background = fill;
      }
      if (rim !== drawn.edge) {
        drawn.edge = rim;
        edge.style.background = rim;
      }
      if (s.grain > 0) {
        const grainy = gradient(s, size, x, y, '#000 0%, transparent 100%');
        if (grainy !== drawn.noise) {
          drawn.noise = grainy;
          noise.style.webkitMaskImage = grainy;
          noise.style.maskImage = grainy;
        }
        noise.style.opacity = String(state.presence * s.grain);
      }
    };

    const tick = (now) => {
      raf = 0;
      if (!alive || !state.visible) return;
      const s = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const box = getRect();
      let tx = state.x;
      let ty = state.y;
      let target = 0;
      if (focus && root.contains(focus)) {
        const fbox = focus.getBoundingClientRect();
        tx = fbox.left + fbox.width / 2 - box.left;
        ty = fbox.top + fbox.height / 2 - box.top;
        target = 1;
      } else if (pointer.active) {
        tx = pointer.x - box.left;
        ty = pointer.y - box.top;
        const gap = Math.hypot(Math.max(0, -tx, tx - box.width), Math.max(0, -ty, ty - box.height));
        if (gap === 0) target = 1;
        else if (s.proximity > 0 && gap < s.proximity) target = (1 - gap / s.proximity) ** 2;
      }
      if (target < 0.6 && s.ambient && state.visible) {
        if (!reduce) state.time += dt;
        const drift = 0.6 - target;
        tx += (box.width * (0.5 + 0.34 * Math.sin(state.time * 0.43)) - tx) * (drift / 0.6);
        ty += (box.height * (0.5 + 0.3 * Math.sin(state.time * 0.61 + 1.3)) - ty) * (drift / 0.6);
        target = 0.6;
      }
      if (state.presence < 0.02 && target > 0 && !s.ambient) {
        state.x = tx;
        state.y = ty;
      }
      const follow = reduce || s.smoothing === 0 ? 1 : 1 - Math.exp(-dt / (0.015 + s.smoothing * 0.22));
      state.x += (tx - state.x) * follow;
      state.y += (ty - state.y) * follow;
      const fade = reduce ? 1 : 1 - Math.exp(-dt / (target > state.presence ? 0.1 : 0.32));
      state.presence += (target - state.presence) * fade;
      if (Math.abs(target - state.presence) < 0.002) state.presence = target;
      const press = state.pressed && s.flare && !reduce ? 1 : 0;
      state.flare += (press - state.flare) * (1 - Math.exp(-dt / (press ? 0.05 : 0.28)));
      if (Math.abs(press - state.flare) < 0.002) state.flare = press;
      paint(s);
      const moving = target > 0 && (Math.abs(tx - state.x) > 0.5 || Math.abs(ty - state.y) > 0.5);
      const settled = !moving && state.presence === target && state.flare === press;
      if (!settled || (s.ambient && state.visible && !reduce)) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !alive || !state.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const inRange = (x, y) => {
      const box = getRect();
      const prox = settingsRef.current.proximity;
      return x >= box.left - prox && x <= box.right + prox && y >= box.top - prox && y <= box.bottom + prox;
    };

    const onMove = (event) => {
      if (!state.visible) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      if (state.presence > 0 || inRange(pointer.x, pointer.y)) wake();
    };
    const onOut = (event) => {
      if (event.relatedTarget) return;
      pointer.active = false;
      if (state.presence > 0) wake();
    };
    const onDown = (event) => {
      if (!state.visible) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      state.pressed = true;
      if (state.presence > 0 || inRange(pointer.x, pointer.y)) wake();
    };
    const onUp = (event) => {
      if (event.pointerType !== 'mouse') pointer.active = false;
      if (!state.pressed && event.pointerType === 'mouse') return;
      state.pressed = false;
      if (state.presence > 0) wake();
    };
    const onFocusIn = (event) => {
      if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return;
      focus = event.target;
      wake();
    };
    const onFocusOut = (event) => {
      if (root.contains(event.relatedTarget)) return;
      focus = null;
      if (state.presence > 0) wake();
    };
    const onLayoutChange = () => {
      rectDirty = true;
      if (state.visible && state.presence > 0) wake();
    };

    const resizeObserver = new ResizeObserver(onLayoutChange);
    resizeObserver.observe(root);

    const observer = new IntersectionObserver((entries) => {
      state.visible = entries.some((entry) => entry.isIntersecting);
      rectDirty = true;
      if (state.visible && (settingsRef.current.ambient || state.presence > 0)) wake();
    });
    observer.observe(root);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('scroll', onLayoutChange, { capture: true, passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });
    document.addEventListener('pointerout', onOut);
    root.addEventListener('pointerdown', onDown, { passive: true });
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', onLayoutChange, { capture: true });
      window.removeEventListener('resize', onLayoutChange);
      document.removeEventListener('pointerout', onOut);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      wakeRef.current = null;
    };
  }, []);

  return (
    <Component
      ref={rootRef}
      className={`spotlight-card${className ? ` ${className}` : ''}`}
      style={{
        '--spotlight-card-surface': palette.surface,
        '--spotlight-card-border': palette.border,
        '--spotlight-card-shadow': palette.shadow,
        ...style,
      }}
      {...rest}
    >
      <span ref={lightRef} className="spotlight-card__light" aria-hidden="true" />
      <span ref={grainRef} className="spotlight-card__grain" style={{ backgroundImage: NOISE }} aria-hidden="true" />
      {children}
      <span className="spotlight-card__border" aria-hidden="true" />
      <span ref={edgeRef} className="spotlight-card__edge" aria-hidden="true" />
    </Component>
  );
};

export default SpotlightCard;
