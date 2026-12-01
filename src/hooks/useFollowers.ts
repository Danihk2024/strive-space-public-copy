// src/hooks/useFollowers.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabaseClient';
import { fetchPublicProfiles } from '../lib/publicProfiles';

export function useFollowers(userId: string) {
  return useQuery({
    queryKey: ['followers', userId],
    queryFn: async () => {
      // 1. Fetch the follow rows
      const { data: follows, error } = await supabase
        .from('user_follows')
        .select('id, follower_id, status, created_at')
        .eq('following_id', userId)
        .eq('status', 'accepted')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      // 2. Fetch the profiles for those follower ids and attach them
      const rows = follows ?? [];
      const profiles = await fetchPublicProfiles(rows.map((f) => f.follower_id));

      return rows.map((f) => ({
        ...f,
        profile: profiles.get(f.follower_id) ?? null,
      }));
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });
}