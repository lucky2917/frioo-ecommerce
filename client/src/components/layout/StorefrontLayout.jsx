import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import RouteFallback from './RouteFallback';
import StoreNotice from './StoreNotice';
import ContactDock from './ContactDock';

export default function StorefrontLayout() {
  return (
    <>
      <StoreNotice />
      <Navbar />
      <div className="fr-shell">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
      <ContactDock />
    </>
  );
}
