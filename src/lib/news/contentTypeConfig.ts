// src/lib/contentTypeConfig.ts
import { Rocket, Sparkles, Calendar, Megaphone } from 'lucide-react';
import type { ContentType } from './newsHelpers';

export const CONTENT_TYPE_CONFIG: Record<
  ContentType,
  { label: string; color: string; icon: typeof Rocket }>
 = {
  release: { label: 'Release', color: '#5227FF', icon: Rocket },
  update: { label: 'Update', color: '#22d3ee', icon: Sparkles },
  event: { label: 'Event', color: '#f59e0b', icon: Calendar },
  news: { label: 'News', color: '#34d399', icon: Megaphone },
};