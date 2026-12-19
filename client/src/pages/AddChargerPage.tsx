import { Navigate, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Card } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { showToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { ChargerForm } from '../features/chargers/ChargerForm';
import { createChargerListing } from '../services/charger.service';
import type { CreateChargerPayload } from '../types/charger';

export function AddChargerPage() {
  const { user, authorizedRequest } = useAuth();
  const navigate = useNavigate();

  if (user && !user.isHostOnboarded) {
    return <Navigate to="/host/onboarding" replace />;
  }

  async function handleCreate(payload: CreateChargerPayload) {
    await createChargerListing(authorizedRequest, payload);
    showToast('Charger listing published.');
    navigate('/host/dashboard', { replace: true });
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        backTo="/host/dashboard"
        backLabel="Back to Host Dashboard"
        title="Add Charger Listing"
        subtitle="Publish your private EV charger with accurate Indian connector and INR pricing details."
      />

      <Card padding="lg" className="max-w-3xl">
        <ChargerForm
          submitLabel="Publish Charger"
          cancelTo="/host/dashboard"
          onSubmit={handleCreate}
        />
      </Card>
    </PageContainer>
  );
}
