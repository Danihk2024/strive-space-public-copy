// 2. contexts/UserProvider.tsx - ONLY the component
import  { useState, useEffect } from 'react';
import type {ReactNode} from 'react';
import { supabase } from '../lib/supabaseClient';
import { UserContext } from './userContext';
import type { UserProfile } from './userContext';

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [userEmail, setUserEmail] = useState<string>('');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        setUserEmail(user.email || '');
        setUserId(user.id);

        const { data: profileData } = await supabase
          .from('public_profiles')
          .select('first_name, last_name, image_path')
          .eq('id', user.id)
          .single();

        if (profileData) {
          setProfile(profileData);
        }
      }
    } catch (err) {
      console.error('Error loading user profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserProfile();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserEmail(session.user.email || '');
        setUserId(session.user.id);
        loadUserProfile();
      } else {
        setUserEmail('');
        setUserId(null);
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <UserContext.Provider 
      value={{ 
        userEmail, 
        profile, 
        loading, 
        userId,
        refreshProfile: loadUserProfile 
      }}
    >
      {children}
    </UserContext.Provider>
  );
};