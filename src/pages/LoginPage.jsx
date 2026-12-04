import React, { useState } from 'react';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../features/auth/useAuth.js';
import { applyServerValidationErrors } from '../features/auth/utils/validationErrors.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Sparkles, LogIn, Shield, Briefcase, GraduationCap, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid campus email address')
    .max(255, 'Email address must be at most 255 characters'),
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128, 'Password must be at most 128 characters'),
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const stateFrom = location.state?.from;
  const statePath = stateFrom
    ? `${stateFrom.pathname || ''}${stateFrom.search || ''}${stateFrom.hash || ''}`
    : null;
  const returnTo = statePath || searchParams.get('returnTo') || '/dashboard';

  const [formError, setFormError] = useState('');


  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async (values) => {
    setFormError('');

    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
      navigate(returnTo, { replace: true });
    } catch (err) {
      applyServerValidationErrors(err, setError, setFormError, {
        defaultMessage: 'Unable to sign in. Please check your credentials.',
      });
    }
  };

  const handleQuickLogin = async (presetEmail) => {
    setValue('email', presetEmail);
    setValue('password', 'Password123!');
    setFormError('');

    try {
      await login({ email: presetEmail, password: 'Password123!' });
      navigate(returnTo, { replace: true });
    } catch (err) {
      applyServerValidationErrors(err, setError, setFormError, {
        defaultMessage: 'Quick login failed.',
      });
    }
  };

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading">
            Welcome back to SkillBridge
          </h1>
          <p className="mt-1.5 font-body text-sm text-surface-muted">
            Sign in with your campus credentials to access your tasks and passport.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-card border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger dark:text-red-400"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            variant="light"
            label="Campus Email Address"
            id="login-email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@campus.edu"
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            variant="light"
            label="Password"
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            rightLabel={
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
              >
                Forgot password?
              </Link>
            }
            error={errors.password?.message}
            {...register('password')}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            aria-label="Sign in to your account"
            rightIcon={<LogIn className="h-4 w-4" />}
          >
            Sign In
          </Button>
        </form>

        {/* Quick Test Demo Role Buttons - dev or demo mode */}
        {(import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true') ||
        import.meta.env.VITE_DEMO_MODE === 'true' ? (
          <div className="mt-6 border-t border-surface-border pt-4" data-testid="quick-sign-in-section">
            <p className="mb-2.5 text-center text-xs font-semibold uppercase tracking-wider text-surface-muted">
              Quick Sign In ({import.meta.env.VITE_DEMO_MODE === 'true' ? 'Demo Mode' : 'Mock Mode'})
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('student@skillbridge.edu')}
                className="flex flex-col items-center rounded-card border border-surface-border bg-surface-page p-2 text-center text-xs font-medium text-surface-heading transition-colors hover:border-teal hover:bg-teal-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <GraduationCap className="mb-1 h-4 w-4 text-brand-text" aria-hidden="true" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('requester@skillbridge.edu')}
                className="flex flex-col items-center rounded-card border border-surface-border bg-surface-page p-2 text-center text-xs font-medium text-surface-heading transition-colors hover:border-teal hover:bg-teal-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <Briefcase className="mb-1 h-4 w-4 text-[#92400E] dark:text-[#FCD34D]" aria-hidden="true" />
                <span>Requester</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@skillbridge.edu')}
                className="flex flex-col items-center rounded-card border border-surface-border bg-surface-page p-2 text-center text-xs font-medium text-surface-heading transition-colors hover:border-teal hover:bg-teal-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <Shield className="mb-1 h-4 w-4 text-[#15803d] dark:text-green-400" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-6 text-center text-xs text-surface-muted">
          Don&apos;t have an account yet?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
          >
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
