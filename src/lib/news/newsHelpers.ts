// src/lib/newsHelpers.ts
import { supabase } from '../supabaseClient';

export const NEWS_PAGE_SIZE = 6;

export type ContentType = 'news' | 'event' | 'update' | 'release';

export interface AppContentItem {
  id: string;
  type: ContentType;
  title: string;
  body: string;
  version: string | null;
  status: string | null;
  category: string | null;
  image_url: string | null;
  published_at: string;
  is_published: boolean;
}

export interface PaginatedContent {
  items: AppContentItem[];
  totalCount: number;
  totalPages: number;
  error: string | null;
}

/**
 * Fetch a page of published news/event/update/release content.
 * Pagination is fully driven by the row count — no hardcoded page logic.
 */
export async function getPublishedContent(
  page: number,
  pageSize: number = NEWS_PAGE_SIZE
): Promise<PaginatedContent> {
  try {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from('app_content')
      .select('*', { count: 'exact' })
      .in('type', ['news', 'event', 'update', 'release'])
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .range(from, to);

    if (error) throw error;

    const totalCount = count ?? 0;

    return {
      items: (data || []) as AppContentItem[],
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
      error: null,
    };
  } catch (err) {
    console.error('Error fetching app content:', err);
    return {
      items: [],
      totalCount: 0,
      totalPages: 1,
      error: err instanceof Error ? err.message : 'Failed to load news',
    };
  }
}
export async function getContentById(id: string): Promise<{
  data: AppContentItem | null;
  error: string | null;
}> {
  try {
    const { data, error } = await supabase
      .from('app_content')
      .select('*')
      .eq('id', id)
      .eq('is_published', true)
      .single();

    if (error) throw error;
    return { data: data as AppContentItem, error: null };
  } catch (err) {
    console.error('Error fetching article:', err);
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Article not found',
    };
  }
}