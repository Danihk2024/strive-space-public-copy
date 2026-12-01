import { supabase } from './supabaseClient';

export interface PublicProfile {
  id: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  image_path: string | null;
  bio: string | null;
  is_verified: boolean | null;
  is_private: boolean | null;
  plan_name: string | null;
  followers_count: number | null;
  following_count: number | null;
  posts_count: number | null;
  website: string | null;
  location: string | null;
  created_at: string | null;
}

export type PublicProfileWithAvatar = PublicProfile & { avatar_url: string | null };

export async function fetchPublicProfiles(
  ids: string[]
): Promise<Map<string, PublicProfileWithAvatar>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();

  const { data, error } = await supabase
    .from('public_profiles')
    .select('*')
    .in('id', unique);
  if (error) throw error;

  const profiles = (data ?? []) as PublicProfile[];

  // One batch call for all avatars
  const paths = profiles.map(p => p.image_path).filter((p): p is string => !!p);
  const urlByPath = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed, error: signError } = await supabase.storage
      .from('user_images')
      .createSignedUrls(paths, 3600);
    if (signError) console.error('Signed URL error:', signError.message);
    signed?.forEach(s => {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    });
  }

  return new Map(
    profiles.map(p => [
      p.id,
      { ...p, avatar_url: p.image_path ? urlByPath.get(p.image_path) ?? null : null },
    ])
  );
}