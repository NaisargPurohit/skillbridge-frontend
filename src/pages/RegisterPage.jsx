import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth.js';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Sparkles, UserPlus } from 'lucide-react';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setFormError('Please fill out all required fields.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    try {
      await register({ name, email, password, role });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-card border border-teal/20 bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <div className="bg-teal mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-chip text-sand shadow-soft">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Join SkillBridge
          </h1>
          <p className="font-body mt-1.5 text-sm text-surface-muted">
            Create an account to complete micro-tasks and earn your first 100 SkillCoins.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 rounded-card border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            id="register-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Maya Lin"
          />

          <Input
            label="Campus Email Address"
            id="register-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@campus.edu"
          />

          <Input
            label="Password"
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <fieldset className="space-y-1.5">
            <legend className="font-body text-xs font-semibold uppercase tracking-wider text-surface-muted">
              I am joining as a
            </legend>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-3 text-xs font-semibold transition-all ${
                  role === 'student'
                    ? 'border-teal bg-teal-soft text-teal'
                    : 'border-teal/20 bg-sand text-surface-muted hover:border-teal/50'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="student"
                  checked={role === 'student'}
                  onChange={(e) => setRole(e.target.value)}
                  className="sr-only"
                />
                Student
              </label>

              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-3 text-xs font-semibold transition-all ${
                  role === 'requester'
                    ? 'border-teal bg-teal-soft text-teal'
                    : 'border-teal/20 bg-sand text-surface-muted hover:border-teal/50'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="requester"
                  checked={role === 'requester'}
                  onChange={(e) => setRole(e.target.value)}
                  className="sr-only"
                />
                Campus Org / Requester
              </label>
            </div>
          </fieldset>

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isLoading={isSubmitting}
            rightIcon={<UserPlus className="h-4 w-4" />}
          >
            Create Account &amp; Receive 100 Coins
          </Button>
        </form>

        <div className="mt-6 text-center text-xs text-surface-muted">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-teal hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;

