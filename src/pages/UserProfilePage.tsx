import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import SocialNavbar from '../components/features/profile/social/socialNavbar';
import FollowersContainer from '../components/features/profile/social/followersContainer';
import FollowingsContainer from '../components/features/profile/social/followingsContainer';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faLock } from '@fortawesome/free-solid-svg-icons';
import { getSignedUrl } from '../lib/getSignedUrl';
import  VerifiedIcon  from '../assets/verified-icon.png';
import { Cardio } from 'ldrs/react'
import 'ldrs/react/Cardio.css'
import { LinkIcon, MapPin } from 'lucide-react';
import {Helmet } from 'react-helmet-async';

interface UserProfile {
    id: string;
    first_name: string;
    last_name: string;
    username: string;
    subscription: boolean;
    bio: string | null;
    profile_picture_url: string | null;
    image_path: string | null;
    is_verified: boolean;
    is_private: boolean;
    followers_count: number;
    following_count: number;
    posts_count: number;
    account_type_id: number;
    website: string;
    location: string;
}

interface FollowStatus {
    isFollowing: boolean;
    isFollower: boolean;
    followStatus: 'pending' | 'accepted' | 'rejected' | null;
}

interface Workout {
    id: number;
    name: string;
    workout_date: string;
    start_time: string;
    end_time: string;
    notes: string;
}

