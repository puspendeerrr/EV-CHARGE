import { useMemo, useState } from 'react';
import {
  APIProvider,
  InfoWindow,
  Map,
  Marker,
} from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import {
  formatChargerPrice,
  formatConnectorLabel,
  type Charger,
} from '../../types/charger';

interface ChargerMapViewProps {
  chargers: Charger[];
  userCenter?: { lat: number; lng: number } | null;
}

const INDIA_DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 };

function hasValidCoordinates(
  charger: Charger
): charger is Charger & { latitude: number; longitude: number } {
  return (
    typeof charger.latitude === 'number' &&
    Number.isFinite(charger.latitude) &&
    typeof charger.longitude === 'number' &&
    Number.isFinite(charger.longitude)
  );
}

export function ChargerMapView({
  chargers,
  userCenter = null,
}: ChargerMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || '';
  const [selectedCharger, setSelectedCharger] = useState<
    (Charger & { latitude: number; longitude: number }) | null
  >(null);
  const [mapLoadError, setMapLoadError] = useState(false);

  const chargersWithCoords = useMemo(
    () => chargers.filter(hasValidCoordinates),
    [chargers]
  );

  const missingCoordsCount = chargers.length - chargersWithCoords.length;

  const mapCenter = useMemo(() => {
    if (userCenter) {
      return userCenter;
    }
    if (chargersWithCoords.length > 0) {
      return {
        lat: chargersWithCoords[0].latitude,
        lng: chargersWithCoords[0].longitude,
      };
    }
    return INDIA_DEFAULT_CENTER;
  }, [userCenter, chargersWithCoords]);

  if (!apiKey) {
    return (
      <div className="space-y-4">
        <Alert variant="warning" title="Google Maps is not configured">
          Add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>client/.env</code>{' '}
          (restricted to your website referrer and the Maps JavaScript API) to
          render the interactive map. Charger list and search remain fully
          functional.
        </Alert>

        <Card className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>
              {chargersWithCoords.length} of {chargers.length} visible charger(s)
              have map coordinates
            </span>
          </div>
          {missingCoordsCount > 0 ? (
            <p className="text-xs text-slate-600">
              {missingCoordsCount} charger(s) on this page do not have stored
              latitude/longitude coordinates.
            </p>
          ) : null}
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {missingCoordsCount > 0 ? (
        <Alert variant="info">
          Showing {chargersWithCoords.length} of {chargers.length} charger(s) on
          the map. {missingCoordsCount} charger(s) do not have stored
          coordinates.
        </Alert>
      ) : null}

      {chargersWithCoords.length === 0 ? (
        <Card className="py-10 text-center">
          <p className="text-sm font-medium text-slate-800">
            No mappable coordinates on this page
          </p>
          <p className="mt-1 text-xs text-slate-600">
            None of the matching chargers include latitude and longitude
            coordinates. Switch to List View to inspect all results.
          </p>
        </Card>
      ) : null}

      {mapLoadError ? (
        <Alert variant="error" title="Unable to load Google Maps">
          Check that <code>VITE_GOOGLE_MAPS_API_KEY</code> is valid and
          authorized for this origin.
        </Alert>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="h-[460px] w-full">
            <APIProvider
              apiKey={apiKey}
              onError={() => setMapLoadError(true)}
            >
              <Map
                defaultCenter={mapCenter}
                defaultZoom={userCenter || chargersWithCoords.length > 0 ? 11 : 5}
                gestureHandling="greedy"
                disableDefaultUI={false}
              >
                {chargersWithCoords.map((charger) => (
                  <Marker
                    key={charger.id}
                    position={{
                      lat: charger.latitude,
                      lng: charger.longitude,
                    }}
                    title={charger.title}
                    onClick={() => setSelectedCharger(charger)}
                  />
                ))}

                {selectedCharger ? (
                  <InfoWindow
                    position={{
                      lat: selectedCharger.latitude,
                      lng: selectedCharger.longitude,
                    }}
                    onCloseClick={() => setSelectedCharger(null)}
                  >
                    <div className="max-w-xs space-y-1.5 p-1 text-slate-900">
                      <h3 className="text-sm font-semibold">
                        {selectedCharger.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        {selectedCharger.city}, {selectedCharger.state} —{' '}
                        {selectedCharger.pinCode}
                      </p>
                      <p className="text-xs font-medium text-slate-800">
                        {formatConnectorLabel(selectedCharger.connectorType)} •{' '}
                        {selectedCharger.chargerPowerKw} kW •{' '}
                        {formatChargerPrice(
                          selectedCharger.price,
                          selectedCharger.pricingType
                        )}
                      </p>
                      <Link
                        to={`/chargers/${selectedCharger.id}`}
                        className="inline-block pt-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        View Details
                      </Link>
                    </div>
                  </InfoWindow>
                ) : null}
              </Map>
            </APIProvider>
          </div>
        </Card>
      )}
    </div>
  );
}
