import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';

export function AccountPage() {
  const { user, logout, refreshUserProfile } = useAuth();
  const navigate = useNavigate();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!user) {
    return null;
  }

  async function handleVerifySession() {
    setIsRefreshing(true);
    setStatusMessage(null);
    try {
      await refreshUserProfile();
      setStatusMessage('Session verified with server (/api/auth/me).');
      showToast('Session verified with server.');
    } catch {
      setStatusMessage('Failed to refresh account details.');
    } finally {
      setIsRefreshing(false);
    }
  }

  async function handleSignOut() {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/dashboard"
        backLabel="Back to Dashboard"
        title="Account Settings"
        subtitle="Authenticated VoltShare India profile and session status."
        actions={
          <>
            <Button
              variant="outline"
              onClick={handleVerifySession}
              isLoading={isRefreshing}
            >
              Verify Session
            </Button>
            <Button
              variant="secondary"
              onClick={handleSignOut}
              isLoading={isLoggingOut}
            >
              Sign out
            </Button>
          </>
        }
      />

      {statusMessage ? <Alert variant="info">{statusMessage}</Alert> : null}

      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {user.name}
            </h2>
            <p className="text-sm text-slate-600">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={user.role === 'ADMIN' ? 'success' : 'neutral'}>
              Role: {user.role}
            </Badge>
            <Badge variant={user.isEmailVerified ? 'success' : 'warning'}>
              {user.isEmailVerified
                ? 'Email Verified'
                : 'Email Verification Pending'}
            </Badge>
          </div>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Mobile Number
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {user.phone || 'Not provided'}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3.5">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Host Onboarding
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {user.isHostOnboarded ? (
                <Link
                  to="/host/dashboard"
                  className="text-emerald-700 hover:underline"
                >
                  Active Host — Open Host Dashboard
                </Link>
              ) : (
                <Link
                  to="/host/onboarding"
                  className="text-emerald-700 hover:underline"
                >
                  Not activated yet — Start Host Onboarding
                </Link>
              )}
            </dd>
          </div>
        </dl>
      </Card>
    </PageContainer>
  );
}
