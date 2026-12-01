import { useNavigate } from 'react-router-dom';
import { useFollowings } from '../../../../hooks/useFollowings';
import { useMemo } from 'react';
import { Cardio } from 'ldrs/react'
import 'ldrs/react/Cardio.css'




interface FollowingsProps {
    userId: string;
    viewerId?: string;
}

function FollowersContainer({ userId, viewerId }: FollowingsProps) {
    const navigate = useNavigate();
 const { data: followings, isLoading, error } = useFollowings(userId);

    
    // ✅ Simple logic to separate viewer from others
      const { viewer, others } = useMemo(() => {
        if (!followings) return { viewer: null, others: [] };
    
        const viewer = followings.find(f => f.following_id === viewerId);
        const others = followings.filter(f => f.following_id !== viewerId);
    
        return { viewer, others };
      }, [followings, viewerId]);
    
// ✅ Loading state
  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="">
          <Cardio
  size="100"
  stroke="4"
  speed="2"
  color="blue" 
/></div>
      </div>
    );
  }

  // ✅ Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error.message}
      </div>
    );
  }

  // ✅ Empty state
  if (!followings || followings.length === 0) {
    return (
      <div className="text-center p-8 text-gray-500">
        No followers yet
      </div>
    );
  }
      



    

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
            </div>
        );
    }

    if (followings.length === 0) {
        return (
            <div className="text-center p-8 text-gray-500">
                No followers yet
            </div>
        );
    }

    return (
        <div className="space-y-2">
      {/* Show viewer first if exists */}
      {viewer && (
        <div
          key={viewer.id}
          className="flex items-center gap-3 p-3 bg-white rounded-lg border hover:shadow-md transition cursor-pointer"
          onClick={() => navigate(`/profile/${viewer.following_id}`)}
        >
          <img
            src={viewer.profile?.image_path || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
            alt={viewer.profile?.username || 'User'}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <p className="font-medium">
              {viewer.profile?.first_name || 'Unknown'}{' '}
              {viewer.profile?.last_name || 'User'}
            </p>
            <p className="text-sm text-gray-500">
              @{viewer.profile?.username || 'unknown'}
            </p>
          </div>
        </div>
      )}

      {/* Show other followers */}
      {others.map((follow) => (
        <div
          key={follow.id}
          className="flex items-center gap-3 p-3 bg-white rounded-lg border hover:shadow-md transition cursor-pointer"
          onClick={() => navigate(`/profile/${follow.following_id}`)}
        >
          <img
            src={follow.profile?.image_path || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
            alt={follow.profile?.username || 'User'}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <p className="font-medium">
              {follow.profile?.first_name || 'Unknown'}{' '}
              {follow.profile?.last_name || 'User'}
            </p>
            <p className="text-sm text-gray-500">
              @{follow.profile?.username || 'unknown'}
            </p>
          </div>
        </div>
      ))}
    </div>
    );
}

export default FollowersContainer;