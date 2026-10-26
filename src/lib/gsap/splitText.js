/**
 * SkillBridge Accessible Text Splitter
 *
 * Lightweight text splitter utility created as an open-source, WCAG 2.2 AA compliant
 * alternative to the commercial GSAP SplitText plugin.
 *
 * It wraps the original text in an accessible container (for screen readers)
 * and creates individual character/word elements marked `aria-hidden="true"`
 * for GSAP stagger animations.
 */

export function splitText(elementOrSelector, _options = {}) {
  const elements =
    typeof elementOrSelector === 'string'
      ? Array.from(document.querySelectorAll(elementOrSelector))
      : [elementOrSelector].filter(Boolean);

  const results = [];

  elements.forEach((element) => {
    if (!element) return;

    const originalText = element.textContent || '';
    const words = originalText.trim().split(/\s+/);

    // Save original HTML for clean revert
    const originalHTML = element.innerHTML;

    // Accessible container
    element.setAttribute('aria-label', originalText);
    element.innerHTML = '';

    const wordElements = [];
    const charElements = [];

    const wrapper = document.createElement('span');
    wrapper.setAttribute('aria-hidden', 'true');
    wrapper.className = 'inline-block';

    words.forEach((word, wordIndex) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'inline-block whitespace-nowrap word';

      const chars = word.split('');
      chars.forEach((char) => {
        const charSpan = document.createElement('span');
        charSpan.className = 'inline-block char';
        charSpan.textContent = char;
        wordSpan.appendChild(charSpan);
        charElements.push(charSpan);
      });

      wrapper.appendChild(wordSpan);
      wordElements.push(wordSpan);

      // Add space between words
      if (wordIndex < words.length - 1) {
        const space = document.createTextNode(' ');
        wrapper.appendChild(space);
      }
    });

    element.appendChild(wrapper);

    results.push({
      element,
      words: wordElements,
      chars: charElements,
      revert() {
        element.innerHTML = originalHTML;
        element.removeAttribute('aria-label');
      },
    });
  });

  return results.length === 1 ? results[0] : results;
}

export default splitText;
