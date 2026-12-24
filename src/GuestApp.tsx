import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { PublicHomePage } from '@/pages/PublicHomePage';
import { GuestAudienceChoicePage, GuestAudiencePage } from '@/pages/GuestAudiencePage';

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
      <Routes>
        <Route path="/" element={<PublicHomePage />} />
        <Route path="/guest/choose" element={<GuestAudienceChoicePage />} />
        <Route path="/guest/owner" element={<GuestAudiencePage audience="owner" />} />
        <Route path="/guest/partner" element={<GuestAudiencePage audience="partner" />} />
        <Route path="*" element={<Navigate to="/guest/choose" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
