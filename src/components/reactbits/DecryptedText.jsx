import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const styles = {
  wrapper: {
    display: 'inline-block',
    whiteSpace: 'pre-wrap',
  },
  srOnly: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0,0,0,0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
  word: {
    whiteSpace: 'nowrap',
  },
  cell: {
    position: 'relative',
    display: 'inline-block',
  },
  ghost: {
    visibility: 'hidden',
  },
  glyph: {
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: 'translateX(-50%)',
  },
};

const isSpace = (char) => /\s/.test(char);

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

/**
 * Scramble-to-reveal monospace/editorial text adapted from React Bits (DavidHDev/react-bits).
 */
export default function DecryptedText({
  text,
  speed = 42,
  maxIterations = 10,
  sequential = true,
  revealDirection = 'start',
  characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/',
  className = '',
  parentClassName = '',
  encryptedClassName = '',
  animateOn = 'view',
  ...props
}) {
  const chars = useMemo(() => Array.from(String(text ?? '')), [text]);
  const pool = useMemo(() => Array.from(characters), [characters]);

  const [shown, setShown] = useState(chars);
  const [revealed, setRevealed] = useState(() => chars.map(() => true));

  const containerRef = useRef(null);
  const timerRef = useRef(null);
  const playedRef = useRef(false);

  const runReveal = () => {
    clearInterval(timerRef.current);
    if (prefersReducedMotion()) {
      setShown(chars);
      setRevealed(chars.map(() => true));
      return;
    }

    const order = [];
    chars.forEach((c, idx) => {
      if (!isSpace(c)) order.push(idx);
    });
    if (revealDirection === 'end') order.reverse();

    const mask = chars.map((c) => isSpace(c));
    let iter = 0;

    timerRef.current = setInterval(() => {
      iter += 1;
      if (sequential) {
        const nextIndex = order.shift();
        if (nextIndex !== undefined) mask[nextIndex] = true;
      } else if (iter >= maxIterations) {
        chars.forEach((_, idx) => {
          mask[idx] = true;
        });
      }

      setRevealed([...mask]);
      setShown(
        chars.map((char, idx) =>
          mask[idx] ? char : pool[Math.floor(Math.random() * pool.length)]
        )
      );

      if (mask.every(Boolean)) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, Math.max(18, speed));
  };

  useEffect(() => {
    if (animateOn !== 'view') return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !playedRef.current) {
          playedRef.current = true;
          runReveal();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      clearInterval(timerRef.current);
    };
  }, [animateOn, chars]);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const hoverProps =
    animateOn === 'hover'
      ? {
          onMouseEnter: () => runReveal(),
        }
      : {};

  return (
    <motion.span
      className={parentClassName}
      ref={containerRef}
      style={styles.wrapper}
      {...hoverProps}
      {...props}
    >
      <span style={styles.srOnly}>{chars.join('')}</span>
      <span aria-hidden="true">
        {chars.map((char, index) => {
          const isRev = revealed[index] ?? true;
          if (isSpace(char)) return char;
          return (
            <span
              key={`${index}-${char}`}
              className={isRev ? className : encryptedClassName}
              style={isRev ? undefined : styles.cell}
            >
              {isRev ? (
                char
              ) : (
                <>
                  <span style={styles.ghost}>{char}</span>
                  <span style={styles.glyph}>{shown[index] ?? char}</span>
                </>
              )}
            </span>
          );
        })}
      </span>
    </motion.span>
  );
}
