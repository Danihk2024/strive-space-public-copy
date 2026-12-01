
// ====================================
// components/ui/Carousel.tsx - MAIN COMPONENT
// ====================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, MotionValue } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import type { JSX } from 'react';
import type { CarouselItem, CarouselProps, Transition } from '../../types/carousel.types';

const DRAG_BUFFER = 0;
const VELOCITY_THRESHOLD = 500;
const GAP = 16;
const SPRING_OPTIONS = { type: 'spring' as const, stiffness: 300, damping: 30 };

interface CarouselItemComponentProps {
  item: CarouselItem;
  index: number;
  itemWidth: number;
  round: boolean;
  trackItemOffset: number;
  x: MotionValue<number>;
  transition: Transition;
  theme: 'dark' | 'light';
  aspectRatio: string;
}

function CarouselItemComponent({ 
  item, 
  index, 
  itemWidth, 
  round, 
  trackItemOffset, 
  x, 
  transition,
  theme,
  aspectRatio
}: CarouselItemComponentProps) {
  const range = [-(index + 1) * trackItemOffset, -index * trackItemOffset, -(index - 1) * trackItemOffset];
  const outputRange = [90, 0, -90];
  const rotateY = useTransform(x, range, outputRange, { clamp: false });

  const imageOpacity = item.imageOpacity ?? 50;
  const textColor = theme === 'dark' ? 'text-white' : 'text-gray-900';
  //const overlayBg = theme === 'dark' ? 'bg-[#060010]' : 'bg-white';
  const iconBg = theme === 'dark' ? 'bg-[#060010]' : 'bg-gray-100';

  // Calculate height based on aspect ratio
  const getHeight = () => {
    if (round) return itemWidth;
    if (aspectRatio === '1:1') return itemWidth;
    if (aspectRatio === '16:9') return itemWidth * (9 / 16);
    if (aspectRatio === '4:3') return itemWidth * (3 / 4);
    return 'auto';
  };

  return (
    <motion.div
      key={`${item?.id ?? index}-${index}`}
      className={`relative shrink-0 flex flex-col overflow-hidden cursor-grab active:cursor-grabbing ${
        round
          ? 'items-center justify-center text-center border-0'
          : 'items-start justify-between rounded-xl border border-gray-200'
      }`}
      style={{
        width: itemWidth,
        height: getHeight(),
        rotateY: rotateY,
        ...(round && { borderRadius: '50%' })
      }}
      transition={transition}
    >
      {/* Background Image with Overlay */}
      {item.backgroundImage && (
        <>
          {/* Image Layer */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${item.backgroundImage})`,
              opacity: imageOpacity / 100
            }}
          />
          
          {/* Dark Overlay for Better Text Readability */}
          <div 
            className={`absolute inset-0 ${
              theme === 'dark' 
                ? 'bg-gradient-to-b from-black/60 to-black/80' 
                : 'bg-gradient-to-b from-white/60 to-white/80'
            }`}
          />
        </>
      )}

      {/* Fallback solid background if no image */}
      {!item.backgroundImage && (
        <div className={`absolute inset-0 ${theme === 'dark' ? 'bg-[#222]' : 'bg-gray-50'}`} />
      )}

      {/* Content */}
      <div className="relative z-10 flex flex-col h-[400px] w-full justify-between ">
        {/* Icon Section */}
        {item.icon && (
          <div className={`${round ? 'p-0 m-0' : 'p-5'}`}>
            <span className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg} shadow-md`}>
              {item.icon}
            </span>
          </div>
        )}

        {/* Text Content - Raised and More Visible */}
        <div className={`${round ? 'p-6 pb-8' : 'p-6 pb-8'} mt-auto`}>
          <h5 className={`mb-2 font-bold text-xl ${textColor} drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`}>
            {item.title}
          </h5>
          <p className={`text-base leading-relaxed ${
            theme === 'dark' ? 'text-gray-100' : 'text-gray-800'
          } drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]`}>
            {item.description}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function Carousel({
  items,
  baseWidth = 350,
  autoplay = false,
  autoplayDelay = 3000,
  pauseOnHover = true,
  loop = true,
  round = false,
  theme = 'dark',
  showDots = true,
  aspectRatio = 'auto'
}: CarouselProps): JSX.Element {
  const containerPadding = 16;
  const itemWidth = baseWidth - containerPadding * 2;
  const trackItemOffset = itemWidth + GAP;
  
  const itemsForRender = useMemo(() => {
    if (!loop) return items;
    if (items.length === 0) return [];
    return [items[items.length - 1], ...items, items[0]];
  }, [items, loop]);

  const [position, setPosition] = useState<number>(loop ? 1 : 0);
  const x = useMotionValue(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isJumping, setIsJumping] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pauseOnHover && containerRef.current) {
      const container = containerRef.current;
      const handleMouseEnter = () => setIsHovered(true);
      const handleMouseLeave = () => setIsHovered(false);
      container.addEventListener('mouseenter', handleMouseEnter);
      container.addEventListener('mouseleave', handleMouseLeave);
      return () => {
        container.removeEventListener('mouseenter', handleMouseEnter);
        container.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, [pauseOnHover]);

  useEffect(() => {
    if (!autoplay || itemsForRender.length <= 1) return undefined;
    if (pauseOnHover && isHovered) return undefined;

    const timer = setInterval(() => {
      setPosition(prev => Math.min(prev + 1, itemsForRender.length - 1));
    }, autoplayDelay);

    return () => clearInterval(timer);
  }, [autoplay, autoplayDelay, isHovered, pauseOnHover, itemsForRender.length]);

  useEffect(() => {
    const startingPosition = loop ? 1 : 0;
    setPosition(startingPosition);
    x.set(-startingPosition * trackItemOffset);
  }, [items.length, loop, trackItemOffset, x]);

  const effectiveTransition = isJumping ? { duration: 0 } : SPRING_OPTIONS;

  const handleAnimationComplete = () => {
    if (!loop || itemsForRender.length <= 1) {
      setIsAnimating(false);
      return;
    }
    const lastCloneIndex = itemsForRender.length - 1;

    if (position === lastCloneIndex) {
      setIsJumping(true);
      const target = 1;
      setPosition(target);
      x.set(-target * trackItemOffset);
      requestAnimationFrame(() => {
        setIsJumping(false);
        setIsAnimating(false);
      });
      return;
    }

    if (position === 0) {
      setIsJumping(true);
      const target = items.length;
      setPosition(target);
      x.set(-target * trackItemOffset);
      requestAnimationFrame(() => {
        setIsJumping(false);
        setIsAnimating(false);
      });
      return;
    }

    setIsAnimating(false);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
    const { offset, velocity } = info;
    const direction =
      offset.x < -DRAG_BUFFER || velocity.x < -VELOCITY_THRESHOLD
        ? 1
        : offset.x > DRAG_BUFFER || velocity.x > VELOCITY_THRESHOLD
          ? -1
          : 0;

    if (direction === 0) return;

    setPosition(prev => {
      const next = prev + direction;
      const max = itemsForRender.length - 1;
      return Math.max(0, Math.min(next, max));
    });
  };

  const dragProps = loop
    ? {}
    : {
        dragConstraints: {
          left: -trackItemOffset * Math.max(itemsForRender.length - 1, 0),
          right: 0
        }
      };

  const activeIndex =
    items.length === 0 ? 0 : loop ? (position - 1 + items.length) % items.length : Math.min(position, items.length - 1);

  const containerBg = theme === 'dark' ? 'bg-black/20' : 'bg-white/20';
  const borderColor = theme === 'dark' ? 'border-gray-700' : 'border-gray-300';
  const dotActiveColor = theme === 'dark' ? 'bg-white' : 'bg-gray-900';
  const dotInactiveColor = theme === 'dark' ? 'bg-gray-600' : 'bg-gray-400';

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden p-4 ${containerBg} backdrop-blur-sm ${
        round ? `rounded-full border ${borderColor}` : `rounded-3xl border ${borderColor}`
      }`}
      style={{
        width: `${baseWidth}px`,
        ...(round && { height: `${baseWidth}px` })
      }}
    >
      <motion.div
        className="flex"
        drag={isAnimating ? false : 'x'}
        {...dragProps}
        style={{
          width: itemWidth,
          gap: `${GAP}px`,
          perspective: 1000,
          perspectiveOrigin: `${position * trackItemOffset + itemWidth / 2}px 50%`,
          x
        }}
        onDragEnd={handleDragEnd}
        animate={{ x: -(position * trackItemOffset) }}
        transition={effectiveTransition}
        onAnimationStart={() => setIsAnimating(true)}
        onAnimationComplete={handleAnimationComplete}
      >
        {itemsForRender.map((item, index) => (
          <CarouselItemComponent
            key={`${item?.id ?? index}-${index}`}
            item={item}
            index={index}
            itemWidth={itemWidth}
            round={round}
            trackItemOffset={trackItemOffset}
            x={x}
            transition={effectiveTransition}
            theme={theme}
            aspectRatio={aspectRatio}
          />
        ))}
      </motion.div>

      {/* Dots Navigation */}
      {showDots && items.length > 1 && (
        <div className={`flex w-full justify-center ${round ? 'absolute z-20 bottom-12 left-1/2 -translate-x-1/2' : ''}`}>
          <div className="mt-4 flex gap-2">
            {items.map((_, index) => (
              <motion.button
                key={index}
                className={`h-2 w-2 rounded-full cursor-pointer transition-colors duration-150 ${
                  activeIndex === index ? dotActiveColor : dotInactiveColor
                }`}
                animate={{
                  scale: activeIndex === index ? 1.2 : 1
                }}
                onClick={() => setPosition(loop ? index + 1 : index)}
                transition={{ duration: 0.15 }}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}