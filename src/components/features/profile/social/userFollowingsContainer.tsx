//import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cardio } from 'ldrs/react'
import 'ldrs/react/Cardio.css'
import { useFollowers } from '../../../../hooks/useFollowers';


interface FollowersProps {
    userId: string;
}

function UserFollowingsContainer({ userId }: FollowersProps) {
    const navigate = useNavigate();
    const { data: followers, isLoading, error } = useFollowers(userId);
    //idk
   /* const { viewer, others } = useMemo(() => {
        if (!followers) return { viewer: null, others: [] };

        const viewer = followers.find(f => f.follower_id === userId);
        const others = followers.filter(f => f.follower_id !== userId);

        return { viewer, others };
    }, [followers, userId]);*/


  

    if (isLoading) {
        return (
            <div className="flex justify-center p-8">
                <div className="">
                    <Cardio
  size="100"
  stroke="4"
  speed="2"
  color="blue" 
/>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error.message}
            </div>
        );
    }

    if (!followers || followers.length === 0) {
        return (
            <div className="text-center p-8 text-gray-500">
                No followers yet
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {followers.map((follow) => (
                <div 
                    key={follow.id} 
                    className="flex items-center gap-3 p-3 bg-white rounded-lg border hover:shadow-md transition cursor-pointer"
                    onClick={() => navigate(`/app/profile/${follow.follower_id}`)}
                >
                    <img
                        src={follow.profile?.image_path || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
                        alt={follow.profile?.username || 'User'}
                        className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                        <p className="font-medium">
                            {follow.profile?.first_name || 'Unknown'} {follow.profile?.last_name || 'User'}
                        </p>
                        <p className="text-sm text-gray-500">
                            @{follow.profile?.username || 'unknown'}
                        </p>
                    </div>
                    <button 
                        className="px-4 py-2 text-sm bg-blue-500 text-white hover:bg-blue-600 rounded-lg"
                        onClick={(e) => {
                            e.stopPropagation();
                            // TODO: Implement follow back logic
                        }}
                    >
                        Follow Back
                    </button>
                </div>
            ))}
        </div>
    );
}

export default UserFollowingsContainer;