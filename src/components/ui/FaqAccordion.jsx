// Ported from VengeanceUI faq-accordion
// Source: https://raw.githubusercontent.com/Ashutoshx7/VengeanceUI/main/public/r/faq-accordion.json

import React, { useRef } from 'react';

/**
 * Accessible FAQ accordion with left accent border, plus/minus indicator,
 * chevron, smooth grid-rows transition, and full WAI-ARIA keyboard support.
 */
export function FaqAccordion({
  items = [],
  title,
  openId,
  onToggle,
  onNavigate,
  className = '',
  ...props
}) {
  const buttonRefs = useRef([]);

  const handleKeyDown = (e, index) => {
    const total = items.length;
    if (!total) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(items[index]?.id, 1);
      } else {
        buttonRefs.current[(index + 1) % total]?.focus();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(items[index]?.id, -1);
      } else {
        buttonRefs.current[(index - 1 + total) % total]?.focus();
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(items[index]?.id, 'home');
      } else {
        buttonRefs.current[0]?.focus();
      }
    } else if (e.key === 'End') {
      e.preventDefault();
      if (onNavigate) {
        onNavigate(items[index]?.id, 'end');
      } else {
        buttonRefs.current[total - 1]?.focus();
      }
    }
  };

  return (
    <div className={`w-full ${className}`.trim()} {...props}>
      {title && (
        <h2 className="text-center font-display font-bold text-2xl md:text-3xl mb-6 text-surface-heading">
          {title}
        </h2>
      )}

      <ul className="w-full mx-auto list-none p-0 flex flex-col rounded-card border border-surface-border bg-surface-card overflow-hidden shadow-soft">
        {items.map((item, index) => {
          const itemId = item.id ?? index;
          const isOpen = openId === itemId;
          const headingId = `faq-heading-${itemId}`;
          const panelId = `faq-panel-${itemId}`;

          return (
            <li
              key={itemId}
              className="w-full relative border-b border-surface-border last:border-b-0"
            >
              <h3 className="m-0">
                <button
                  ref={(el) => {
                    buttonRefs.current[index] = el;
                  }}
                  type="button"
                  id={headingId}
                  data-faq-id={itemId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => onToggle?.(itemId)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`flex flex-row items-center justify-start w-full min-h-[60px] py-4 relative m-0 px-4 pl-14 pr-12 cursor-pointer border-l-[6px] md:border-l-[10px] transition-colors duration-200 motion-reduce:transition-none text-left text-base md:text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-inset ${
                    isOpen
                      ? 'border-l-brand bg-surface-mutedBg/70 text-surface-heading font-semibold'
                      : 'border-l-surface-border bg-transparent text-surface-text hover:border-l-brand/60 hover:text-surface-heading hover:bg-surface-mutedBg/40'
                  }`}
                >
                  {/* Plus/Minus Icon */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-4 md:left-5 top-1/2 -translate-y-1/2 transition-all duration-200 motion-reduce:transition-none leading-none select-none ${
                      isOpen
                        ? 'text-[30px] md:text-[36px] font-normal text-brand-text'
                        : 'text-[24px] md:text-[28px] font-normal text-surface-muted'
                    }`}
                  >
                    {isOpen ? '−' : '+'}
                  </span>

                  <span className="font-display">{item.question}</span>

                  {/* Chevron */}
                  <span
                    aria-hidden="true"
                    className={`absolute right-5 block w-2.5 h-2.5 border-t-[2.5px] border-r-[2.5px] transition-transform duration-200 motion-reduce:transition-none ease-in-out ${
                      isOpen
                        ? 'rotate-[-45deg] border-brand-text'
                        : 'rotate-[135deg] border-surface-muted'
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={headingId}
                aria-hidden={!isOpen}
                inert={!isOpen ? '' : undefined}
                className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ease-in-out w-full border-l-[6px] md:border-l-[10px] ${
                  isOpen
                    ? 'grid-rows-[1fr] border-l-brand bg-surface-mutedBg/70'
                    : 'grid-rows-[0fr] border-l-surface-border bg-transparent'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="flex flex-row items-start justify-start w-full px-4 pl-14 pr-6 pb-6 pt-2 text-sm md:text-base font-normal text-surface-text leading-relaxed">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default FaqAccordion;
