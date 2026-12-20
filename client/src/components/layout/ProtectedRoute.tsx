import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { PageContainer } from './PageContainer';
import { Alert } from '../ui/Alert';
import { Card } from '../ui/Card';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth';
import { SeoHead } from '../seo/SeoHead';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <PageContainer>
        <Card className="mx-auto max-w-md text-center text-sm text-slate-600">
          Checking session...
        </Card>
      </PageContainer>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <PageContainer>
        <div className="mx-auto max-w-md space-y-4">
          <Alert variant="error" title="Access Restricted">
            You do not have permission to view this page.
          </Alert>
          <Link
            to="/"
            className="inline-block text-sm font-medium text-emerald-700 hover:underline"
          >
            Back to Marketplace
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <>
      <SeoHead
        title="Account Workspace"
        description="Private VoltShare India customer, host, or administrator workspace."
        noIndex
      />
      {children}
    </>
  );
}
