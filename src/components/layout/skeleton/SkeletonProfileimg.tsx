// src/components/ProfileCardSkeleton.tsx

export function ProfileCardSkeleton ()  {
  return (
    <>
      <div className="flex items-center gap-4 mb-3 w-full">
        {/* Profile picture skeleton */}
        <div className="w-16 h-16 bg-gray-200 rounded-full"></div>

        {/* Name + username skeleton */}
        <div className="flex flex-col gap-2">
          <div className="w-40 h-6 bg-gray-200 rounded"></div>
          <div className="w-24 h-4 bg-gray-200 rounded"></div>
        </div>

        {/* Verified badge skeleton */}
        <div className="w-10 h-10 bg-gray-200 rounded-full ml-auto"></div>
      </div>

      {/* Subscription badge skeleton */}
      <div className="w-16 h-5 bg-gray-200 rounded mb-4"></div>

      {/* Stats skeleton */}
      <div className="flex gap-5">
        <div className="w-20 h-5 bg-gray-200 rounded"></div>
        <div className="w-20 h-5 bg-gray-200 rounded"></div>
        <div className="w-20 h-5 bg-gray-200 rounded"></div>
      </div>

      {/* Bio skeleton */}
      <div className="mt-4 w-full h-4 bg-gray-200 rounded"></div>
      <div className="mt-2 w-3/4 h-4 bg-gray-200 rounded"></div>
</>
  );
};

export default ProfileCardSkeleton;