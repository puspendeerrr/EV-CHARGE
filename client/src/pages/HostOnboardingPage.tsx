import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Button, buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageHeader } from '../components/ui/PageHeader';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import { submitHostOnboarding } from '../services/dashboard.service';
import { trackAnalyticsEvent } from '../utils/analytics';
import type { ValidationErrors } from '../utils/authValidation';
import {
  validateHostOnboardingForm,
  type HostOnboardingFormValues,
} from '../utils/hostValidation';

export function HostOnboardingPage() {
  const { user, authorizedRequest, updateUser } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<HostOnboardingFormValues>({
    fullName: user?.name ?? '',
    phone: user?.phone ?? '',
    addressLine: '',
    city: '',
    state: '',
    pinCode: '',
    acceptedTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState<
    ValidationErrors<keyof HostOnboardingFormValues>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user?.isHostOnboarded) {
    return <Navigate to="/host/dashboard" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const errors = validateHostOnboardingForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    trackAnalyticsEvent('begin_host_onboarding', {
      city: values.city.trim(),
      state: values.state.trim(),
    });
    try {
      const result = await submitHostOnboarding(authorizedRequest, {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        addressLine: values.addressLine.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        pinCode: values.pinCode.trim(),
        acceptedTerms: true,
      });

      trackAnalyticsEvent('complete_host_onboarding', {
        city: values.city.trim(),
        state: values.state.trim(),
      });
      updateUser(result.user);
      showToast('Host onboarding complete.');
      navigate('/host/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details) {
          const nextErrors: ValidationErrors<keyof HostOnboardingFormValues> =
            {};
          for (const [key, messages] of Object.entries(error.details)) {
            if (messages && messages.length > 0) {
              nextErrors[key as keyof HostOnboardingFormValues] = messages[0];
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to complete host onboarding right now.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/dashboard"
        backLabel="Back to Dashboard"
        title="Host Onboarding"
        subtitle="Activate host capabilities on your existing VoltShare account. You will continue to have full access to customer booking features."
      />

      <Card padding="lg" className="max-w-3xl space-y-6">
        {serverError ? <Alert variant="error">{serverError}</Alert> : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="fullName"
              type="text"
              placeholder="Aarav Sharma"
              value={values.fullName}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, fullName: e.target.value }))
              }
              error={fieldErrors.fullName}
              required
            />

            <Input
              label="Mobile number"
              name="phone"
              type="tel"
              placeholder="+91 9876543210"
              hint="Indian mobile number (+91)"
              value={values.phone}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, phone: e.target.value }))
              }
              error={fieldErrors.phone}
              required
            />
          </div>

          <Input
            label="Address"
            name="addressLine"
            type="text"
            placeholder="42 Indiranagar 100 Feet Road"
            value={values.addressLine}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, addressLine: e.target.value }))
            }
            error={fieldErrors.addressLine}
            required
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="City"
              name="city"
              type="text"
              placeholder="Bengaluru"
              value={values.city}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, city: e.target.value }))
              }
              error={fieldErrors.city}
              required
            />

            <Input
              label="State"
              name="state"
              type="text"
              placeholder="Karnataka"
              value={values.state}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, state: e.target.value }))
              }
              error={fieldErrors.state}
              required
            />

            <Input
              label="PIN code"
              name="pinCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="560038"
              value={values.pinCode}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, pinCode: e.target.value }))
              }
              error={fieldErrors.pinCode}
              required
            />
          </div>

          <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-800">
              <input
                type="checkbox"
                name="acceptedTerms"
                checked={values.acceptedTerms}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    acceptedTerms: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>
                I agree to the VoltShare India Host Terms, electrical safety
                guidelines, and accurate pricing disclosures.
              </span>
            </label>
            {fieldErrors.acceptedTerms ? (
              <p className="text-xs text-red-600" role="alert">
                {fieldErrors.acceptedTerms}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Link
              to="/dashboard"
              className={buttonVariants({ variant: 'outline', size: 'md' })}
            >
              Cancel
            </Link>
            <Button type="submit" size="md" isLoading={isSubmitting}>
              Complete Host Onboarding
            </Button>
          </div>
        </form>
      </Card>
    </PageContainer>
  );
}
