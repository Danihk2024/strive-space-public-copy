
// ====================================
// types/carousel.types.ts
// ====================================
import type { ReactNode } from 'react';

export interface CarouselItem {
  title: string;
  description: string;
  id: number;
  icon?: ReactNode;
  backgroundImage?: string; // URL to background image
  imageOpacity?: number; // 0-100, default 50
}

export interface CarouselProps {
  items: CarouselItem[];
  baseWidth?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  loop?: boolean;
  round?: boolean;
  theme?: 'dark' | 'light'; // Controls text and overlay colors
  showDots?: boolean;
  aspectRatio?: '1:1' | '16:9' | '4:3' | 'auto';
}

export type Transition = {
  type?: 'spring' | 'tween' | 'inertia';
  stiffness?: number;
  damping?: number;
  duration?: number;
};