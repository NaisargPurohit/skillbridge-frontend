import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Safely parses plain text into React nodes with detected links.
 * Strictly guarantees ZERO HTML execution: no innerHTML or dangerous DOM insertion.
 * All text tokens are rendered as literal text nodes.
 *
 * Supports:
 * - Markdown links: [Link text](/faq) or [Link text](https://...)
 * - Bare URLs: https://...
 * - Platform internal routes: /faq, /about, /terms, /privacy, /accessibility, /contact, etc.
 *
 * @param {string} text
 * @returns {React.ReactNode}
 */
export function formatSafeText(text) {
  if (!text || typeof text !== 'string') return '';

  // Regex matching markdown links [label](url), full URLs, or known platform internal routes
  const tokenRegex =
    /(\[[^\]]+\]\((?:https?:\/\/[^\s)]+|\/[a-zA-Z0-9/_-]*)\)|https?:\/\/[^\s]+|(?:\/(?:faq|about|terms|privacy|accessibility|contact|tasks|wallet|dashboard|login|register)[a-zA-Z0-9/_-]*))/g;

  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Check markdown link: [label](url)
    const mdMatch = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/[^\s)]+|\/[a-zA-Z0-9/_-]*))\)$/);
    if (mdMatch) {
      const [, label, url] = mdMatch;
      if (/^https?:\/\//i.test(url)) {
        return (
          <a
            key={index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal/80 font-medium text-brand-text underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
          >
            {label}
          </a>
        );
      }
      return (
        <Link
          key={index}
          to={url}
          className="hover:text-teal/80 font-medium text-brand-text underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          {label}
        </Link>
      );
    }

    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-teal/80 font-medium text-brand-text underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          {part}
        </a>
      );
    }

    if (
      /^\/(?:faq|about|terms|privacy|accessibility|contact|tasks|wallet|dashboard|login|register)/i.test(
        part
      )
    ) {
      return (
        <Link
          key={index}
          to={part}
          className="hover:text-teal/80 font-medium text-brand-text underline underline-offset-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          {part}
        </Link>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}
