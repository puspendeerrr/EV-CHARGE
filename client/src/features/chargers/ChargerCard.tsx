import { ArrowRight, MapPin, PlugZap, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/ui/Badge';
import { buttonVariants } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  formatChargerPrice,
  formatConnectorLabel,
  type Charger,
} from '../../types/charger';

interface ChargerCardProps {
  charger: Charger;
}

export function ChargerCard({ charger }: ChargerCardProps) {
  return (
    <Card hover className="flex h-full flex-col justify-between space-y-5">
      <div className="space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="line-clamp-2 text-base font-semibold leading-snug text-slate-900">
            {charger.title}
          </h2>
          <Badge variant={charger.isAvailable ? 'success' : 'neutral'}>
            {charger.isAvailable ? 'Available' : 'Unavailable'}
          </Badge>
        </div>

        <p className="flex items-start gap-1.5 text-sm text-slate-600">
          <MapPin
            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
            aria-hidden="true"
          />
          <span>
            {charger.locality ? `${charger.locality}, ` : ''}
            {charger.city}, {charger.state} — {charger.pinCode}
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="neutral">
            <PlugZap className="mr-1 h-3 w-3 text-emerald-700" aria-hidden="true" />
            {formatConnectorLabel(charger.connectorType)}
          </Badge>
          <Badge variant="neutral">
            <Zap className="mr-1 h-3 w-3 text-slate-600" aria-hidden="true" />
            {charger.chargerPowerKw} kW
          </Badge>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Rate
          </p>
          <p className="text-base font-semibold text-slate-900">
            {formatChargerPrice(charger.price, charger.pricingType)}
          </p>
        </div>

        <Link
          to={`/chargers/${charger.id}`}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          View Details
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
