// Ported from VengeanceUI flip-text
// Source: https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/flip-text.json

import React, { useMemo, useRef, useState, useEffect } from 'react';
import styles from './FlipText.module.css';

/**
 * FlipText animates characters with a 3D flip and a calm pause between loops.
 * Respects prefers-reduced-motion and pauses via IntersectionObserver when off-screen.
 */
export function FlipText({
  className = '',
  children,
  duration = 2.2,
  pauseDuration = 2.8,
  delay = 0,
  loop = true,
  separator = ' ',
  together = false,
  active = true,
  reduced = false,
}) {
  const text = typeof children === 'string' ? children : String(children ?? '');
  const wrapperRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setInView(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = useMemo(() => text.split(separator), [text, separator]);
  const totalChars = text.length || 1;
  const totalCycle = duration + pauseDuration;

  const getCharIndex = (wordIndex, charIndex) => {
    let index = 0;
    for (let i = 0; i < wordIndex; i += 1) {
      index += words[i].length + separator.length;
    }
    return index + charIndex;
  };

  if (reduced || !active) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      ref={wrapperRef}
      aria-hidden="true"
      className={`${styles.wrapper} ${!inView ? styles.paused : ''} ${className}`.trim()}
    >
      {words.map((word, wordIndex) => {
        const chars = word.split('');
        return (
          <React.Fragment key={`${word}-${wordIndex}`}>
            <span className={styles.word}>
              {chars.map((char, charIndex) => {
                const currentGlobalIndex = getCharIndex(wordIndex, charIndex);
                let calculatedDelay = delay;
                if (!together) {
                  const normalizedIndex = currentGlobalIndex / totalChars;
                  const sineValue = Math.sin(normalizedIndex * (Math.PI / 2));
                  calculatedDelay = sineValue * (duration * 0.25) + delay;
                }

                return (
                  <span
                    key={charIndex}
                    className={styles.flipChar}
                    data-char={char}
                    style={{
                      '--flip-duration': `${totalCycle}s`,
                      '--flip-delay': `${calculatedDelay}s`,
                      '--flip-iteration': loop ? 'infinite' : '1',
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </span>
            {wordIndex < words.length - 1 ? separator : null}
          </React.Fragment>
        );
      })}
    </span>
  );
}

export default FlipText;
