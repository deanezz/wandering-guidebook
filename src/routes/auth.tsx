import { createFileRoute, redirect } from '@tanstack/react-router';
import { useState } from 'react';
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { Button } from '@/components/ui/button';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/auth')({
  ssr: false,
  validateSearch: (search): { next?: AfterSignIn } => {
    const next = readNext(search['next']);
    return next ? { next } : {};
  },
  beforeLoad: async ({ search }) => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const wanted = search.next ?? readNext(sessionStorage.getItem(AFTER_SIGN_IN));
      sessionStorage.removeItem(AFTER_SIGN_IN);
      throw redirect({ to: wanted ? NEXT_PAGE[wanted] : '/account' });
    }
  },
  head: () => ({
    ...pageMeta('Sign in', 'Sign in to save places, organise your trips and manage your Elsewhere account.'),
    meta: [...pageMeta('Sign in', 'Sign in to your Elsewhere account.').meta, { name: 'robots', content: 'noindex' }],
  }),
  component: Auth,
});

const AFTER_SIGN_IN = 'after-sign-in';
const NEXT_PAGE = { membership: '/membership', saved: '/saved', account: '/account', checkout: '/membership', trips: '/trips', flights: '/flights' } as const;
type AfterSignIn = keyof typeof NEXT_PAGE;
const readNext = (value: unknown): AfterSignIn | undefined => (Object.keys(NEXT_PAGE) as AfterSignIn[]).find((key) => key === value);

function Auth() {
  const { next } = Route.useSearch();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = Route.useNavigate();

  async function login(provider: 'google' | 'lovable') {
    setBusy(true);
    setError('');
    if (next) sessionStorage.setItem(AFTER_SIGN_IN, next);
    else sessionStorage.removeItem(AFTER_SIGN_IN);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) {
        setError('Sign-in could not be completed. Please try again.');
        return;
      }
      if (!result.redirected) await navigate({ to: next ? NEXT_PAGE[next] : '/account' });
    } catch {
      setError('Sign-in could not be completed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="eyebrow">{next === 'flights' ? 'Flights' : next === 'trips' ? 'Shared trips' : next === 'saved' ? 'Your saved places' : 'Your Elsewhere account'}</div>
      <h1>Sign in to<br />continue exploring.</h1>
      <p>{next === 'flights' ? 'Sign in to search and manage your flight plans.' : next === 'trips' ? 'Sign in to create a shared trip or join your companions.' : next === 'saved' ? 'Sign in to keep your saved destinations and recommendations together.' : 'Save places, organise trips and keep your travel plans together.'}</p>
      <div className="auth-buttons">
        <Button variant="outline" className="google-button" disabled={busy} onClick={() => login('google')}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
          Continue with Google
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => login('lovable')}><LovableMark />Continue with Lovable</Button>
      </div>
      {error && <p role="alert" className="editor-error">{error}</p>}
      <p className="auth-note">Reading published stories and guides is free and does not require an account.</p>
    </main>
  );
}
