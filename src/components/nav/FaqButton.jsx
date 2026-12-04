// From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/funny-panther-79
// MIT License, Copyright (c) vinodjangid07 (Vinod Jangid)

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './FaqButton.module.css';

/**
 * Animated round "?" FAQ button with rising tooltip for the desktop floating navbar.
 */
export function FaqButton({ className = '' }) {
  const location = useLocation();
  const isActive = location.pathname === '/faq';

  return (
    <Link
      to="/faq"
      aria-label="FAQs"
      aria-current={isActive ? 'page' : undefined}
      data-testid="navbar-faq-button"
      className={`${styles.faqButton} ${className}`.trim()}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 512"
        className={styles.icon}
        aria-hidden="true"
      >
        <path d="M80 160c0-35.3 28.7-64 64-64h32c35.3 0 64 28.7 64 64v3.6c0 21.8-11.1 42.1-29.4 53.8l-42.2 27.1c-25.2 16.2-40.4 44.1-40.4 74V320c0 17.7 14.3 32 32 32s32-14.3 32-32v-1.4c0-8.2 4.2-15.8 11-20.2l42.2-27.1c36.6-23.6 58.8-64.1 58.8-107.7V160c0-70.7-57.3-128-128-128H144C73.3 32 16 89.3 16 160c0 17.7 14.3 32 32 32s32-14.3 32-32zm80 320a40 40 0 1 0 0-80 40 40 0 1 0 0 80z" />
      </svg>
      <span className={styles.faqTooltip} aria-hidden="true">
        FAQ
      </span>
    </Link>
  );
}

export default FaqButton;
