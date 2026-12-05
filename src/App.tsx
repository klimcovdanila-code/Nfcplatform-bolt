import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

import { Sidebar } from '@/components/Sidebar';
import { ConfigErrorScreen } from '@/components/ConfigErrorScreen';
import { AuthPage, PasswordRecoveryPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { VenuesPage } from '@/pages/VenuesPage';
import { NewVenuePage } from '@/pages/NewVenuePage';
import { TemplatesPage } from '@/pages/TemplatesPage';
import { NfcPage } from '@/pages/NfcPage';
import { LandingPage } from '@/pages/LandingPage';
import { EditorPage } from '@/pages/EditorPage';
import { PreviewPage } from '@/pages/PreviewPage';
import { UsersPage } from '@/pages/UsersPage';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { PublicVenuePage } from '@/pages/PublicVenuePage';
import { FaqPage } from '@/pages/FaqPage';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppContent />
    </BrowserRouter>
  );
}

function AppContent() {
  const { pathname } = useLocation();
  const isPublicPage = pathname.startsWith('/p/');
  const [session, setSession] = useState<User | null | undefined>(undefined);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [accountType, setAccountType] = useState('Определяем тип кабинета…');

  useEffect(() => {
    if (isPublicPage || !isSupabaseConfigured) return;

    let mounted = true;
    const startupTimeout = window.setTimeout(() => {
      if (mounted) {
        console.warn('NFC Platform: session startup timed out; showing sign-in screen.');
        setSession(null);
      }
    }, 12000);

    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.error('NFC Platform: failed to restore Supabase session:', error);
        }
        if (mounted) {
          setSession(data.session?.user ?? null);
        }
      })
      .catch((error: unknown) => {
        console.error('NFC Platform: could not initialize Supabase session:', error);
        if (mounted) setSession(null);
      })
      .finally(() => {
        window.clearTimeout(startupTimeout);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (mounted) {
        if (event === 'PASSWORD_RECOVERY') setPasswordRecovery(true);
        if (event === 'USER_UPDATED' || event === 'SIGNED_OUT') setPasswordRecovery(false);
        setSession(newSession?.user ?? null);
      }
    });

    return () => {
      mounted = false;
      window.clearTimeout(startupTimeout);
      sub.subscription.unsubscribe();
    };
  }, [isPublicPage]);

  useEffect(() => {
    if (!session) {
      setAccountType('');
      return;
    }
    let active = true;
    const resolveAccountType = async () => {
      const { data: adminMarker, error } = await supabase
        .from('platform_admins')
        .select('user_id')
        .eq('user_id', session.id)
        .maybeSingle();
      if (!active) return;
      if (!error && adminMarker) {
        setAccountType('Главный администратор');
        return;
      }
      const role = session.app_metadata?.platform_role;
      setAccountType(role === 'partner' ? 'Партнёр' : role === 'owner' ? 'Владелец' : 'Пользователь');
    };
    void resolveAccountType();
    return () => { active = false; };
  }, [session]);

  if (isPublicPage) {
    return (
      <Routes>
        <Route path="/p/:slug" element={<PublicVenuePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (!isSupabaseConfigured) {
    return <ConfigErrorScreen />;
  }

  if (session === undefined) {
    return (
      <div className="min-h-screen grid place-items-center bg-ink-50">
        <div className="flex flex-col items-center gap-3 text-ink-500" role="status" aria-live="polite">
          <div className="size-10 rounded-full border-4 border-ink-200 border-t-primary-600 animate-spin" />
          <p className="text-sm">Подключаемся к аккаунту…</p>
        </div>
      </div>
    );
  }

  if (passwordRecovery) {
    return <PasswordRecoveryPage />;
  }

  if (!session) {
    return <AuthPage />;
  }

  const displayName =
    (session.user_metadata?.full_name as string | undefined) ??
    session.email?.split('@')[0] ??
    'Владелец';

  const user = {
    name: displayName,
    email: session.email ?? '',
    accountType,
  };

  const signOut = () => supabase.auth.signOut();

  return (
    <>
      <Shell user={user} onSignOut={signOut} />
    </>
  );
}

function Shell({
  user,
  onSignOut,
}: {
  user: { name: string; email: string; accountType: string };
  onSignOut: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
      />

      <div className="lg:pl-72">
        <Routes>
          <Route path="/faq" element={<FaqPage onMenu={() => setMenuOpen(true)} onSignOut={onSignOut} accountType={user.accountType} />} />
          <Route
            path="/"
            element={
              <DashboardPage
                user={user}
                onSignOut={onSignOut}
                onMenu={() => setMenuOpen(true)}
              />
            }
          />
          <Route
            path="/users"
            element={<UsersPage onMenu={() => setMenuOpen(true)} onSignOut={onSignOut} />}
          />
          <Route
            path="/venues"
            element={
              <VenuesPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/venues/new"
            element={
              <NewVenuePage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/venues/:id/edit"
            element={
              <EditorPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/venues/:id/preview"
            element={
              <PreviewPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/templates"
            element={
              <TemplatesPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/nfc"
            element={
              <NfcPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route
            path="/landing"
            element={
              <LandingPage
                onMenu={() => setMenuOpen(true)}
                onSignOut={onSignOut}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
