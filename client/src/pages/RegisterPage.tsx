import { useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import { trackAnalyticsEvent } from '../utils/analytics';
import {
  validateRegisterForm,
  type RegisterFormValues,
  type ValidationErrors,
} from '../utils/authValidation';

export function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<RegisterFormValues>({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    ValidationErrors<keyof RegisterFormValues>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const errors = validateRegisterForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    trackAnalyticsEvent('begin_registration');
    try {
      const trimmedPhone = values.phone.trim();
      await register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
        password: values.password,
      });
      trackAnalyticsEvent('complete_registration');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details) {
          const nextErrors: ValidationErrors<keyof RegisterFormValues> = {};
          for (const [key, messages] of Object.entries(error.details)) {
            if (messages && messages.length > 0) {
              nextErrors[key as keyof RegisterFormValues] = messages[0];
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to create account right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageContainer className="flex justify-center py-10 sm:py-12">
      <SeoHead
        title="Create Account"
        description="Register a free VoltShare India account to book chargers or become a host."
        canonicalPath="/register"
        noIndex
      />
      <Card padding="lg" className="w-full max-w-md space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unified Driver &amp; Host Account</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Create your VoltShare account
          </h1>
          <p className="text-sm text-slate-600">
            Book nearby EV chargers or activate host tools later from the same
            account.
          </p>
        </div>

        {serverError ? <Alert variant="error">{serverError}</Alert> : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Full name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Aarav Sharma"
            value={values.name}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, name: e.target.value }))
            }
            error={fieldErrors.name}
            required
          />

          <Input
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="aarav@example.com"
            value={values.email}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, email: e.target.value }))
            }
            error={fieldErrors.email}
            required
          />

          <Input
            label="Mobile number (optional)"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 9876543210"
            hint="Optional Indian mobile number (+91)"
            value={values.phone}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, phone: e.target.value }))
            }
            error={fieldErrors.phone}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Include uppercase, lowercase, and at least one number"
            value={values.password}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, password: e.target.value }))
            }
            error={fieldErrors.password}
            required
          />

          <Input
            label="Confirm password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={values.confirmPassword}
            onChange={(e) =>
              setValues((prev) => ({
                ...prev,
                confirmPassword: e.target.value,
              }))
            }
            error={fieldErrors.confirmPassword}
            required
          />

          <Button
            type="submit"
            size="lg"
            isLoading={isSubmitting}
            className="w-full"
          >
            Create account
          </Button>
        </form>

        <p className="border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-emerald-700 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </PageContainer>
  );
}
