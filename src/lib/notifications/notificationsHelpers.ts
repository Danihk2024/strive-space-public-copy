// src/lib/notificationsHelpers.ts
import { supabase } from "../supabaseClient";

export interface Notifications {
    id: string;
    user_id?: string;
    actor_id?: string;
    reference_id?: number;
    notification_type?: string;
    reference_type?: string;
    is_read?: boolean;
    content?: string;
    created_at?: string;
}

export async function getNotifications(userId: string): Promise<Notifications[]> {
    try {
        const { data, error } = await supabase
            .from("notifications")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false }); // ✅ Show newest first

        if (error) throw error;
        return data || [];
    } catch (err) {
        console.error('Error fetching notifications:', err);
        return [];
    }
}
// notificationsHelpers.ts 
export async function markNotificationRead(notificationId: number | string)
 {
     const { data, error } = await supabase 
     .from("notifications") 
     .update({ is_read: true }) 
     .eq("id", notificationId); 
     if (error) throw error; 
     return data; 
    }