import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Safely parses plain text into React nodes with detected links.
 * Strictly guarantees ZERO HTML execution: no innerHTML or dangerous DOM insertion.
 * All text tokens are rendered as literal text nodes.
 *
 * @param {string} text
 * @returns {React.ReactNode}
 */
export function formatSafeText(text) {
  if (!text || typeof text !== 'string') return '';

  // Regex matching full URLs or known platform internal routes
  const linkRegex = /(https?:\/\/[^\s]+|(?:\/(?:faq|about|terms|privacy|accessibility|contact|tasks|wallet|dashboard|login|register)[a-zA-Z0-9/_-]*))/g;

  const parts = text.split(linkRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-teal underline underline-offset-2 hover:text-teal/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          {part}
        </a>
      );
    }

    if (/^\/(?:faq|about|terms|privacy|accessibility|contact|tasks|wallet|dashboard|login|register)/i.test(part)) {
      return (
        <Link
          key={index}
          to={part}
          className="font-medium text-teal underline underline-offset-2 hover:text-teal/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          {part}
        </Link>
      );
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

