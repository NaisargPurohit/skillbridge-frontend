import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../features/auth/useAuth.js';
import { getDashboardPath } from '../features/auth/roles.js';
import { applyServerValidationErrors } from '../features/auth/utils/validationErrors.js';
import { CaptchaField } from '../features/auth/components/CaptchaField.jsx';
import { GoogleSignInButton } from '../features/auth/components/GoogleSignInButton.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Coin } from '../components/story/Coin.jsx';
import { ECONOMY } from '../config/economy.js';
import { Sparkles, UserPlus, Info } from 'lucide-react';

const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Full name must be at least 2 characters long')
    .max(100, 'Full name must be at most 100 characters'),
  email: z
    .string()
    .email('Please enter a valid campus email address')
    .max(255, 'Email address must be at most 255 characters'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long')
    .max(128, 'Password must be at most 128 characters')
    .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  college: z
    .string()
    .min(1, 'Please enter your college or institution')
    .max(200, 'College name must be at most 200 characters'),
  role: z.enum(['student', 'requester'], {
    errorMap: () => ({ message: 'Please select a valid role' }),
  }),
  captchaToken: z.string().max(2048).optional(),
});

export function RegisterPage() {
  const { register: registerUser, status, role } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Role query parameter preselection: default to student, preselect requester if ?role=requester
  const roleQueryParam = searchParams.get('role');
  const initialRole = roleQueryParam === 'requester' ? 'requester' : 'student';

  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      college: '',
      role: initialRole,
      captchaToken: '',
    },
    mode: 'onTouched',
  });

  const selectedRole = watch('role');

  // Keep form in sync if search param changes
  useEffect(() => {
    if (roleQueryParam === 'requester' || roleQueryParam === 'student') {
      setValue('role', roleQueryParam);
    }
  }, [roleQueryParam, setValue]);

  const onSubmit = async (values) => {
    setFormError('');

    try {
      await registerUser({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        college: values.college.trim(),
        role: values.role,
        captchaToken: values.captchaToken || undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      applyServerValidationErrors(err, setError, setFormError, {
        defaultMessage: 'Registration failed. Please check the details provided.',
      });
    }
  };

  if (status === 'authenticated') {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading">
            Join SkillBridge
          </h1>
          <p className="mt-1.5 font-body text-sm text-surface-muted">
            Create an account to complete verified micro-tasks and build your impact passport.
          </p>
        </div>

        {/* 100 SkillCoins & No Cash Value Callout */}
        <div className="mb-6 flex items-start gap-3 rounded-card border border-amber/30 bg-amber/10 p-3.5 text-xs text-[#92400E] dark:text-amber">
          <div className="shrink-0 pt-0.5">
            <Coin size={24} ariaHidden />
          </div>
          <div className="space-y-1">
            <p className="font-semibold text-surface-heading">
              New accounts receive {ECONOMY.INITIAL_WELCOME_COINS} SkillCoins on sign up!
            </p>
            <p className="text-[#92400E] dark:text-[#FCD34D]">
              SkillCoins are campus micro-work recognition points with <strong>no cash value</strong> that cannot be bought or redeemed for money.
            </p>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-card border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger dark:text-red-400"
          >
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Input
            variant="light"
            label="Full Name"
            id="register-name"
            type="text"
            autoComplete="name"
            required
            placeholder="Maya Lin"
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            variant="light"
            label="Campus Email Address"
            id="register-email"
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
            id="register-password"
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
            label="College or Institution"
            id="register-college"
            type="text"
            autoComplete="organization"
            required
            placeholder="e.g. BMS College of Engineering"
            error={errors.college?.message}
            {...register('college')}
          />

          {/* Role Choice: Student or Requester only */}
          <fieldset className="space-y-1.5">
            <legend className="font-body text-xs font-semibold uppercase tracking-wider text-surface-heading">
              I am joining as a <span className="font-bold text-danger dark:text-red-400" aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-3 text-xs font-semibold transition-all focus-within:ring-2 focus-within:ring-teal ${
                  selectedRole === 'student'
                    ? 'border-teal bg-brand-soft text-brand-text'
                    : 'border-surface-border bg-surface-page text-surface-heading hover:border-teal/50'
                }`}
              >
                <input
                  type="radio"
                  value="student"
                  className="sr-only"
                  {...register('role')}
                />
                Student
              </label>

              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-3 text-xs font-semibold transition-all focus-within:ring-2 focus-within:ring-teal ${
                  selectedRole === 'requester'
                    ? 'border-teal bg-brand-soft text-brand-text'
                    : 'border-surface-border bg-surface-page text-surface-heading hover:border-teal/50'
                }`}
              >
                <input
                  type="radio"
                  value="requester"
                  className="sr-only"
                  {...register('role')}
                />
                Campus Org / Requester
              </label>
            </div>
            {errors.role?.message && (
              <p role="alert" className="mt-1 text-xs font-medium text-danger dark:text-red-400">
                {errors.role.message}
              </p>
            )}
          </fieldset>

          {/* Captcha Field (renders widget when VITE_CAPTCHA_PROVIDER is set, null when 'off' or unset) */}
          <CaptchaField
            onChange={(token) => setValue('captchaToken', token)}
            error={errors.captchaToken?.message}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            rightIcon={<UserPlus className="h-4 w-4" />}
          >
            Create Account &amp; Receive {ECONOMY.INITIAL_WELCOME_COINS} Coins
          </Button>
        </form>

        <GoogleSignInButton
          mode="register"
          defaultRole={initialRole}
          onSuccess={(res) => {
            const u = res?.user || res?.data?.user;
            navigate(u?.role === 'requester' ? '/requester' : '/dashboard', { replace: true });
          }}
        />

        <div className="mt-6 text-center text-xs text-surface-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
