import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

const Sidebar = lazy(() => import('@/components/Sidebar').then(m => ({ default: m.Sidebar })));
const ConfigErrorScreen = lazy(() => import('@/components/ConfigErrorScreen').then(m => ({ default: m.ConfigErrorScreen })));
const AuthPage = lazy(() => import('@/pages/AuthPage').then(m => ({ default: m.AuthPage })));
const PasswordRecoveryPage = lazy(() => import('@/pages/AuthPage').then(m => ({ default: m.PasswordRecoveryPage })));
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const VenuesPage = lazy(() => import('@/pages/VenuesPage').then(m => ({ default: m.VenuesPage })));
const NewVenuePage = lazy(() => import('@/pages/NewVenuePage').then(m => ({ default: m.NewVenuePage })));
const TemplatesPage = lazy(() => import('@/pages/TemplatesPage').then(m => ({ default: m.TemplatesPage })));
const NfcPage = lazy(() => import('@/pages/NfcPage').then(m => ({ default: m.NfcPage })));
const LandingPage = lazy(() => import('@/pages/LandingPage').then(m => ({ default: m.LandingPage })));
const EditorPage = lazy(() => import('@/pages/EditorPage').then(m => ({ default: m.EditorPage })));
const PreviewPage = lazy(() => import('@/pages/PreviewPage').then(m => ({ default: m.PreviewPage })));
const UsersPage = lazy(() => import('@/pages/UsersPage').then(m => ({ default: m.UsersPage })));
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
const PublicVenuePage = lazy(() => import('@/pages/PublicVenuePage').then(m => ({ default: m.PublicVenuePage })));
const FaqPage = lazy(() => import('@/pages/FaqPage').then(m => ({ default: m.FaqPage })));
const PublicHomePage = lazy(() => import('@/pages/PublicHomePage').then(m => ({ default: m.PublicHomePage })));
const DemoWorkspacePage = lazy(() => import('@/pages/DemoWorkspacePage').then(m => ({ default: m.DemoWorkspacePage })));
const AccountPage = lazy(() => import('@/pages/AccountPage').then(m => ({ default: m.AccountPage })));
const OwnerVenueAnalyticsPage = lazy(() => import('@/pages/OwnerVenueAnalyticsPage').then(m => ({ default: m.OwnerVenueAnalyticsPage })));
const PartnerSalesPage = lazy(() => import('@/pages/PartnerSalesPage').then(m => ({ default: m.PartnerSalesPage })));
const GuestAudienceChoicePage = lazy(() => import('@/pages/GuestAudiencePage').then(module => ({ default: module.GuestAudienceChoicePage })));
const GuestAudiencePage = lazy(() => import('@/pages/GuestAudiencePage').then(module => ({ default: module.GuestAudiencePage })));

function GuestPageFallback() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#0e100f] text-[#fffce1]">
      <p className="text-sm text-[#a7a695]" role="status" aria-live="polite">Открываем страницу…</p>
    </main>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return <BrowserRouter><ScrollToTop /><Suspense fallback={<GuestPageFallback />}><AppContent /></Suspense></BrowserRouter>;
}

