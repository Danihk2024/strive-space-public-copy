import { supabase } from './supabaseClient';

export const sendWelcomeEmail = async (userId: string, userName: string, userEmail: string) => {
  try {
    console.log(
      "welcome email would be sent to:", userEmail, "for user:", userName, "(ID:", userId
    )
    // Call a Supabase Edge Function (you'd need to create this)
    const { error } = await supabase.functions.invoke('send-welcome-email', {
      body: {
        to: userEmail,
        name: userName,
        userId: userId
      }
    });

    if (error) throw error;
    console.log('Welcome email sent successfully');
  } catch (err) {
    console.error('Failed to send welcome email:', err);
  }
};