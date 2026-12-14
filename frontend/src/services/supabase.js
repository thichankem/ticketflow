let supabaseClientPromise = null;

async function getSupabaseClient() {
  const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return null;

  if (!supabaseClientPromise) {
    supabaseClientPromise = import('@supabase/supabase-js')
      .then(({ createClient }) =>
        createClient(supabaseUrl, supabaseAnonKey, {
          realtime: {
            params: {
              eventsPerSecond: 10,
            },
          },
        })
      )
      .catch(() => {
        supabaseClientPromise = null;
        return null;
      });
  }
  return supabaseClientPromise;
}

export function subscribeUserNotifications(userId, channelPrefix, onInsert) {
  if (!userId || typeof onInsert !== 'function') return () => {};
  const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return () => {};

  let disposed = false;
  let activeChannel = null;
  let activeClient = null;

  getSupabaseClient().then((client) => {
    if (disposed || !client) return;
    activeClient = client;
    activeChannel = client
      .channel(`${channelPrefix}-${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => onInsert(payload.new)
      )
      .subscribe();
  });

  return () => {
    disposed = true;
    if (activeClient && activeChannel) {
      activeClient.removeChannel(activeChannel);
    }
  };
}
