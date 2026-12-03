import React, { useState } from 'react';
import {
  Button,
  IconButton,
  Card,
  Chip,
  Badge,
  Input,
  Textarea,
  Select,
  SkillPicker,
  StarRating,
  Dialog,
  useToast,
  Skeleton,
  EmptyState,
  Tabs,
  ProgressRing,
  StatCard,
  Tooltip,
  CoinChip,
  Stepper,
  PremiumBadge,
  SkipLink,
} from '../components/ui/index.js';
import {
  Sparkles,
  ArrowRight,
  Heart,
  Share2,
  Trash2,
  Search,
  Mail,
  Zap,
  Award,
  BookOpen,
  CheckCircle,
} from 'lucide-react';

export function UiDevShowcase() {
  const toast = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [starValue, setStarValue] = useState(4);
  const [coinBounce, setCoinBounce] = useState(false);
  const [skillState, setSkillState] = useState({ skill: 'React', level: 4 });
  const [selectedChips, setSelectedChips] = useState(['Micro-Work', 'Web Dev']);
  const [progressVal, setProgressVal] = useState(68);
  const [currentStep, setCurrentStep] = useState(1);

  const sampleSkills = [
    'React',
    'Tailwind CSS',
    'UI Design',
    'UX Research',
    'Graphic Design',
    'Copywriting',
    'Python',
    'Event Coordination',
    'Data Cleaning',
  ];

  const handleChipToggle = (label) => {
    setSelectedChips((prev) =>
      prev.includes(label) ? prev.filter((c) => c !== label) : [...prev, label]
    );
  };

  return (
    <div className="min-h-screen bg-surface-page text-surface-text overflow-x-hidden">
      <SkipLink targetId="showcase-main" />

      {/* Header */}
      <header className="bg-sand/90 sticky top-0 z-40 border-b border-surface-border px-4 py-3 sm:px-6 sm:py-4 shadow-soft backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-surface-heading">
              SkillBridge UI Showcase
            </h1>
            <Badge variant="info">Development Route /dev/ui</Badge>
          </div>
          <div className="flex items-center gap-3">
            <CoinChip amount={250} animateBounce={coinBounce} />
            <PremiumBadge />
          </div>
        </div>
      </header>

      <main id="showcase-main" className="mx-auto max-w-7xl space-y-12 p-4 sm:p-10">
        {/* Buttons & IconButtons */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">1. Buttons & Icon Buttons</h2>
          <Card className="space-y-6">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Variants & States
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary Action</Button>
                <Button variant="ghost">Ghost Button</Button>
                <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />}>
                  Delete Task
                </Button>
                <Button variant="primary" isLoading>
                  Submitting
                </Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Sizes & Icons
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm" variant="primary">
                  Small Button
                </Button>
                <Button size="md" variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Medium with Icon
                </Button>
                <Button size="lg" variant="secondary" leftIcon={<Sparkles className="h-4 w-4" />}>
                  Large Hero Action
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Icon Buttons (Touch target &ge; 44px)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <IconButton
                  label="Like task"
                  icon={<Heart className="h-5 w-5" />}
                  variant="ghost"
                />
                <IconButton
                  label="Share profile"
                  icon={<Share2 className="h-5 w-5" />}
                  variant="secondary"
                />
                <IconButton
                  label="Delete item"
                  icon={<Trash2 className="h-5 w-5" />}
                  variant="danger"
                />
                <IconButton label="Loading state" icon={<Heart className="h-5 w-5" />} isLoading />
              </div>
            </div>
          </Card>
        </section>

        {/* Chips & Badges */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">2. Chips & Status Badges</h2>
          <Card className="space-y-6">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Chips (Pill shapes, selectable & removable)
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {['Micro-Work', 'Green Tasks', 'Web Dev', 'Tutoring', 'On Campus'].map((tag) => (
                  <Chip
                    key={tag}
                    selected={selectedChips.includes(tag)}
                    onClick={() => handleChipToggle(tag)}
                    onRemove={() => setSelectedChips((prev) => prev.filter((c) => c !== tag))}
                  >
                    {tag}
                  </Chip>
                ))}
                <Chip variant="teal">Teal Chip</Chip>
                <Chip variant="amber">Amber Coin Chip</Chip>
                <Chip variant="leaf">Leaf Eco Chip</Chip>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Status Badges (Not relying on colour alone)
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="default">Default Draft</Badge>
                <Badge variant="success">Verified Impact</Badge>
                <Badge variant="warning">Revision Requested</Badge>
                <Badge variant="danger">Task Overdue</Badge>
                <Badge variant="info">Campus Partner</Badge>
              </div>
            </div>
          </Card>
        </section>

        {/* Form Inputs */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">3. Form Primitives</h2>
          <Card className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Input
              label="Student Email"
              type="email"
              placeholder="student@university.edu"
              leftIcon={<Mail className="h-4 w-4" />}
              hint="Must use your official university domain."
              required
            />

            <Input
              label="Username"
              defaultValue="invalid_handle"
              error="Username is already taken by another student."
              required
            />

            <Select
              label="Campus Organization"
              placeholder="Select your student group or department"
              options={[
                { label: 'Campus Sustainability Office', value: 'sustainability' },
                { label: 'Student Union Programming', value: 'union' },
                { label: 'Computer Science Lab', value: 'cs_lab' },
              ]}
              hint="Required for task poster verification."
            />

            <Select
              label="Task Difficulty"
              error="Please select an estimated difficulty."
              options={[
                { label: 'Beginner (1-2 hours)', value: 'easy' },
                { label: 'Intermediate (3-5 hours)', value: 'medium' },
              ]}
            />

            <div className="md:col-span-2">
              <Textarea
                label="Task Deliverables & Scope"
                placeholder="Describe exactly what needs to be delivered..."
                hint="Be specific: scope clarity ensures automatic rating protection."
                maxLength={250}
                defaultValue="Fix broken links in student handbook and update header graphic."
              />
            </div>
          </Card>
        </section>

        {/* Interactive Complex Primitives */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            4. Complex Interactive Controls (SkillPicker & StarRating)
          </h2>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-surface-muted">
                SkillPicker (Autocomplete + 1-5 Slider)
              </h3>
              <SkillPicker list={sampleSkills} value={skillState} onChange={setSkillState} />
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-surface-muted">
                StarRating (Full Keyboard Support)
              </h3>
              <Card className="flex flex-col items-center justify-center gap-4 py-8 text-center">
                <p className="text-sm text-surface-muted">
                  Use Left/Right/Home/End keys or click to rate task satisfaction:
                </p>
                <StarRating
                  value={starValue}
                  onChange={setStarValue}
                  size="lg"
                  label="Work Satisfaction"
                />
                <div className="text-xs text-surface-muted">
                  Current Rating:{' '}
                  <strong className="text-surface-text">{starValue} of 5 Stars</strong>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* Dialog, Toast & Tooltip */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            5. Overlays, Dialogs & Toast System
          </h2>
          <Card className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => setIsDialogOpen(true)}>
                Open Accessible Dialog
              </Button>

              <Button
                variant="secondary"
                onClick={() =>
                  toast.success(
                    'You completed a micro-task and earned 25 SkillCoins!',
                    'Task Verified'
                  )
                }
              >
                Trigger Success Toast
              </Button>

              <Button
                variant="danger"
                onClick={() =>
                  toast.error(
                    'Unauthorized transition: cannot complete assigned task.',
                    'Error code: ILLEGAL_TRANSITION'
                  )
                }
              >
                Trigger Error Toast
              </Button>

              <Button
                variant="ghost"
                onClick={() =>
                  toast.info('New campus micro-work posted nearby in Science Center.', 'Task Alert')
                }
              >
                Trigger Info Toast
              </Button>

              <Tooltip content="Verified campus employers carry official badges">
                <Button variant="secondary" size="sm">
                  Hover or Focus Tooltip
                </Button>
              </Tooltip>
            </div>

            {/* Dialog Component Instance */}
            <Dialog
              isOpen={isDialogOpen}
              onClose={() => setIsDialogOpen(false)}
              title="Apply for Micro-Work Task"
              description="Review the scope clarity card before accepting."
            >
              <div className="space-y-4 py-2">
                <p className="text-sm text-surface-muted">
                  Once assigned, you have 48 hours to submit your deliverables. You will earn{' '}
                  <strong className="text-amber">20 SkillCoins</strong> and add a verified skill
                  badge to your Impact Passport.
                </p>
                <div className="flex justify-end gap-3 pt-3">
                  <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      setIsDialogOpen(false);
                      toast.success('Application submitted successfully!', 'Ready to Work');
                    }}
                  >
                    Confirm & Apply
                  </Button>
                </div>
              </div>
            </Dialog>
          </Card>
        </section>

        {/* Tabs & Stepper */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">6. Tabs & Stepper Navigation</h2>
          <Card className="space-y-8">
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Stepper (Multi-Step Work Flow)
              </h3>
              <Stepper
                currentStep={currentStep}
                steps={[
                  { label: 'Scope Review', description: 'Read requirements' },
                  { label: 'Work In Progress', description: 'Active micro-task' },
                  { label: 'Submission', description: 'Upload work link' },
                  { label: 'Dual Review', description: 'Mutual feedback' },
                ]}
              />
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={currentStep === 0}
                  onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                >
                  Previous Step
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  disabled={currentStep === 3}
                  onClick={() => setCurrentStep((prev) => Math.min(3, prev + 1))}
                >
                  Next Step
                </Button>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Accessible Tabs (Arrow Keys Navigation)
              </h3>
              <Tabs
                tabs={[
                  {
                    id: 'overview',
                    label: 'Task Scope',
                    icon: <BookOpen className="h-4 w-4" />,
                    content: (
                      <div className="space-y-2 text-sm text-surface-text">
                        <p>Detailed breakdown of deliverables, guidelines, and asset links.</p>
                        <p className="text-xs text-surface-muted">
                          Estimated completion: 2.5 hours.
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: 'verification',
                    label: 'Verification Criteria',
                    icon: <CheckCircle className="h-4 w-4" />,
                    content: (
                      <div className="space-y-2 text-sm text-surface-text">
                        <p>Rubric evaluated automatically upon dual-blind review.</p>
                        <Badge variant="success">Impact Passport Eligible</Badge>
                      </div>
                    ),
                  },
                  {
                    id: 'rewards',
                    label: 'Coin Rewards',
                    icon: <Award className="h-4 w-4" />,
                    content: (
                      <div className="flex items-center gap-3 py-2">
                        <CoinChip amount={100} />
                        <span className="text-xs text-surface-muted">+ Verified Badge</span>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </Card>
        </section>

        {/* ProgressRing, StatCards & Skeletons */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            7. Visual Metrics, Progress Ring & Skeletons
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="SkillCoins Earned"
              value="1,450"
              icon={<Sparkles className="h-5 w-5" />}
              trend={{ value: '18% vs last week', isPositive: true, label: 'trending up' }}
            />

            <StatCard
              label="Tasks Completed"
              value="18"
              icon={<CheckCircle className="h-5 w-5" />}
              trend={{ value: '2 this week', isPositive: true }}
            />

            <Card className="flex flex-col items-center justify-center p-6 text-center">
              <span className="mb-2 text-xs font-bold uppercase tracking-wider text-surface-muted">
                Semester Progress
              </span>
              <ProgressRing value={progressVal} size={84} strokeWidth={8} />
              <button
                type="button"
                onClick={() => setProgressVal((prev) => (prev >= 100 ? 20 : prev + 20))}
                className="mt-3 text-xs font-semibold text-brand-text hover:underline"
              >
                Cycle Progress Value
              </button>
            </Card>

            <Card className="space-y-3 p-6">
              <span className="text-xs font-bold uppercase tracking-wider text-surface-muted">
                Skeleton Loading State
              </span>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" />
              <div className="flex items-center gap-2 pt-2">
                <Skeleton variant="circle" width={32} height={32} />
                <Skeleton variant="text" width="50%" />
              </div>
            </Card>
          </div>
        </section>

        {/* Empty State */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">8. Empty State Component</h2>
          <EmptyState
            title="No Active Applications"
            description="You haven't applied to any campus micro-work yet. Browse open opportunities to start earning SkillCoins."
            action={
              <Button variant="primary" leftIcon={<Search className="h-4 w-4" />}>
                Explore Campus Tasks
              </Button>
            }
          />
        </section>

        {/* Dark Surface (Ink Scene) Variant Showcase */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold text-surface-heading">
            9. Dark-Surface Variant (Ink Scenes Contrast)
          </h2>
          <div
            data-surface="ink"
            className="surface-ink border-teal-soft/20 space-y-6 rounded-card border bg-ink p-8 shadow-ink"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-bold text-sand">
                  Ink Scene Dark Surface
                </h3>
                <p className="mt-1 text-sm text-surface-muted">
                  Alternating scene container with elevated surfaces, softened borders, and sand
                  typography.
                </p>
              </div>
              <PremiumBadge animateBounce={coinBounce} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                variant="ink"
                label="Community Streak"
                value="14 Days"
                icon={<Zap className="h-5 w-5" />}
                trend={{ value: '4 days to bonus', isPositive: true }}
              />

              <Card variant="ink" className="flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-base font-bold text-sand">Dual Review Ready</h4>
                  <p className="mt-1 text-xs text-surface-muted">
                    Neither party sees the other&apos;s review until both have submitted.
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="success">Completed</Badge>
                  <CoinChip amount={20} />
                </div>
              </Card>

              <Card variant="ink" className="flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-base font-bold text-sand">
                    Interactive Button Test
                  </h4>
                  <p className="mt-1 text-xs text-surface-muted">
                    Testing focus rings and contrast on dark background.
                  </p>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="secondary" size="sm">
                    Secondary
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setCoinBounce((prev) => !prev)}
                  >
                    Bounce Coins
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default UiDevShowcase;