function AppContent() {
  const { pathname } = useLocation();
  const isPublicVenue = pathname.startsWith('/p/');
  const isAdvertisingSite = pathname === '/advertising' || pathname.startsWith('/advertising/');
  const isGuestAudienceRoute = pathname === '/guest/choose' || pathname === '/guest/owner' || pathname === '/guest/partner';
  const [session, setSession] = useState<User | null | undefined>(undefined);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [accountType, setAccountType] = useState('Определяем тип кабинета…');

  useEffect(() => {
    if (isPublicVenue || isAdvertisingSite || isGuestAudienceRoute || !isSupabaseConfigured) return;
    let mounted = true;
    const startupTimeout = window.setTimeout(() => {
      if (mounted) setSession(null);
    }, 12000);

    void supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error('NFC Platform: failed to restore session:', error);
      if (mounted) setSession(data.session?.user ?? null);
    }).catch((error: unknown) => {
      console.error('NFC Platform: could not initialize session:', error);
      if (mounted) setSession(null);
    }).finally(() => window.clearTimeout(startupTimeout));

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
      if (event === 'USER_UPDATED' || event === 'SIGNED_OUT') setPasswordRecovery(false);
      setSession(newSession?.user ?? null);
    });

    return () => {
      mounted = false;
      window.clearTimeout(startupTimeout);
      sub.subscription.unsubscribe();
    };
  }, [isPublicVenue, isAdvertisingSite, isGuestAudienceRoute]);

  useEffect(() => {
    if (!session) { setAccountType(''); return; }
    let active = true;
    const resolveAccountType = async () => {
      const { data: adminMarker, error } = await supabase.from('platform_admins')
        .select('user_id').eq('user_id', session.id).maybeSingle();
      if (!active) return;
      if (!error && adminMarker) { setAccountType('Главный администратор'); return; }
      const role = session.app_metadata?.platform_role;
      setAccountType(role === 'partner' ? 'Партнёр' : role === 'owner' ? 'Владелец' : 'Пользователь');
    };
    void resolveAccountType();
    return () => { active = false; };
  }, [session]);

  if (isPublicVenue) {
    return <Routes><Route path="/p/:slug" element={<PublicVenuePage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>;
  }

  if (isAdvertisingSite) {
    return <Routes>
      <Route path="/advertising" element={<PublicHomePage />} />
      <Route path="/advertising/demo" element={<DemoWorkspacePage mode="advertising" />} />
      <Route path="/advertising/faq" element={<FaqPage onMenu={() => undefined} onSignOut={() => undefined} accountType="Гость" />} />
      <Route path="*" element={<Navigate to="/advertising" replace />} />
    </Routes>;
  }

  // Public guest pages must never wait for Supabase auth/session restoration.
  // They are informational landing pages and do not require a logged-in user.
  if (isGuestAudienceRoute) {
    return <Routes>
      <Route path="/guest/choose" element={<Suspense fallback={<GuestPageFallback />}><GuestAudienceChoicePage /></Suspense>} />
      <Route path="/guest/owner" element={<Suspense fallback={<GuestPageFallback />}><GuestAudiencePage audience="owner" /></Suspense>} />
      <Route path="/guest/partner" element={<Suspense fallback={<GuestPageFallback />}><GuestAudiencePage audience="partner" /></Suspense>} />
      <Route path="*" element={<Navigate to="/guest/choose" replace />} />
    </Routes>;
  }

  if (!isSupabaseConfigured) return <ConfigErrorScreen />;

  // Show the sign-in screen immediately on the public root route. Session
  // restoration runs in the background and must not blank the first visit
  // when the auth service is slow or unreachable on mobile networks.
  if (session === undefined && (pathname === '/' || pathname === '/account')) {
    return <AuthPage />;
  }

  if (session === undefined) {
    return <div className="min-h-screen grid place-items-center bg-[#0e100f] text-[#fffce1]"><div className="flex flex-col items-center gap-3 text-[#7c7c6f]" role="status" aria-live="polite"><div className="size-8 rounded-full border border-white/15 border-t-[#abff84] animate-spin"/><p className="text-sm">Подключаемся к аккаунту…</p></div></div>;
  }

  if (passwordRecovery) return <PasswordRecoveryPage />;

  if (!session) {
    return <Routes>
      <Route path="/" element={<AuthPage />} />
      <Route path="/account" element={<AuthPage />} />
      <Route path="/guest/choose" element={<Suspense fallback={<GuestPageFallback />}><GuestAudienceChoicePage /></Suspense>} />
      <Route path="/guest/owner" element={<Suspense fallback={<GuestPageFallback />}><GuestAudiencePage audience="owner" /></Suspense>} />
      <Route path="/guest/partner" element={<Suspense fallback={<GuestPageFallback />}><GuestAudiencePage audience="partner" /></Suspense>} />
      <Route path="/partner-demo" element={<Navigate to="/account" replace />} />
      <Route path="/faq" element={<Navigate to="/advertising/faq" replace />} />
      <Route path="/demo" element={<Navigate to="/advertising/demo" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>;
  }

  if (pathname === '/partner-demo') {
    if (!accountType || accountType === 'Определяем тип кабинета…') {
      return <div className="min-h-screen grid place-items-center bg-[#0e100f] text-[#fffce1]"><p className="text-sm text-[#7c7c6f]">Проверяем доступ к демо-стенду…</p></div>;
    }
    if (['Главный администратор', 'Партнёр', 'Владелец'].includes(accountType)) {
      return <DemoWorkspacePage mode="partner" />;
    }
    return <Navigate to="/" replace />;
  }

  const displayName = (session.user_metadata?.full_name as string | undefined) ?? session.email?.split('@')[0] ?? 'Пользователь';
  const user = { id: session.id, name: displayName, email: session.email ?? '', accountType };
  const signOut = () => { void supabase.auth.signOut(); };

  return <Shell user={user} onSignOut={signOut} />;
}

function Shell({ user, onSignOut }: {
  user: { id: string; name: string; email: string; accountType: string };
  onSignOut: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const onMenu = () => setMenuOpen(true);
  return (
    <div className="nexo-app min-h-screen">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} user={user}/>
      <div className="lg:pl-64">
        <Routes>
          <Route path="/account" element={<AccountPage user={user} onSignOut={onSignOut}/>}/>
          {user.accountType === 'Владелец' && <Route path="/analytics/:venueId" element={<OwnerVenueAnalyticsPage onMenu={onMenu} onSignOut={onSignOut}/>}/>}
          {(user.accountType === 'Партнёр' || user.accountType === 'Главный администратор') && <Route path="/partner-metrics" element={<PartnerSalesPage onMenu={onMenu} onSignOut={onSignOut}/>}/>}
          <Route path="/faq" element={<FaqPage onMenu={onMenu} onSignOut={onSignOut} accountType={user.accountType}/>}/>
          <Route path="/" element={<DashboardPage user={user} onSignOut={onSignOut} onMenu={onMenu}/>}/>
          {user.accountType === 'Главный администратор' && <Route path="/users" element={<UsersPage onMenu={onMenu} onSignOut={onSignOut}/>}/>}
          <Route path="/venues" element={<VenuesPage onMenu={onMenu} onSignOut={onSignOut} accountType={user.accountType}/>}/>
          <Route path="/venues/new" element={<NewVenuePage onMenu={onMenu} onSignOut={onSignOut}/>}/>
          <Route path="/venues/:id/edit" element={<EditorPage onMenu={onMenu} onSignOut={onSignOut}/>}/>
          <Route path="/venues/:id/preview" element={<PreviewPage onMenu={onMenu} onSignOut={onSignOut}/>}/>
          <Route path="/templates" element={<TemplatesPage onMenu={onMenu} onSignOut={onSignOut}/>}/>
          <Route path="/nfc" element={<NfcPage onMenu={onMenu} onSignOut={onSignOut}/>}/>
          {user.accountType === 'Главный администратор' && <Route path="/landing" element={<LandingPage onMenu={onMenu} onSignOut={onSignOut}/>}/>}
          <Route path="/demo" element={<Navigate to="/advertising/demo" replace/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </div>
  );
}
