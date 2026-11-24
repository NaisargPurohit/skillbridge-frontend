import React from 'react';
import { Stepper } from '../ui/Stepper.jsx';

/**
 * Five canonical workflow steps for campus micro-work tasks.
 */
export const WORK_TIMELINE_STEPS = [
  { label: 'Applied', description: 'Application submitted' },
  { label: 'Assigned', description: 'Task matched & assigned' },
  { label: 'Submitted', description: 'Deliverables uploaded' },
  { label: 'Revision', description: 'Feedback reviewed' },
  { label: 'Accepted', description: 'Accepted & verified' },
];

/**
 * TimelineStepper wraps and reuses the foundational Stepper (from F1)
 * for the Landing Story S5 (Work) scene and interactive workflow showcases.
 *
 * @param {Object} props
 * @param {Array<{ label: string, description?: string }>} [props.steps=WORK_TIMELINE_STEPS]
 * @param {number} [props.currentStep=0] - Zero-based index of currently active step.
 * @param {string} [props.className='']
 * @param {string} [props.ariaLabel='Task workflow steps']
 */
export function TimelineStepper({
  steps = WORK_TIMELINE_STEPS,
  currentStep = 0,
  className = '',
  ariaLabel = 'Task workflow steps',
  hideDescriptions = true,
}) {
  return (
    <div
      data-testid="timeline-stepper"
      className={`timeline-stepper w-full ${className}`.trim()}
    >
      <Stepper
        steps={steps}
        currentStep={currentStep}
        ariaLabel={ariaLabel}
        className="w-full"
        variant="dark"
        hideDescriptions={hideDescriptions}
      />
    </div>
  );
}

export default TimelineStepper;

