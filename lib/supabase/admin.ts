import { createClient } from '@supabase/supabase-js';

/**
 * Server-only admin Supabase client.
 * Uses SERVICE_ROLE_KEY to bypass RLS for trusted server-side operations
 * (booking webhooks, public booking page, n8n integration, etc.)
 *
 * NEVER import this from client components or expose to the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY env değişkeni eksik. .env.local dosyasını kontrol et.'
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
