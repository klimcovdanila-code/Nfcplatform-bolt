import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

const PublicHomePage = lazy(() =>
  import('@/pages/PublicHomePage').then((module) => ({ default: module.PublicHomePage }))
);
const GuestAudienceChoicePage = lazy(() =>
  import('@/pages/GuestAudiencePage').then((module) => ({ default: module.GuestAudienceChoicePage }))
);
const GuestAudiencePage = lazy(() =>
  import('@/pages/GuestAudiencePage').then((module) => ({ default: module.GuestAudiencePage }))
);

function GuestPageFallback() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0e100f] text-[#fffce1]">
      <p className="text-sm text-[#a7a695]" role="status" aria-live="polite">
        Открываем страницу…
      </p>
    </main>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function GuestApp() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<GuestPageFallback />}>
        <Routes>
          <Route path="/" element={<PublicHomePage />} />
          <Route path="/guest/choose" element={<GuestAudienceChoicePage />} />
          <Route path="/guest/owner" element={<GuestAudiencePage audience="owner" />} />
          <Route path="/guest/partner" element={<GuestAudiencePage audience="partner" />} />
          <Route path="*" element={<Navigate to="/guest/choose" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
