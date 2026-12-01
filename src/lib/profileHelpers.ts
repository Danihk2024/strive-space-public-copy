// src/lib/profileHelpers.ts
import { supabase } from './supabaseClient';
import { validateUsername, checkUsernameAvailability } from './validation';
import type { UpdateProfileInput, UpdateProfileResult } from './types/profile';

/**
 * Update user profile with verification checks
 */
export async function updateUserProfile(
  userId: string,
  updates: UpdateProfileInput
): Promise<UpdateProfileResult> {
  try {
    // Get current profile
    const { data: currentProfile, error: fetchError } = await supabase
      .from('public_profiles')
      .select('username, is_verified, first_name, last_name')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;

    let usernameChangeRequested = false;
    const updatesToApply = { ...updates };

    // ✅ SPECIAL HANDLING: Username change for verified accounts
    if (updates.username && updates.username !== currentProfile.username) {
      // Validate new username
      const validation = validateUsername(updates.username);
      if (!validation.valid) {
        return {
          success: false,
          error: validation.error || 'Invalid username',
        };
      }

      // Check availability
      const isAvailable = await checkUsernameAvailability(updates.username);
      if (!isAvailable) {
        return {
          success: false,
          error: 'Username is already taken',
        };
      }

      // ⚠️ If verified account, create request instead of updating
      if (currentProfile.is_verified) {
        usernameChangeRequested = true;
        
        // Create username change request
        const { data: request, error: requestError } = await supabase
          .from('username_change_requests')
          .insert({
            user_id: userId,
            old_username: currentProfile.username,
            new_username: updates.username,
            status: 'pending',
          })
          .select()
          .single();

        if (requestError) throw requestError;

        // ✅ Create notification for ALL admins
        await createAdminNotification({
          type: 'approval',
          referenceType: 'username_change',
          referenceId: request.id,
          actorId: userId,
          content: `${currentProfile.first_name} ${currentProfile.last_name} requested to change username from @${currentProfile.username} to @${updates.username}`,
        });

        // Remove username from updates (don't update it yet)
        delete updatesToApply.username;
      }
    }

    // ✅ Apply all OTHER updates immediately
    if (Object.keys(updatesToApply).length > 0) {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({
          ...updatesToApply,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) {
        if (error.message.includes('duplicate key')) {
          throw new Error('Username is already taken');
        }
        throw error;
      }

      if (usernameChangeRequested) {
        return {
          success: true,
          requiresApproval: true,
          data,
          error: 'Profile updated! Username change request submitted for admin approval.',
        };
      }

      return {
        success: true,
        data,
      };
    }

    // Only username was being updated
    if (usernameChangeRequested) {
      return {
        success: true,
        requiresApproval: true,
        error: 'Username change request submitted for admin approval.',
      };
    }

    return {
      success: true,
    };
  } catch (err) {
    console.error('Error updating profile:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to update profile',
    };
  }
}

// src/lib/profileHelpers.ts - DEBUGGED VERSION

/**
 * Get pending username change requests (for admins)
 * WITH DETAILED LOGGING AND ERROR HANDLING
 */
export async function getPendingUsernameChangeRequests(): Promise<{
  data: Array<{
    id: number;
    user_id: string;
    old_username: string;
    new_username: string;
    created_at: string;
    user_name: string;
    user_email: string;
  }>;
  error: string | null;
}> {
  try {
    console.log('🔍 Step 1: Fetching pending username change requests...');
    
    // Step 1: Get pending username change requests
    const { data: requests, error: requestsError } = await supabase
      .from('username_change_requests')
      .select('id, user_id, old_username, new_username, created_at, status')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    console.log('📊 Requests query result:', { 
      requests, 
      requestsError,
      count: requests?.length 
    });

    if (requestsError) {
      console.error('❌ Error fetching requests:', requestsError);
      throw requestsError;
    }

    if (!requests || requests.length === 0) {
      console.log('ℹ️ No pending requests found');
      return { data: [], error: null };
    }

    console.log(`✅ Found ${requests.length} pending request(s)`);

    // Step 2: Get user profile data for all user_ids
    const userIds = requests.map(r => r.user_id);
    console.log('🔍 Step 2: Fetching user profiles for IDs:', userIds);
    
    const { data: profiles, error: profilesError } = await supabase
      .from('public_profiles')
      .select('id, first_name, last_name')
      .in('id', userIds);

    console.log('📊 Profiles query result:', { 
      profiles, 
      profilesError,
      count: profiles?.length 
    });

    if (profilesError) {
      console.error('❌ Error fetching profiles:', profilesError);
      throw profilesError;
    }

    // Create a map for quick lookup
    const profileMap = new Map(
      profiles?.map(p => [p.id, `${p.first_name} ${p.last_name}`]) || []
    );

    console.log('👤 Profile map created:', Array.from(profileMap.entries()));

    // Step 3: Try to get user emails
    console.log('🔍 Step 3: Fetching user emails from auth...');
    let emailMap = new Map<string, string>();
    
    try {
      // This might fail if admin privileges aren't set up
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError) {
        console.warn('⚠️ Auth admin API error (might not have privileges):', authError);
        // Continue without emails rather than failing
      } else if (authData?.users) {
        console.log('✅ Auth users fetched:', authData.users.length);
        emailMap = new Map(
          authData.users.map(u => [u.id, u.email || 'No email'])
        );
      }
    } catch (authErr) {
      console.warn('⚠️ Could not fetch auth users (continuing without emails):', authErr);
      // Continue execution - we'll use 'Email not available' as fallback
    }

    console.log('📧 Email map created:', Array.from(emailMap.entries()));

    // Step 4: Combine all data
    console.log('🔍 Step 4: Combining data...');
    const formatted = requests.map(request => {
      const userName = profileMap.get(request.user_id) || 'Unknown User';
      const userEmail = emailMap.get(request.user_id) || 'Email not available';
      
      console.log(`  Request ${request.id}: ${userName} (${userEmail})`);
      
      return {
        id: request.id,
        user_id: request.user_id,
        old_username: request.old_username,
        new_username: request.new_username,
        created_at: request.created_at,
        user_name: userName,
        user_email: userEmail,
      };
    });

    console.log('✅ Final formatted data:', formatted);

    return { data: formatted, error: null };
  } catch (err) {
    console.error('❌ CRITICAL ERROR in getPendingUsernameChangeRequests:', err);
    return {
      data: [],
      error: err instanceof Error ? err.message : 'Failed to fetch requests',
    };
  }
}
/**
 * Approve username change request
 */
