// Server-only client for public journal reads.
// The caller must keep every query constrained to published rows and select only
// fields intended for public display. Never import this module into browser code.
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { Database } from '@/integrations/supabase/types';
import type { SupabaseClient } from '@supabase/supabase-js';

export function publicClient(): SupabaseClient<Database> {
  return supabaseAdmin;
}
