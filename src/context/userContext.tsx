// 1. contexts/UserContext.ts - Context + Hook + Types (NO components)
import { createContext, useContext } from 'react';

export interface UserProfile {
  first_name: string;
  last_name: string;
  profile_picture_url?: string;
}

export interface UserContextType {
  userEmail: string;
  profile: UserProfile | null;
  loading: boolean;
  userId: string | null;
  refreshProfile: () => Promise<void>;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

// Hook can stay here - it's not a component!
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

