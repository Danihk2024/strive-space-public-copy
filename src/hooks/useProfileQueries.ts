// src/hooks/useProfileQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabaseClient';
import { getSignedUrl } from '../lib/getSignedUrl';
import { fetchPublicProfiles } from '../lib/publicProfiles';
interface UserProfile {
  id: string;
  account_type_id?: number;
  first_name: string;
  last_name: string;
  username: string;
  DOB?: string;
  gender: string;
  weight_unit: string;
  current_weight?: number;
  height_cm?: number;
  created_at: string;
  subscription: boolean;
  profilePicUrl?: string;
  bio?: string;
  is_verified?: boolean;
  is_private?: boolean;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
  website?: string;
  location?: string;
  image_path?: string;
  subscription_plan_id?: number;
}

// Query Keys
export const profileKeys = {
  all: ['profile'] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
  profileImage: (userId: string) => ['profile-image', userId] as const,
  public: (userId: string) => ['public-profile', userId] as const,
};

/**
 * Fetch user profile data for others
 */
export const usePublicProfile = (userId?: string) =>
  useQuery({
    queryKey: profileKeys.public(userId ?? ''),
    queryFn: async () => {
      const map = await fetchPublicProfiles([userId!]);
      const p = map.get(userId!);
      if (!p) throw new Error('Profile not found');
      return p;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });
  /**
 * Fetch user profile data for yourself
 */
export const useUserProfile = (userId?: string) => {
  return useQuery({
    queryKey: profileKeys.detail(userId || ''),
    queryFn: async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError) throw userError;
      if (!user) throw new Error('No user found');

      const targetUserId = userId || user.id;

      const { data, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', targetUserId)
        .single();

      if (profileError) throw profileError;
      
      return data as UserProfile;
    },
    enabled: !!userId || true, // Always enabled if no userId specified
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Fetch signed profile image URL
 */
export const useProfileImage = (userId?: string) => {
  return useQuery({
    queryKey: profileKeys.profileImage(userId || ''),
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      const targetUserId = userId || session?.user?.id;
      
      if (!targetUserId) throw new Error('No user ID available');

      const url = await getSignedUrl('user_images', 3600, targetUserId);
      return url || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png';
    },
    enabled: !!userId || true,
    staleTime: 1000 * 60 * 50, // 50 minutes (before URL expires at 60 min)
  });
};

/**
 * Update profile mutation
 */
interface UpdateProfileData {
  first_name?: string;
  last_name?: string;
  account_type_id?:number;
  bio?: string;
  age?: number;
  DOB?: string;
  gender?: string;
  weight_unit?: string;
  is_private?: boolean;
  website?: string;
}

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: UpdateProfileData }) => {
      const { data: updated, error } = await supabase
        .from('user_profiles')
        .update(data)
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return updated as UserProfile;
    },
    onMutate: async ({ userId, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: profileKeys.detail(userId) });

      // Snapshot previous value
      const previousProfile = queryClient.getQueryData<UserProfile>(
        profileKeys.detail(userId)
      );

      // Optimistically update
      if (previousProfile) {
        queryClient.setQueryData<UserProfile>(profileKeys.detail(userId), {
          ...previousProfile,
          ...data,
        });
      }

      return { previousProfile };
    },
    onError: (err, { userId }, context) => {
      // Rollback on error
      if (context?.previousProfile) {
        queryClient.setQueryData(profileKeys.detail(userId), context.previousProfile);
      }
      console.error('Profile update failed:', err);
    },
    onSuccess: (data, { userId }) => {
      // Update cache with server data
      queryClient.setQueryData(profileKeys.detail(userId), data);
    },
    onSettled: (_data, _error, { userId }) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
    },
  });
};

/**
 * Update profile picture mutation
 */
export const useUpdateProfilePicture = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, newUrl }: { userId: string; newUrl: string }) => {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ profile_picture_url: newUrl })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data as UserProfile;
    },
    onSuccess: (_data, { userId }) => {
      // Invalidate profile image query to refetch signed URL
      queryClient.invalidateQueries({ queryKey: profileKeys.profileImage(userId) });
      queryClient.invalidateQueries({ queryKey: profileKeys.detail(userId) });
    },
  });
};