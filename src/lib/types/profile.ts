// src/types/profile.ts
export interface UserProfile {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  bio?: string;
  website?: string;
  location?: string;
  gender?: string;
  age: number;
  current_weight?: number;
  height_cm?: number;
  is_verified: boolean;
  is_private: boolean;
  profile_picture_url?: string;
  image_path?: string;
  account_type_id?: number;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileInput {
  first_name?: string;
  last_name?: string;
  bio?: string;
  username?: string;
  location?: string;
  website?: string;
  current_weight?: number;
  height_cm?: number;
  gender?: string;
  is_private?: boolean;
}

export interface UpdateProfileResult {
  success: boolean;
  data?: UserProfile;
  error?: string;
  requiresApproval?: boolean; // For username changes on verified accounts
}