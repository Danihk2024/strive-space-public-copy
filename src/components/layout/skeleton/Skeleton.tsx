
// Hero skeleton
export function HeroSkeleton() {
  return (
    <section className="relative w-full h-screen flex items-center">
  <div className="grid grid-cols-3 w-full h-full animate-pulse">
    {/* Text block skeleton */}
    <div className="flex flex-col col-span-1 justify-center items-start p-12 space-y-6 z-10">
      {/* Title placeholder */}
      <div className="h-10 w-2/3 bg-gray-300 rounded"></div>
      {/* Subtitle placeholder */}
      <div className="h-6 w-1/2 bg-gray-200 rounded"></div>
      {/* Buttons placeholder */}
      <div className="flex gap-4 mt-4">
        <div className="h-10 w-32 bg-gray-300 rounded"></div>
        <div className="h-10 w-32 bg-gray-300 rounded"></div>
      </div>
    </div>

    {/* Image block skeleton */}
    <div className="flex items-center justify-center col-span-2">
      <div className="w-full h-96 bg-gray-200 rounded"></div>
    </div>
  </div>
</section>
  );
}

// Card skeleton
export function SkeletonCard() {
  return (
    <div className="p-4 border rounded-lg shadow bg-white animate-pulse">
      <div className="h-4 w-32 bg-gray-300 rounded mb-4"></div>
      <div className="h-24 w-full bg-gray-200 rounded mb-4"></div>
      <div className="space-y-2">
        <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
        <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
        <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
}

// Profile skeleton
export function ProfileSkeleton() {
  return (
    <div className="flex flex-col items-center animate-pulse">
      <div className="h-24 w-24 bg-gray-300 rounded-full mb-4"></div>
      <div className="h-4 w-40 bg-gray-200 rounded mb-2"></div>
      <div className="h-3 w-64 bg-gray-200 rounded"></div>
    </div>
  );
}