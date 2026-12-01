/**
 * Validate username
 * - 3-20 characters
 * - Only letters, numbers, dots, underscores, hyphens
 * - Cannot start or end with special chars
 * - No consecutive special chars
 */
export const validateUsername = (username: string): { valid: boolean; error?: string } => {
  // Length check
  if (username.length < 3) {
    return { valid: false, error: 'Username must be at least 3 characters' };
  }
  if (username.length > 20) {
    return { valid: false, error: 'Username must be at most 20 characters' };
  }

  // Character check (only letters, numbers, -, _, .)
  const validCharsRegex = /^[a-zA-Z0-9._-]+$/;
  if (!validCharsRegex.test(username)) {
    return { valid: false, error: 'Username can only contain letters, numbers, dots, underscores, and hyphens' };
  }

  // Cannot start or end with special characters
  if (/^[._-]|[._-]$/.test(username)) {
    return { valid: false, error: 'Username cannot start or end with special characters' };
  }

  // No consecutive special characters
  if (/[._-]{2,}/.test(username)) {
    return { valid: false, error: 'Username cannot have consecutive special characters' };
  }

  // Cannot be all numbers
  if (/^\d+$/.test(username)) {
    return { valid: false, error: 'Username cannot be only numbers' };
  }

  return { valid: true };
};

/**
 * Check if username is available
 */
export const checkUsernameAvailability = async (username: string): Promise<boolean> => {
  const { supabase } = await import('./supabaseClient');
  
  const { data, error } = await supabase
    .from('user_profiles')
    .select('username')
    .eq('username', username.toLowerCase())
    .maybeSingle();

  if (error) {
    console.error('Error checking username:', error);
    return false;
  }

  return data === null; // Available if no data returned
};

/**
 * Sanitize name inputs (remove potentially harmful characters)
 */
export const sanitizeName = (name: string): string => {
  // Remove anything that's not letters, spaces, hyphens, or apostrophes
  return name.replace(/[^a-zA-Z\s'-]/g, '').trim();
};