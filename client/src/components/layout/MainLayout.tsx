import type { ReactNode } from 'react';
import { usePwa } from '../../context/PwaContext';
import { OfflinePage } from '../../pages/OfflinePage';
import { PwaPrompts } from '../pwa/PwaPrompts';
import { ToastViewport } from '../ui/Toast';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { isOffline } = usePwa();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">{isOffline ? <OfflinePage /> : children}</main>
      <Footer />
      <PwaPrompts />
      <ToastViewport />
    </div>
  );
}
