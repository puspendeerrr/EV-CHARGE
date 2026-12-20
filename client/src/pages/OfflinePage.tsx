import { useState } from 'react';
import { RefreshCw, WifiOff, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { usePwa } from '../context/PwaContext';

export function OfflinePage() {
  const { isOffline, isRetryingConnection, retryConnection } = usePwa();
  const navigate = useNavigate();
  const [retryFeedback, setRetryFeedback] = useState<string | null>(null);

  async function handleRetry() {
    setRetryFeedback(null);
    const connected = await retryConnection();
    if (connected) {
      if (window.location.pathname === '/offline') {
        navigate('/');
      }
    } else {
      setRetryFeedback(
        'Still offline. Please check your Wi-Fi or mobile data and try again.'
      );
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <SeoHead
        title="Offline"
        description="Internet connection unavailable."
        noIndex
      />
      <Card className="w-full max-w-md text-center" padding="lg">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-xs">
          <Zap className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isOffline ? 'Offline mode' : 'Connection check'}</span>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Internet connection unavailable
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          VoltShare India needs an active connection to load live charger
          availability, Google Maps, bookings, and account updates.
        </p>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-900">
            Cached offline vs Live data
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>
              <strong>Available offline:</strong> VoltShare app interface, icons,
              and static assets.
            </li>
            <li>
              <strong>Requires internet:</strong> Real-time charger slots,
              bookings, authentication, reviews, and notifications.
            </li>
          </ul>
        </div>

        {retryFeedback ? (
          <p
            role="status"
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
          >
            {retryFeedback}
          </p>
        ) : null}

        <div className="mt-6">
          <Button
            onClick={() => void handleRetry()}
            isLoading={isRetryingConnection}
            className="w-full"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry connection</span>
          </Button>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          VoltShare India — EV Charging Sharing Marketplace
        </p>
      </Card>
    </div>
  );
}
