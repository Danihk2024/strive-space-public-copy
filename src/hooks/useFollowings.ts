// src/hooks/useFollowings.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabaseClient';
import { fetchPublicProfiles } from '../lib/publicProfiles';


// ✅ Same pattern as useFollowers, just different query!
export function useFollowings(userId: string) {
  return useQuery({
    queryKey: ['followings', userId],
    queryFn: async () => {
      // Get list of people THIS user is following
      const { data: following, error } = await supabase
        .from('user_follows')
        .select(`
          id,
          following_id,
          status,
          created_at
        `)
        .eq('follower_id', userId)  // Note: Different from followers!
        .eq('status', 'accepted')
        .order('created_at', { ascending: false })
        .limit(100); // Limit to 100 followings for performance

      if (error) throw error;

      const rows = following ?? [];
      const profile = await fetchPublicProfiles(rows.map((f) => f.following_id));

      return rows.map((f) => ({
        ...f,
        profile: profile.get(f.following_id) ?? null,
      }));
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
      });

      
    
}

// ✅ Then in FollowingsContainer.tsx, just use:
// const { data: followings, isLoading, error } = useFollowings(userId);
// 
// That's it! Same pattern, different data!