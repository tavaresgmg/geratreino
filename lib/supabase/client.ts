import { createBrowserClient } from "@supabase/ssr";
import type { Database } from '@/types/database';

// Singleton instance to prevent multiple clients
let client: ReturnType<typeof createBrowserClient<Database>> | undefined;

export function createClient() {
  // Return existing client if already created
  if (client) {
    return client;
  }

  // Create new client and store it
  client = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  return client;
}
