// src/hooks/useNewsQueries.ts
import { useQuery } from '@tanstack/react-query';
import { getPublishedContent,getContentById, NEWS_PAGE_SIZE } from '../lib/news/newsHelpers';

export const newsKeys = {
  all: ['news'] as const,
  page: (page: number) => [...newsKeys.all, page] as const,
};

export const useNewsPage = (page: number) => {
  return useQuery({
    queryKey: newsKeys.page(page),
    queryFn: () => getPublishedContent(page, NEWS_PAGE_SIZE),
    staleTime: 1000 * 60 * 5,
  });
};
export const useNewsArticle = (id: string | undefined) => {
  return useQuery({
    queryKey: [...newsKeys.all, 'article', id],
    queryFn: () => getContentById(id as string),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};