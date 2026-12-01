// src/utils/getSignedUrl.ts
import { supabase } from "../lib/supabaseClient";

/**
 * Fetches a signed URL for a file in a private Supabase bucket.
 * @param bucket - The bucket name (e.g. "avatars")
 * @param path - The file path inside the bucket (e.g. "user123/profile.png")
 * @param expiresIn - Expiry time in seconds (default 60)
 */
export async function getSignedUrl(
  bucket: string,
  expiresIn: number = 3600,
  userId: string
): Promise<string | null> {
    const { data:profileData, error:profileError } = await supabase
  .from("public_profiles")
  .select("image_path")
  .eq("id", userId)
  .single();
if (profileError || !profileData?.image_path) {
    console.error("Error fetching image path:", profileError?.message);
    return null;
  }


    const path = `${profileData?.image_path}`;
  const { data: signedData, error: signedError } = await supabase
    .storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (signedError) {
    console.error("Error creating signed URL:", signedError.message);
    return null;
  }

  return signedData?.signedUrl ?? null;
}