export async function approveUsernameChange(
  requestId: number,
  adminId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get request details
    const { data: request, error: fetchError } = await supabase
      .from('username_change_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError) throw fetchError;
    if (!request) throw new Error('Request not found');

    // Check if username is still available
    const isAvailable = await checkUsernameAvailability(request.new_username);
    if (!isAvailable) {
      return {
        success: false,
        error: 'Username is no longer available',
      };
    }

    // ✅ Update username in user_profiles
    const { error: updateError } = await supabase
      .from('user_profiles')
      .update({ 
        username: request.new_username,
        updated_at: new Date().toISOString(),
      })
      .eq('id', request.user_id);

    if (updateError) throw updateError;

    // ✅ Mark request as approved
    const { error: approveError } = await supabase
      .from('username_change_requests')
      .update({
        status: 'approved',
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', requestId);

    if (approveError) throw approveError;

    // ✅ Notify the user
    await supabase.from('notifications').insert({
      user_id: request.user_id,
      actor_id: adminId,
      notification_type: 'approval',
      reference_type: 'username_change',
      reference_id: requestId,
      content: `Your username has been changed from @${request.old_username} to @${request.new_username}`,
      is_read: false,
    });

    return { success: true };
  } catch (err) {
    console.error('Error approving request:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to approve request',
    };
  }
}

/**
 * Reject username change request
 */
export async function rejectUsernameChange(
  requestId: number,
  adminId: string,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get request details
    const { data: request, error: fetchError } = await supabase
      .from('username_change_requests')
      .select('*')
      .eq('id', requestId)
      .single();

    if (fetchError) throw fetchError;
    if (!request) throw new Error('Request not found');

    // Mark request as rejected
    const { error: rejectError } = await supabase
      .from('username_change_requests')
      .update({
        status: 'rejected',
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
        rejection_reason: reason,
      })
      .eq('id', requestId);

    if (rejectError) throw rejectError;

    // Notify the user
    await supabase.from('notifications').insert({
      user_id: request.user_id,
      actor_id: adminId,
      notification_type: 'approval',
      reference_type: 'username_change',
      reference_id: requestId,
      content: `Your username change request (@${request.old_username} → @${request.new_username}) was declined${reason ? `: ${reason}` : ''}`,
      is_read: false,
    });

    return { success: true };
  } catch (err) {
    console.error('Error rejecting request:', err);
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to reject request',
    };
  }
}

/**
 * Create notification for all admins
 */
async function createAdminNotification(notification: {
  type: 'approval';
  referenceType: 'username_change';
  referenceId: number;
  actorId: string;
  content: string;
}): Promise<void> {
  try {
    // Get all admin user IDs (account_type_id = 6)
    const { data: admins, error } = await supabase
      .from('public_profiles')
      .select('id')
      .eq('account_type_id', 6);

    if (error) throw error;

    if (admins && admins.length > 0) {
      // Create notifications for all admins
      const notifications = admins.map(admin => ({
        user_id: admin.id,
        actor_id: notification.actorId,
        notification_type: notification.type,
        reference_type: notification.referenceType,
        reference_id: notification.referenceId,
        content: notification.content,
        is_read: false,
      }));

      await supabase.from('notifications').insert(notifications);
    }
  } catch (err) {
    console.error('Error creating admin notification:', err);
  }
}

/**
 * Check user's pending username change status
 */
export async function checkUsernameChangeStatus(userId: string): Promise<{
  hasPendingRequest: boolean;
  requestData?: {
    id: number;
    old_username: string;
    new_username: string;
    status: string;
    created_at: string;
  };
}> {
  const { data, error } = await supabase
    .from('username_change_requests')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error checking username change status:', error);
    return { hasPendingRequest: false };
  }

  return {
    hasPendingRequest: !!data,
    requestData: data || undefined,
  };
}