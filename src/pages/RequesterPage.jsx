import React from 'react';
import { RequesterDashboard } from '../features/requester/index.js';

/**
 * RequesterPage serves as the authenticated landing hub for campus organisations.
 * Renders the comprehensive RequesterDashboard with tasks by lifecycle status,
 * applicant counts, review queue, and organisation verification.
 */
export function RequesterPage() {
  return <RequesterDashboard />;
}

export default RequesterPage;
