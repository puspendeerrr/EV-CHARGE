import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { buttonVariants } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { ChargerAvailabilityManager } from '../features/availability/ChargerAvailabilityManager';
import { ApiClientError } from '../services/api';
import { fetchHostChargers } from '../services/charger.service';
import type { Charger } from '../types/charger';

export function ChargerAvailabilityPage() {
  const { id } = useParams<{ id: string }>();
  const { user, authorizedRequest } = useAuth();

  const [charger, setCharger] = useState<Charger | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Invalid charger ID.');
      setIsLoading(false);
      return;
    }

    if (user && !user.isHostOnboarded) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    fetchHostChargers(authorizedRequest)
      .then((chargers) => {
        if (!active) return;
        const owned = chargers.find((item) => item.id === id);
        if (!owned) {
          setError(
            'Charger not found or you do not have permission to manage its availability.'
          );
        } else {
          setCharger(owned);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Unable to load charger.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, user, authorizedRequest]);

  if (user && !user.isHostOnboarded) {
    return <Navigate to="/host/onboarding" replace />;
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/host/dashboard"
        backLabel="Back to Host Dashboard"
        title="Manage Charger Availability"
        subtitle={
          charger ? `${charger.title} — ${charger.city}, ${charger.state}` : undefined
        }
        actions={
          charger ? (
            <Link
              to={`/host/chargers/${charger.id}/edit`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Edit Charger Details
            </Link>
          ) : null
        }
      />

      {isLoading ? (
        <div className="space-y-3">
          <p className="sr-only">Loading charger...</p>
          <CardListSkeleton count={2} />
        </div>
      ) : error || !charger ? (
        <Alert variant="error">{error || 'Charger not found.'}</Alert>
      ) : (
        <ChargerAvailabilityManager chargerId={charger.id} />
      )}
    </PageContainer>
  );
}
