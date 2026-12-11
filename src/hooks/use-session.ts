import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
// Browser-only view of who is signed in; `ready` is false until the session has been read.
export function useSession() {
  const [state, setState] = useState<{ user: User | null; ready: boolean }>({ user: null, ready: false });
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => { if (active) setState({ user: data.session?.user ?? null, ready: true }); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setState({ user: session?.user ?? null, ready: true }));
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return state;
}
