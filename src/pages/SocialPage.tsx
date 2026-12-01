//import AppNavbar from "../components/layout/AppNavbar";
import FollowingsContainer from "../components/features/profile/social/followingsContainer";
import { supabase } from "../lib/supabaseClient";
import { useEffect, useState } from "react";
import FollowersContainer from "../components/features/profile/social/followersContainer";
import SocialNavbar from "../components/features/profile/social/socialNavbar";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import Button from "../components/ui/Button";
import Footer from "../components/layout/Footer";
import { useNavigate, useParams } from "react-router-dom";
import { getSignedUrl } from "../lib/getSignedUrl";
import { Cardio } from 'ldrs/react'
import { Helmet } from "react-helmet-async";
interface UserProfile {
    id: string;
    first_name: string;
    last_name: string;
    username?: string;
    is_verified?: boolean;
    followers_count?: number;
    following_count?: number;
    image_path?: string;
}
function SocialPage() {
    const navigate = useNavigate();
    const { userId } = useParams<{ userId: string }>();
    const [profileImageUrl, setProfileImageUrl] = useState<string>('https://cdn-icons-png.flaticon.com/128/15339/15339256.png');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [activeTab, setActiveTab] = useState<"followers" | "following" | "posts">("following");
    useEffect(() => {
            fetchUserProfile();
        }, []);
         useEffect(() => {
        if (profile?.image_path && userId) {
            getSignedUrl("user_images", 3600, userId).then(url => {
                setProfileImageUrl(url || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png');
            });
        }
    }, [profile, userId]);
    
        const fetchUserProfile = async () => {
            setLoading(true);
            try {
                const { data: { user }, error: userError } = await supabase.auth.getUser();
                if (userError) throw userError;
                if (!user) throw new Error('No user found');
                const { data: profileData, error: profileError } = await supabase
                    .from('public_profiles')
                    .select('id, first_name, last_name,username, followers_count, following_count, is_verified, image_path')
                    .eq('id', user.id)
                    .single();
    
                    if(profileError) throw profileError;
                    setProfile(profileData);
                    //const profileImgPath = getSignedUrl(profileData?.image_path);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load profile info');
                console.error('Error:', err);
            } finally {
                setLoading(false);
            }
        }; 
  return (
           <>
{    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
  {/* Main content - Responsive padding and width */}
  <main className="flex-1 max-w-5xl mx-auto w-full mt-4 sm:mt-6 px-3 sm:px-4 md:px-6 py-4 sm:py-6">
    {/* Profile Card with responsive design */}
    <div className="p-4 sm:p-5 md:p-6 flex items-center flex-col bg-white rounded-t-lg shadow-md pb-0 space-y-3 sm:space-y-4">
      {loading && <p className="text-sm sm:text-base">Loading profile...</p>}
      
      {/* Back button - Responsive size */}
      <div className="w-full">
        <Button 
          type="button"
          className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md transition-colors"
          onClick={() => navigate('/profile')}
        >
          <FontAwesomeIcon
            icon={faArrowLeft}
            className="cursor-pointer text-base sm:text-lg"
          />
        </Button>
      </div>

      {/* Profile header - Responsive layout */}
      <div className="flex flex-col sm:flex-row justify-center sm:justify-start items-center sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 w-full">
        {/* Profile Image - Responsive sizes */}
        <img
          src={profileImageUrl}
          alt="userimg"
          className="w-20 h-20 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full object-cover border-4 border-blue-100 flex-shrink-0"
        />
        
        {/* Name - Responsive text */}
        <div className="text-center sm:text-left">
          <div className="space-x-1 font-bold text-lg sm:text-base md:text-xl">
            {loading &&         <Cardio size="100" stroke="4" speed="2" color="blue" />}
            <span>{profile?.first_name}</span>
            <span>{profile?.last_name}</span>
          </div>
          {profile?.username && (
            <p className="text-gray-500 text-sm mt-1">@{profile.username}</p>
          )}
        </div>
      </div>

      {/* Social Navbar - Full width */}
      <div className="w-full">
        <SocialNavbar
          posts_count={0}
          following_count={profile?.following_count || 0}
          followers_count={profile?.followers_count || 0}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="w-full">
          <p className="text-red-500 text-sm sm:text-base bg-red-50 p-3 rounded-md border border-red-200">
            Error: {error}
          </p>
        </div>
      )}
    </div>

    {/* Content area - Responsive padding */}
    <div className="bg-white p-4 sm:p-5 md:p-6 shadow-md rounded-b-lg min-h-[300px]">
      {activeTab === "following" && (
        <FollowingsContainer userId={profile?.id || ""} />
      )}
      {activeTab === "followers" && (
        <FollowersContainer userId={profile?.id || ""} />
      )}
      {activeTab === "posts" && (
        <div className="text-center py-8 sm:py-12">
          <p className="text-gray-500 text-sm sm:text-base">No posts yet</p>
        </div>
      )}
    </div>
  </main>

  {/* Footer pinned to bottom */}
  <Footer />
</>
  );
}

export default SocialPage;