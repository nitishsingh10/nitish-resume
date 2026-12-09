import { motion, MotionConfig } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

const AXES = {
  top: ['y', -1],
  bottom: ['y', 1],
  left: ['x', -1],
  right: ['x', 1],
};

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_IN = [0.55, 0, 0.9, 0.45];
const MOVE_KEYS = ['x', 'y', 'scale', 'rotateX', 'rotateY', 'skewX'];
const INSTANT = { duration: 0 };

const SR_ONLY = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
  userSelect: 'none',
};

const PIECE_STYLE = { display: 'inline-block', willChange: 'transform, filter, opacity' };
const WORD_STYLE = { display: 'inline-flex' };

const blurTo = (px) => `blur(${Math.max(0, px)}px)`;

const buildEffect = (direction, blur, distance) => {
  const [axis, sign] = AXES[direction] || AXES.bottom;
  const b = Math.max(0, blur);

  return {
    from: { filter: blurTo(b), opacity: 0, [axis]: sign * distance },
    steps: [
      { filter: blurTo(b * 0.35), opacity: 0.65, [axis]: -sign * distance * 0.08 },
      { filter: blurTo(0), opacity: 1, [axis]: 0 },
    ],
    exit: { filter: blurTo(b), opacity: 0, [axis]: -sign * distance * 0.5 },
    times: [0, 0.55, 1],
    fade: EASE_OUT,
    exitEase: EASE_IN,
  };
};

const buildKeyframes = (from, steps) => {
  const keys = new Set([...Object.keys(from), ...steps.flatMap((s) => Object.keys(s))]);
  const keyframes = {};
  keys.forEach((k) => {
    keyframes[k] = [from[k], ...steps.map((s) => s[k])];
  });
  return keyframes;
};

/**
 * Staggered blur-and-rise text reveal adapted from React Bits (DavidHDev/react-bits)
 * for Framer Motion 11 with semantic tag support (`as="h1"`, `as="h2"`, etc.).
 */
const BlurText = ({
  as: Component = 'p',
  text = '',
  delay = 55,
  className = '',
  animateBy = 'words',
  direction = 'bottom',
  threshold = 0.15,
  rootMargin = '0px',
  stepDuration = 0.42,
  blur = 8,
  distance = 22,
  trigger = 'view',
  color,
  style,
  onAnimationComplete,
}) => {
  const ref = useRef(null);
  const [phase, setPhase] = useState(() => (trigger === 'load' ? 'in' : 'from'));
  const completeRef = useRef(onAnimationComplete);
  completeRef.current = onAnimationComplete;

  const fx = useMemo(() => buildEffect(direction, blur, distance), [direction, blur, distance]);
  const animateKeyframes = useMemo(() => buildKeyframes(fx.from, fx.steps), [fx]);

  const totalDuration = stepDuration * fx.steps.length;
  const stagger = Math.max(0, delay) / 1000;

  const words = useMemo(() => text.split(' '), [text]);

  const pieces = useMemo(() => {
    const list = [];
    words.forEach((word, w) => {
      const isLast = w === words.length - 1;
      if (animateBy === 'words') {
        list.push({ word: w, content: isLast ? word : `${word}\u00A0`, key: `word-${w}` });
        return;
      }
      Array.from(word).forEach((char, c) => list.push({ word: w, content: char, key: `char-${w}-${c}` }));
      if (!isLast) list.push({ word: w, content: '\u00A0', key: `space-${w}` });
    });
    return list;
  }, [words, animateBy]);

  const groups = useMemo(() => {
    const list = words.map(() => []);
    pieces.forEach((piece, index) => list[piece.word].push(index));
    return list;
  }, [words, pieces]);

  useEffect(() => {
    if (phase !== 'from') return undefined;
    if (trigger === 'load') {
      setPhase('in');
      return undefined;
    }
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase('in');
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [phase, trigger, threshold, rootMargin]);

  useEffect(() => {
    if (phase !== 'in') return undefined;
    const totalMs = (totalDuration + Math.max(0, pieces.length - 1) * stagger) * 1000;
    const timer = window.setTimeout(() => completeRef.current?.(), totalMs);
    return () => window.clearTimeout(timer);
  }, [phase, totalDuration, pieces.length, stagger]);

  const target = phase === 'in' ? animateKeyframes : fx.from;

  return (
    <MotionConfig reducedMotion="user">
      <Component
        ref={ref}
        className={className}
        style={{ display: 'flex', flexWrap: 'wrap', color, ...style }}
      >
        <span style={SR_ONLY}>{text}</span>
        {groups.map((indices, w) => (
          <span key={`word-${w}`} style={WORD_STYLE} aria-hidden="true">
            {indices.map((index) => {
              const piece = pieces[index];
              const transition =
                phase === 'in'
                  ? {
                      duration: totalDuration,
                      times: fx.times,
                      delay: index * stagger,
                      ease: fx.fade,
                      ...Object.fromEntries(
                        MOVE_KEYS.filter((k) => k in fx.from).map((k) => [
                          k,
                          { duration: totalDuration, times: fx.times, delay: index * stagger, ease: fx.fade },
                        ])
                      ),
                    }
                  : INSTANT;

              return (
                <motion.span
                  key={piece.key}
                  style={PIECE_STYLE}
                  initial={fx.from}
                  animate={target}
                  transition={transition}
                >
                  {piece.content}
                </motion.span>
              );
            })}
          </span>
        ))}
      </Component>
    </MotionConfig>
  );
};

export default BlurText;
