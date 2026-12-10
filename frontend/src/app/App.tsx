import { useLocation } from 'react-router-dom';

import { AppRoutes } from '@/app/routes';
import { Footer } from '@/components/Footer';
import { TopNav } from '@/components/TopNav';

/** Routes that take the full viewport (edge-to-edge, no footer below). */
const FULL_BLEED_ROUTES = ['/map', '/login', '/register'];
/** Routes that span the full width (they lay out their own sections) but keep the footer. */
const FULL_WIDTH_ROUTES = ['/', '/movements'];

export function App() {
  const { pathname } = useLocation();
  const isFullBleed = FULL_BLEED_ROUTES.includes(pathname);
  const isFullWidth = isFullBleed || FULL_WIDTH_ROUTES.includes(pathname);

  return (
    <div className="flex min-h-full flex-col">
      <TopNav />
      <main className={isFullWidth ? 'flex-1' : 'mx-auto w-full max-w-6xl flex-1 p-6'}>
        <AppRoutes />
      </main>
      {!isFullBleed && <Footer />}
    </div>
  );
}