function UserProfilePage() {
    const [refreshKey, setRefreshKey] = useState(0); 
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [profileImg, setProfileImg] = useState<string | null>(null);
    const [currentUserId, setCurrentUserId] = useState<string >();
    const [followStatus, setFollowStatus] = useState<FollowStatus>({
        isFollowing: false,
        isFollower: false,
        followStatus: null
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [canViewContent, setCanViewContent] = useState(false);
    const [activeTab, setActiveTab] = useState<"followers" | "following" | "posts">("posts");
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [loadingWorkouts, setLoadingWorkouts] = useState(false);

    // Wrap fetchWorkouts in useCallback to avoid dependency warnings
    const fetchWorkouts = useCallback(async () => {
        if (!userId) return;

        setLoadingWorkouts(true);
        try {
            const { data, error } = await supabase
                .from('workouts')
                .select('id, name, workout_date, start_time, end_time, notes')
                .eq('user_id', userId)
                .order('workout_date', { ascending: false })
                .limit(10);

            if (error) throw error;
            setWorkouts(data || []);
        } catch (err) {
            console.error('Error fetching workouts:', err);
        } finally {
            setLoadingWorkouts(false);
        }
    }, [userId]);

    // Wrap fetchProfile in useCallback
    const fetchProfile = useCallback(async () => {
        if (!userId) return;

        setLoading(true);
        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            setCurrentUserId(user?.id);

            // If viewing own profile, redirect to own profile page
            if (user?.id === userId) {
                navigate('/profile');
                return;
            }

            // Fetch user profile
            const { data: profileData, error: profileError } = await supabase
                .from('public_profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (profileError) throw profileError;
            setProfile(profileData);

            // Fetch profile image
            if (profileData.image_path) {
                const url = await getSignedUrl('user_images', 3600, userId);
                setProfileImg(url);
            }

            // Check follow relationship
            if (user?.id) {
                const { data: followData } = await supabase
                    .from('user_follows')
                    .select('status')
                    .eq('follower_id', user.id)
                    .eq('following_id', userId)
                    .single();

                const { data: followerData } = await supabase
                    .from('user_follows')
                    .select('status')
                    .eq('follower_id', userId)
                    .eq('following_id', user.id)
                    .eq('status', 'accepted')
                    .single();

                setFollowStatus({
                    isFollowing: !!followData,
                    isFollower: !!followerData,
                    followStatus: followData?.status || null
                });

                // Determine if can view detailed content
                const canView = !profileData.is_private || 
                               (profileData.is_private && followData?.status === 'accepted');
                setCanViewContent(canView);
            } else {
                // Not logged in, can only view public profiles
                setCanViewContent(!profileData.is_private);
            }

        } catch (err) {
            console.error('Error fetching profile:', err);
            setError(err instanceof Error ? err.message : 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    }, [userId, navigate]);

    // Initial fetch
    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // Fetch workouts when tab changes to posts
    useEffect(() => {
        if (activeTab === 'posts' && canViewContent && userId) {
            fetchWorkouts();
        }
    }, [activeTab, canViewContent, userId, fetchWorkouts]);

    const handleFollowToggle = async () => {
        if (!currentUserId || !userId) return;

        try {
            if (followStatus.isFollowing) {
                // Unfollow
               const { error: deleteError } = await supabase
                    .from('user_follows')
                    .delete()
                    .eq('follower_id', currentUserId)
                    .eq('following_id', userId);
if(deleteError) throw deleteError;
                setFollowStatus({
                    ...followStatus,
                    isFollowing: false,
                    followStatus: null
                });

                // Update can view content
                if (profile?.is_private) {
                    setCanViewContent(false);
                }
                console.log('Unfollowed user successfully');
            } else {
                // Follow (pending if private account)
                const status = profile?.is_private ? 'pending' : 'accepted';
                const { error: insertError } = await supabase
                    .from('user_follows')
                    .insert({
                        follower_id: currentUserId,
                        following_id: userId,
                        status: status
                    });
if(insertError) throw insertError;
                setFollowStatus({
                    ...followStatus,
                    isFollowing: true,
                    followStatus: status
                });

                // If account is public, can now view content
                if (!profile?.is_private) {
                    setCanViewContent(true);
                }
            }
            console.log('Followed successfully')

            // Refresh profile to update counts
            await fetchProfile();
            // Trigger re-render of followers/following components
        setRefreshKey(prev => prev + 1);
        } catch (err) {
            console.error('Follow error:', err);
        }
    };

    const getFollowButtonText = () => {
        if (followStatus.followStatus === 'pending') return 'Requested';
        if (followStatus.followStatus === 'accepted') return 'Following';
        return 'Follow';
    };

    /*if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }*/

    if (error || !profile) {
        return (
          <>
           {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 text-lg mb-4">{error || 'Profile not found'}</p>
                    <Button onClick={() => navigate(-1)}>Go Back</Button>
                </div>
            </div>
            </>
        );
    }

    return (
        <>
 {    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
            {/* Main content */}
            <main className="flex-1 max-w-5xl mx-auto w-full mt-6 p-6">
                <div className="p-6 flex items-center flex-col bg-white rounded-t-lg shadow-md pb-0 space-y-4">
                    {/* Back button */}
                    <div className="w-full">
                        <Button
                            type="button"
                            className="p-2"
                            onClick={() => navigate(-1)}
                        >
                            <FontAwesomeIcon
                                icon={faArrowLeft}
                                className="cursor-pointer"
                            />
                        </Button>
                    </div>

                   {/* Profile header */}
<div className="flex justify-between items-start w-full">
  
    <>
      <div className="flex items-center space-x-4">
        <img
          src={profileImg || profile?.image_path || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
          alt={profile?.username || 'profile'}
          className="w-32 h-32 rounded-full object-cover border-4 border-blue-100"
        />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-semibold">{profile?.first_name}</span>
            <span className="text-xl font-semibold">{profile?.last_name}</span>
            {profile?.is_verified && (
              <span title="verified ✓" className="text-white text-xs border rounded-full border-blue-400 object-contain">
                <img src={VerifiedIcon} className="w-10 h-10 rounded-full" />
              </span>
            )}
            <Button
            title="Subscription Plan"
              variant="empty"
              size="empty"
              onClick={() => navigate('/subscription-plans')}
            >
              {profile?.subscription ? (
                <span  className="bg-neutral-primary-medium border border-default-medium text-heading text-xs text-blue-600 font-medium px-1.5 py-0.5 rounded-sm">
                  Pro
                </span>
              ) : (
                <span className="bg-neutral-secondary-medium border border-default-medium text-heading text-xs font-medium px-1.5 py-0.5 rounded-sm">
                  Free
                </span>
              )}
            </Button>
            {profile?.is_private && (
              <FontAwesomeIcon icon={faLock} className="text-gray-500 text-sm ml-1" />
            )}
          </div>
          <p className="text-gray-500">@{profile?.username}</p>
          {profile?.location && <p className='text-gray-700 mt-2 max-w-md'><MapPin size={16} className='inline-block'/>{profile.location}</p>}
          {profile.website && <p className='text-blue-700 mt-2 max-w-md'><LinkIcon size={16} className='inline-block'/>{profile.website}</p>}
          {profile?.bio && <p className="text-gray-700 mt-2 max-w-md">{profile.bio}</p>}
        </div>
      </div>

      {/* Follow Button */}
      {currentUserId && currentUserId !== userId && (
        <Button
          onClick={handleFollowToggle}
          variant={followStatus.isFollowing ? 'secondary' : 'primary'}
          size="medium"
        >
          {loading ?     <Cardio size="30" stroke="4" speed="2" color="blue" />
: getFollowButtonText()}
        </Button>
      )}
    </>
 
</div>

                    {/* Social Navigation */}
                    <SocialNavbar
                        posts_count={workouts.length}
                        following_count={profile.following_count}
                        followers_count={profile.followers_count}
                        activeTab={activeTab}
                        onTabChange={setActiveTab}
                    />

                    {error && <p className="text-red-500">Error: {error}</p>}
                </div>

                {/* Content Area */}
                <div className="bg-white p-6 shadow-md rounded-b-lg">
                    {/* Debug info - Remove after testing 
                    
                    {process.env.NODE_ENV === 'development' && (
                        <div className="mb-4 p-2 bg-yellow-50 text-xs">
                            <p>Viewing Profile: {userId}</p>
                            <p>Current User: {currentUserId}</p>
                            <p>Active Tab: {activeTab}</p>
                        </div>
                    )}
                            */}

                    {/* Show content based on active tab and privacy */}
{activeTab === 'followers' && (
  <div>
    <h2 className="text-lg font-semibold mb-4">Followers</h2>
    {!canViewContent && profile?.is_private ? (
      <div className="text-center py-12">
        <FontAwesomeIcon icon={faLock} className="text-6xl text-gray-300 mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          This Account is Private
        </h3>
        <p className="text-gray-600">
          Follow this account to see their followers
        </p>
      </div>
    ) : userId ? (
      <FollowersContainer
        key={`followers-${refreshKey}`} 
        userId={userId}
        viewerId={currentUserId}
      />
    ) : (
      <p className="text-red-500">Error: User ID not found</p>
    )}
  </div>
)}

{activeTab === 'following' && (
  <div>
    <h2 className="text-lg font-semibold mb-4">Following</h2>
    {!canViewContent && profile?.is_private ? (
      <div className="text-center py-12">
        <FontAwesomeIcon icon={faLock} className="text-6xl text-gray-300 mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          This Account is Private
        </h3>
        <p className="text-gray-600">
          Follow this account to see who they follow
        </p>
      </div>
    ) : userId ? (
      <FollowingsContainer userId={userId} viewerId={currentUserId} />
    ) : (
      <p className="text-red-500">Error: User ID not found</p>
    )}
  </div>
)}

{activeTab === 'posts' && (
  <div>
    {!canViewContent && profile?.is_private ? (
      // Private account - show locked message
      <div className="text-center py-12">
        <FontAwesomeIcon icon={faLock} className="text-6xl text-gray-300 mb-4" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          This Account is Private
        </h3>
        <p className="text-gray-600">
          Follow this account to see their workouts and posts
        </p>
      </div>
    ) : (
      // Public account or following private account - show workouts
      <div>
        <h2 className="text-lg font-semibold mb-4">Recent Posts</h2>
        {loadingWorkouts ? (
          <div className="flex justify-center py-8">
            <div className="  h-8 w-8 border-b-2 ">
              <Cardio color='blue' />
            </div>
          </div>
        ) : workouts.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No posts yet</p>
        ) : (
          <div className="space-y-3">
            {workouts.map((workout) => (
              <div
                key={workout.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                onClick={() => navigate(`/app/workouts/${workout.id}`)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-lg">
                      {workout.name || 'Unnamed Workout'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(workout.workout_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  {workout.start_time && workout.end_time && (
                    <div className="text-sm text-gray-500">
                      {new Date(workout.start_time).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                      {' - '}
                      {new Date(workout.end_time).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  )}
                </div>
                {workout.notes && (
                  <p className="text-sm text-gray-600 mt-2">{workout.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    )}
  </div>
)}

                </div>
            </main>

            {/* Footer */}
            <Footer />
        </>
    );
}

export default UserProfilePage;