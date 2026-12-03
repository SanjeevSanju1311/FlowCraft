import type { ReactNode } from 'react';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';

interface MarketingLayoutProps {
  children: ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary text-[#121316]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
