import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../features/auth/useAuth.js';
import { applyServerValidationErrors } from '../features/auth/utils/validationErrors.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft, ShieldAlert } from 'lucide-react';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must be at most 128 characters')
      .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password')
      .max(128, 'Password confirmation must be at most 128 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = async (values) => {
    setFormError('');

    if (!token) {
      setFormError('Missing password reset token. Please request a new link.');
      return;
    }

    try {
      await resetPassword({
        token,
        password: values.password,
      });
      setIsSuccess(true);
    } catch (err) {
      if (err?.code === 'INVALID_TOKEN') {
        setFormError('This password reset link is invalid or has expired. Please request a new one.');
      } else {
        applyServerValidationErrors(err, setError, setFormError, {
          defaultMessage: 'Unable to reset password. Please try again.',
        });
      }
    }
  };

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading">
            Create New Password
          </h1>
          <p className="font-body mt-1.5 text-sm text-surface-muted">
            Enter and confirm your new password below.
          </p>
        </div>

        {!token ? (
          <div
            role="alert"
            className="space-y-4 rounded-card border border-danger/30 bg-danger/10 p-5 text-center"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-danger/20 text-danger dark:text-red-400">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-heading">
                Invalid or Missing Link
              </h2>
              <p className="mt-1 text-xs text-surface-muted">
                This password reset link is missing a valid reset token. Please request a new password reset link.
              </p>
            </div>
            <Link
              to="/forgot-password"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Request New Reset Link
            </Link>
          </div>
        ) : isSuccess ? (
          <div
            role="status"
            className="space-y-4 rounded-card border border-leaf/30 bg-leaf/10 p-5 text-center"
          >
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-leaf/20 text-[#15803d] dark:text-green-400">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-surface-heading">
                Password Reset Complete
              </h2>
              <p className="mt-1 text-xs text-surface-muted">
                Your password has been updated successfully. You can now sign in with your new credentials.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-block w-full rounded-chip bg-teal px-4 py-2.5 text-center text-sm font-semibold text-sand shadow-soft hover:bg-teal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              Sign In to Your Account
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
                label="New Password"
                id="reset-password"
                type="password"
                autoComplete="new-password"
                required
                placeholder="At least 8 chars with letter & number"
                hint="Must be at least 8 characters with at least one letter and one number."
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                variant="light"
                label="Confirm New Password"
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                placeholder="Re-enter your new password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword')}
              />

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isSubmitting}
                disabled={isSubmitting}
              >
                Save New Password
              </Button>
            </form>

            <div className="mt-6 text-center text-xs text-surface-muted">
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

export default ResetPasswordPage;
