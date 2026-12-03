import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../features/auth/useAuth.js';
import { applyServerValidationErrors } from '../features/auth/utils/validationErrors.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { KeyRound, ArrowLeft, MailCheck, AlertCircle } from 'lucide-react';

const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid campus email address')
    .max(255, 'Email address must be at most 255 characters'),
});

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async (values) => {
    setFormError('');

    try {
      await forgotPassword({ email: values.email.trim() });
      setIsSuccess(true);
    } catch (err) {
      applyServerValidationErrors(err, setError, setFormError, {
        defaultMessage: 'Unable to send password reset link. Please try again.',
      });
    }
  };

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
            <KeyRound className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading">
            Reset Your Password
          </h1>
          <p className="mt-1.5 font-body text-sm text-surface-muted">
            Enter your campus email address and we will send you a link to reset your password.
          </p>
        </div>

        {isSuccess ? (
          <div
            role="status"
            className="space-y-4 rounded-card border border-leaf/30 bg-leaf/10 p-5 text-center"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-leaf/20 text-[#15803d] dark:text-green-400">
              <MailCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-heading">
                Check Your Inbox
              </h2>
              <p className="mt-1 text-xs text-surface-muted">
                If an account exists for that email, a password reset link has been sent. Please follow the instructions in the email.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to Sign In
            </Link>
          </div>
        ) : (
          <>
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
                id="forgot-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@campus.edu"
                error={errors.email?.message}
                {...register('email')}
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Send Reset Link
              </Button>
            </form>

            <div className="mt-6 text-center text-xs text-surface-muted">
              Remember your password?{' '}
              <Link
                to="/login"
                className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
              >
                Back to sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
