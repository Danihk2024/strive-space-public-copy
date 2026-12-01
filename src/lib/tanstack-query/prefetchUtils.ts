// src/lib/prefetchUtils.ts
import { queryClient } from './queryClient';
import { profileKeys } from '../../hooks/useProfileQueries';
import { supabase } from '../supabaseClient';
import { getSignedUrl } from '../getSignedUrl';

/**
 * Prefetch user profile data on app initialization
 * This improves perceived performance by loading data before user navigates
 */
export const prefetchUserProfile = async (userId: string) => {
  await queryClient.prefetchQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Prefetch profile image
 */
export const prefetchProfileImage = async (userId: string) => {
  await queryClient.prefetchQuery({
    queryKey: profileKeys.profileImage(userId),
    queryFn: async () => {
      const url = await getSignedUrl('user_images', 3600, userId);
      return url || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png';
    },
    staleTime: 1000 * 60 * 50,
  });
};

/**
 * Prefetch all user-related data
 */
export const prefetchUserData = async (userId: string) => {
  await Promise.all([
    prefetchUserProfile(userId),
    prefetchProfileImage(userId),
  ]);
};