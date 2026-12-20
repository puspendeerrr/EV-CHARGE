import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Alert } from '../components/ui/Alert';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { CardListSkeleton } from '../components/ui/Skeleton';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ChargerForm } from '../features/chargers/ChargerForm';
import { ApiClientError } from '../services/api';
import {
  fetchHostChargers,
  updateChargerListing,
} from '../services/charger.service';
import type { Charger, CreateChargerPayload } from '../types/charger';

export function EditChargerPage() {
  const { id } = useParams<{ id: string }>();
  const { user, authorizedRequest } = useAuth();
  const navigate = useNavigate();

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
          setError('Charger not found or you do not have permission to edit it.');
        } else {
          setCharger(owned);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : 'Unable to load charger details.'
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

  async function handleUpdate(payload: CreateChargerPayload) {
    if (!id) return;
    await updateChargerListing(authorizedRequest, id, payload);
    showToast('Charger listing updated.');
    navigate('/host/dashboard', { replace: true });
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/host/dashboard"
        backLabel="Back to Host Dashboard"
        title="Edit Charger Listing"
        subtitle="Update charger specifications, INR pricing, or availability status."
        actions={
          charger ? (
            <Link
              to={`/host/chargers/${charger.id}/availability`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Manage Availability
            </Link>
          ) : null
        }
      />

      <Card padding="lg" className="max-w-3xl">
          {isLoading ? (
            <div className="space-y-3">
              <p className="sr-only">Loading charger...</p>
              <CardListSkeleton count={1} />
            </div>
          ) : error || !charger ? (
          <Alert variant="error">{error || 'Charger not found.'}</Alert>
        ) : (
          <ChargerForm
            initialValues={{
              title: charger.title,
              description: charger.description,
              address: charger.address ?? '',
              city: charger.city,
              state: charger.state,
              pinCode: charger.pinCode,
              latitude:
                charger.latitude != null ? String(charger.latitude) : '',
              longitude:
                charger.longitude != null ? String(charger.longitude) : '',
              connectorType: charger.connectorType,
              chargerPowerKw: String(charger.chargerPowerKw),
              pricingType: charger.pricingType,
              price: String(charger.price),
              isAvailable: charger.isAvailable,
            }}
            submitLabel="Save Changes"
            cancelTo="/host/dashboard"
            onSubmit={handleUpdate}
          />
        )}
      </Card>
    </PageContainer>
  );
}
