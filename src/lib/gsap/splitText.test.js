import { describe, it, expect, beforeEach } from 'vitest';
import { splitText } from './splitText.js';

describe('splitText utility', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('splits text into accessible chars and words with aria-hidden', () => {
    const heading = document.createElement('h1');
    heading.textContent = 'Bridge Skills';
    document.body.appendChild(heading);

    const split = splitText(heading);

    expect(split.words.length).toBe(2);
    expect(split.chars.length).toBe(12); // 'Bridge' (6) + 'Skills' (6)
    expect(heading.getAttribute('aria-label')).toBe('Bridge Skills');

    const wrapper = heading.querySelector('[aria-hidden="true"]');
    expect(wrapper).not.toBeNull();
  });

  it('reverts back to original DOM', () => {
    const p = document.createElement('p');
    p.textContent = 'Hello World';
    document.body.appendChild(p);

    const split = splitText(p);
    split.revert();

    expect(p.textContent).toBe('Hello World');
    expect(p.hasAttribute('aria-label')).toBe(false);
  });
});
