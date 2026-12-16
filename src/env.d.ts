/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_SUPABASE_URL?: string;
  readonly PUBLIC_SUPABASE_ANON_KEY?: string;
  readonly SUPABASE_SERVICE_ROLE_KEY?: string;
  readonly PUBLIC_WHATSAPP_NUMBER?: string;
  readonly PUBLIC_INSTAGRAM_USER?: string;
  readonly PUBLIC_CONTACT_EMAIL?: string;
  readonly RESEND_API_KEY?: string;
  readonly CONTACT_NOTIFY_TO?: string;
  readonly CONTACT_NOTIFY_FROM?: string;
  readonly IP_HASH_SALT?: string;
  readonly PUBLIC_GA4_ID?: string;
  readonly PUBLIC_GSC_VERIFICATION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    user: import('@supabase/supabase-js').User | null;
    supabase: import('@supabase/supabase-js').SupabaseClient<import('./lib/database.types').Database> | null;
  }
}
