import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { SeoHead } from '../components/seo/SeoHead';
import { buttonVariants } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function NotFoundPage() {
  return (
    <PageContainer className="py-12">
      <SeoHead
        title="Page Not Found (404)"
        description="The requested VoltShare India page could not be found."
        noIndex
      />

      <Card className="mx-auto max-w-lg space-y-4 text-center" padding="lg">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Error 404
          </p>
          <h1 className="text-2xl font-semibold text-slate-900">
            Page not found
          </h1>
          <p className="text-sm text-slate-600">
            The page you requested does not exist or may have moved. Browse
            available EV chargers or explore our guides below.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Link
            to="/"
            className={buttonVariants({ variant: 'primary', size: 'md' })}
          >
            Go Home
          </Link>
          <Link
            to="/chargers"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            Find Chargers
          </Link>
          <Link
            to="/guides"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            EV Guides
          </Link>
        </div>
      </Card>
    </PageContainer>
  );
}
