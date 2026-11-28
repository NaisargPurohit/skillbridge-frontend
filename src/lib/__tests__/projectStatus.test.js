import { describe, it, expect } from 'vitest';
import {
  PROJECT_STATUS,
  ALL_PROJECT_STATUSES,
  normalizeProjectStatus,
  isOpenForApplications,
  isAssigned,
  isSubmittable,
  isInRevision,
  isCompleted,
} from '../projectStatus.js';

describe('projectStatus module', () => {
  it('exports canonical PascalCase project statuses matching backend Project model enum', () => {
    expect(ALL_PROJECT_STATUSES).toEqual([
      'Draft',
      'Published',
      'Assigned',
      'Submitted',
      'Revision',
      'Accepted',
      'Closed',
    ]);
  });

  it('normalizes legacy and mixed-case status strings', () => {
    expect(normalizeProjectStatus('open')).toBe(PROJECT_STATUS.PUBLISHED);
    expect(normalizeProjectStatus('published')).toBe(PROJECT_STATUS.PUBLISHED);
    expect(normalizeProjectStatus('Published')).toBe(PROJECT_STATUS.PUBLISHED);
    expect(normalizeProjectStatus('assigned')).toBe(PROJECT_STATUS.ASSIGNED);
    expect(normalizeProjectStatus('in_progress')).toBe(PROJECT_STATUS.ASSIGNED);
    expect(normalizeProjectStatus('submitted')).toBe(PROJECT_STATUS.SUBMITTED);
    expect(normalizeProjectStatus('revision')).toBe(PROJECT_STATUS.REVISION);
    expect(normalizeProjectStatus('revision_requested')).toBe(PROJECT_STATUS.REVISION);
    expect(normalizeProjectStatus('accepted')).toBe(PROJECT_STATUS.ACCEPTED);
    expect(normalizeProjectStatus('completed')).toBe(PROJECT_STATUS.ACCEPTED);
    expect(normalizeProjectStatus('closed')).toBe(PROJECT_STATUS.CLOSED);
  });

  it('correctly evaluates isOpenForApplications predicate', () => {
    expect(isOpenForApplications({ status: 'Published' })).toBe(true);
    expect(isOpenForApplications({ status: 'open' })).toBe(true);
    expect(isOpenForApplications('Published')).toBe(true);
    expect(isOpenForApplications({ status: 'Draft' })).toBe(false);
    expect(isOpenForApplications({ status: 'Assigned' })).toBe(false);
  });

  it('correctly evaluates isAssigned predicate', () => {
    expect(isAssigned({ status: 'Assigned' })).toBe(true);
    expect(isAssigned({ status: 'Submitted' })).toBe(true);
    expect(isAssigned({ status: 'Revision' })).toBe(true);
    expect(isAssigned({ status: 'Accepted' })).toBe(true);
    expect(isAssigned({ status: 'Published' })).toBe(false);
    expect(isAssigned({ status: 'Draft' })).toBe(false);
  });

  it('correctly evaluates isSubmittable predicate', () => {
    expect(isSubmittable({ status: 'Assigned' })).toBe(true);
    expect(isSubmittable({ status: 'Revision' })).toBe(true);
    expect(isSubmittable('assigned')).toBe(true);
    expect(isSubmittable('revision_requested')).toBe(true);
    expect(isSubmittable({ status: 'Submitted' })).toBe(false);
    expect(isSubmittable({ status: 'Accepted' })).toBe(false);
    expect(isSubmittable({ status: 'Published' })).toBe(false);
  });

  it('correctly evaluates isInRevision predicate', () => {
    expect(isInRevision({ status: 'Revision' })).toBe(true);
    expect(isInRevision('revision_requested')).toBe(true);
    expect(isInRevision({ status: 'Assigned' })).toBe(false);
  });

  it('correctly evaluates isCompleted predicate', () => {
    expect(isCompleted({ status: 'Accepted' })).toBe(true);
    expect(isCompleted({ status: 'Closed' })).toBe(true);
    expect(isCompleted('completed')).toBe(true);
    expect(isCompleted({ status: 'Assigned' })).toBe(false);
  });
});
