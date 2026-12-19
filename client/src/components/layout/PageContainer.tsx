import type { ReactNode } from 'react';

export const LAYOUT_CONTAINER_CLASS =
  'mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10 xl:px-12';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer({ children, className = '' }: PageContainerProps) {
  return (
    <div className={`${LAYOUT_CONTAINER_CLASS} py-8 ${className}`}>
      {children}
    </div>
  );
}
