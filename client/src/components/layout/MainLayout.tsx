import type { ReactNode } from 'react';
import { ToastViewport } from '../ui/Toast';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ToastViewport />
    </div>
  );
}
