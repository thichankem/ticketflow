import { createClient } from '@supabase/supabase-js';

// No hardcoded project URL or keys: configuration comes from Vite env variables.
// When they are missing the client is null and realtime features stay disabled
// instead of connecting to a project baked into the source code.
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
        realtime: {
          params: {
            eventsPerSecond: 10,
          },
        },
      })
    : null;

if (!supabase) {
  console.warn(
    '[Supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not configured — realtime notifications are disabled.'
  );
}

export function subscribeUserNotifications(userId, channelPrefix, onInsert) {
  if (!userId || !supabase) return () => {};
  const channel = supabase
    .channel(`${channelPrefix}-${userId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` }, (payload) => {
      if (payload.new) onInsert(payload.new);
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
}

export default supabase;
