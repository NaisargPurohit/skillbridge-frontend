import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TaskWizard } from '../features/requester/index.js';

/**
 * RequesterTaskWizardPage provides the multi-step Scope Clarity Card creation view.
 */
export function RequesterTaskWizardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          to="/requester"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Requester Hub
        </Link>
      </div>

      <TaskWizard />
    </div>
  );
}

export default RequesterTaskWizardPage;

