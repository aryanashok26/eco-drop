import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ScrollToTopButton } from './ScrollToTopButton';

interface LayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export function Layout({ children, hideFooter = false }: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#F8FBF7] text-[#17251D]">
      <Navbar />
      <main className="relative z-10 flex-1">{children}</main>
      {!hideFooter && <Footer />}
      <ScrollToTopButton />
    </div>
  );
}
