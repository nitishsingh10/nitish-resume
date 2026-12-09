import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const EASINGS = {
  linear: (t) => t,
  'ease-out': (t) => 1 - Math.pow(1 - t, 3),
  spring: (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2),
};

const MAX_BURSTS = 24;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Subtle tactile click-spark burst effect adapted from React Bits (DavidHDev/react-bits).
 */
const ClickSpark = forwardRef(
  (
    {
      sparkColor = ['#ff5f3d', '#ffb067', '#e54322'],
      sparkSize = 10,
      sparkRadius = 24,
      sparkCount = 8,
      sparkWidth = 2,
      duration = 420,
      disabled = false,
      className = '',
      style,
      children,
    },
    ref
  ) => {
    const rootRef = useRef(null);
    const layerRef = useRef(null);
    const engineRef = useRef(null);
    const settings = {
      colors: Array.isArray(sparkColor) ? sparkColor : [sparkColor],
      size: Math.max(0, sparkSize),
      radius: Math.max(0, sparkRadius),
      count: clamp(Math.round(sparkCount), 1, 24),
      width: Math.max(0.5, sparkWidth),
      duration: Math.max(60, duration),
      ease: EASINGS['ease-out'],
      disabled,
    };
    const settingsRef = useRef(settings);
    settingsRef.current = settings;

    useEffect(() => {
      const root = rootRef.current;
      const layer = layerRef.current;
      if (!root || !layer) return undefined;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const bursts = [];
      let raf = 0;

      const remove = (burst) => {
        burst.canvas.remove();
        const index = bursts.indexOf(burst);
        if (index >= 0) bursts.splice(index, 1);
      };

      const frame = (now) => {
        raf = 0;
        for (const burst of [...bursts]) {
          const elapsed = now - burst.start;
          const ctx = burst.ctx;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, burst.canvas.width, burst.canvas.height);
          ctx.setTransform(burst.ratio, 0, 0, burst.ratio, -burst.left * burst.ratio, -burst.top * burst.ratio);
          let alive = false;

          for (const spark of burst.sparks) {
            const p = elapsed / burst.settings.duration;
            if (p >= 1) continue;
            alive = true;
            const e = burst.settings.ease(clamp(p, 0, 1));
            const distance = burst.settings.radius * spark.reach * e;
            const length = burst.settings.size * Math.pow(1 - p, 1.5);
            const fade = 1 - smoothstep(0.5, 1, p);
            const x1 = burst.x + Math.cos(spark.angle) * distance;
            const y1 = burst.y + Math.sin(spark.angle) * distance;
            const x2 = burst.x + Math.cos(spark.angle) * (distance + Math.max(0.01, length));
            const y2 = burst.y + Math.sin(spark.angle) * (distance + Math.max(0.01, length));
            ctx.strokeStyle = spark.color;
            ctx.globalAlpha = fade;
            ctx.lineWidth = burst.settings.width;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }

          ctx.globalAlpha = 1;
          if (!alive) remove(burst);
        }
        if (bursts.length) raf = requestAnimationFrame(frame);
      };

      const spawn = (clientX, clientY) => {
        const s = settingsRef.current;
        if (s.disabled || reduced) return;
        const rect = root.getBoundingClientRect();
        const step = (Math.PI * 2) / s.count;
        const offset = Math.floor(Math.random() * s.colors.length);
        const sparks = Array.from({ length: s.count }, (_, i) => ({
          angle: step * i + (Math.random() - 0.5) * 0.2,
          reach: 0.85 + Math.random() * 0.3,
          color: s.colors[(i + offset) % s.colors.length],
        }));

        const reach = s.radius + s.size + 8;
        const box = {
          left: Math.max(clientX - reach, 0),
          top: Math.max(clientY - reach, 0),
          right: Math.min(clientX + reach, window.innerWidth),
          bottom: Math.min(clientY + reach, window.innerHeight),
        };
        if (box.right - box.left < 1 || box.bottom - box.top < 1) return;

        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil((box.right - box.left) * ratio);
        canvas.height = Math.ceil((box.bottom - box.top) * ratio);
        Object.assign(canvas.style, {
          position: 'absolute',
          left: `${box.left - rect.left}px`,
          top: `${box.top - rect.top}px`,
          width: `${box.right - box.left}px`,
          height: `${box.bottom - box.top}px`,
          display: 'block',
          pointerEvents: 'none',
        });
        canvas.setAttribute('aria-hidden', 'true');
        layer.appendChild(canvas);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          canvas.remove();
          return;
        }
        bursts.push({
          x: clientX,
          y: clientY,
          start: performance.now(),
          sparks,
          settings: { ...s },
          canvas,
          ctx,
          ratio,
          left: box.left,
          top: box.top,
        });
        while (bursts.length > MAX_BURSTS) remove(bursts[0]);
        if (!raf) raf = requestAnimationFrame(frame);
      };

      const onPointerDown = (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        spawn(event.clientX, event.clientY);
      };

      root.addEventListener('pointerdown', onPointerDown);
      engineRef.current = {
        spark: (x, y) => {
          const rect = root.getBoundingClientRect();
          spawn(rect.left + (x ?? rect.width / 2), rect.top + (y ?? rect.height / 2));
        },
      };

      return () => {
        cancelAnimationFrame(raf);
        root.removeEventListener('pointerdown', onPointerDown);
        for (const burst of [...bursts]) remove(burst);
        engineRef.current = null;
      };
    }, []);

    useImperativeHandle(ref, () => ({ spark: (x, y) => engineRef.current?.spark(x, y) }), []);

    return (
      <div
        ref={rootRef}
        className={className}
        style={{ position: 'relative', width: '100%', minHeight: '100%', isolation: 'isolate', ...style }}
      >
        {children}
        <span
          ref={layerRef}
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, zIndex: 10, overflow: 'hidden', pointerEvents: 'none' }}
        />
      </div>
    );
  }
);

ClickSpark.displayName = 'ClickSpark';

export default ClickSpark;
