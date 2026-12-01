// src/hooks/useAppContent.ts
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabaseClient';
interface AppContent {
  id: string;
  type: 'release' | 'news' | 'update';
  title: string;
  body: string;
  version?: string;
  category?: string;
  published_at: string;
  is_published: boolean;
}
export const useAppContent = (type?: 'release' | 'news' | 'update') => {
  return useQuery({
    queryKey: ['app-content', type],
    queryFn: async () => {
      let query = supabase
        .from('app_content')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (type) query = query.eq('type', type);

      const { data, error } = await query;
      if (error) throw error;
      return data as AppContent[];
    },
    staleTime: 1000 * 60 * 10,
  });
};