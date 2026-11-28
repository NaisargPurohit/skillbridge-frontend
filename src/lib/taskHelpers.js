/**
 * Task Helper Utilities
 */

/**
 * Resolves the primary title for a task/project across heterogeneous API shapes.
 * Real backend Project model stores title in `scopeCard.title`, while `task.title`
 * is often empty or unpopulated on full document models.
 *
 * @param {Object} [task]
 * @returns {string}
 */
export function getTaskTitle(task) {
  if (!task || typeof task !== 'object') return 'Untitled Task';
  const title =
    (typeof task.scopeCard?.title === 'string' && task.scopeCard.title.trim()) ||
    (typeof task.title === 'string' && task.title.trim()) ||
    (typeof task.name === 'string' && task.name.trim()) ||
    'Untitled Task';
  return title;
}

export default {
  getTaskTitle,
};
