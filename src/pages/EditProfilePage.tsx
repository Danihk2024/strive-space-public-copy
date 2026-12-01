import Button from "../components/ui/Button";
import { useState, useEffect } from "react";
import ProfilePictureUpload from "../components/features/profile/ProfilePictureUpload";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDumbbell } from '@fortawesome/free-solid-svg-icons';
import Footer from "../components/layout/Footer";
import {  useNavigate } from "react-router-dom";
import verifiedBadge from "../assets/verified-icon.png";
import ProfileCardSkeleton from "../components/layout/skeleton/SkeletonProfileimg";
import { Cardio } from 'ldrs/react';
import EditProfileCard from "../components/features/profile/EditProfileCard";
import { Link as LinkIcon, Pencil } from 'lucide-react';
import {Helmet} from 'react-helmet-async';
// ✅ Import TanStack Query hooks
import { 
  useUserProfile, 
  useProfileImage, 
  useUpdateProfilePicture 
} from "../hooks/useProfileQueries";
import { MapPin } from "lucide-react";

function EditProfilePage() {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    console.log("age calculated "+ birthDate + "is:" + age);
    return age;
  };
  // ✅ Replace all useState & useEffect with TanStack Query hooks
  const { 
    data: profile, 
    isLoading: profileLoading, 
    error: profileError 
  } = useUserProfile();
  
  const { 
    data: profileImg, 
    isLoading: imageLoading 
  } = useProfileImage(profile?.id);
  
  const updateProfilePictureMutation = useUpdateProfilePicture();
  
  // ✅ Combine loading states
  const loading = profileLoading || imageLoading;
  
  // ✅ Handle error message
  const error = profileError ? 
    (profileError instanceof Error ? profileError.message : 'Failed to load profile info') : 
    '';

    // ✅ Handle profile picture update with mutation
    const handleProfilePictureUpdate = (newUrl: string) => {
      if (profile?.id) {
        updateProfilePictureMutation.mutate(
          { userId: profile.id, newUrl },
        {
          onSuccess: () => {
            console.log('✅ Profile picture updated successfully');
          },
          onError: (err) => {
            console.error('❌ Failed to update profile picture:', err);
          }
        }
      );
    }
  };

  const createdAt = profile?.created_at.split("T")[0];
  const ageDate = profile?.DOB;
  const [calculatedAge, setCalculatedAge] =useState(0);
  useEffect(() => { if (ageDate) { setCalculatedAge(calculateAge(ageDate)); } }, [ageDate]);
  
  // ✅ Show skeleton while initial loading
  /*if (loading && !profile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-4xl mx-auto">
          <ProfileCardSkeleton />
        </div>
      </div>
    );
  }*/

  // ✅ Handle no profile case
  

  return (
    <>
{    // every authenticated page 
}
<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
      {/* Navbar */}

      {/* Content with responsive padding */}
      <div className="pt-1 mt-8 px-3 sm:px-4 md:px-6 lg:px-8 pb-8 flex-1 mt-[60px]">
        <div className="max-w-7xl mx-auto">
          {/* Error Display */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 sm:px-4 sm:py-3 rounded mb-4 sm:mb-6 text-sm sm:text-base">
              {error}
            </div>
          )}

          {/* Show skeleton during background refetch */}
          {loading && profile ? (
            <>
              <ProfileCardSkeleton />
            </>
          ) : !profile ? (
            <>
              <div className="text-center bg-white-90 p-6 rounded-lg shadow-md w-full">
                <Cardio color="blue"/>
              </div>
            </>
          ) : profile &&(
            <>
              {/* Profile Card - Responsive Layout */}
              <div className="bg-white rounded-lg shadow-md p-4 sm:p-5 md:p-6 mb-4 sm:mb-6">
                {/* Mobile Layout (< 640px) - Stacked vertically */}
                <div className="flex flex-col sm:hidden gap-4 mb-3">
                  {/* Profile Picture - Centered on mobile */}
                  <div className="flex justify-center">
                    <ProfilePictureUpload
                      viewMode={!isEditing}
                      userId={profile?.id}
                      currentPictureUrl={profileImg || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
                      onUploadSuccess={handleProfilePictureUpdate}
                    />
                  </div>

                  {/* Name, Username, Badge, Subscription - Centered on mobile */}
                  <div className="text-center space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <h1 className="text-2xl font-bold text-gray-800">
                        <div className="flex gap-2">
                        <p className="first-letter:text-blue-600">{profile?.first_name}</p>
                        <p className="first-letter:text-purple-600"> {profile?.last_name}</p>
                        </div>
                      </h1>
                      {profile?.is_verified && (
                        <span title="verified ✓" className="inline-block">
                          <img src={verifiedBadge} className="w-6 h-6 rounded-full" alt="Verified" />
                        </span>
                      )}
                    </div>
                    <p className="text-gray-500 text-sm">@{profile?.username}</p>
                    
                    {/* Subscription Badge */}
                    <Button title="Subscription Plan" variant="empty" size="empty" onClick={() => navigate('/subscription-plans')}>
                      {profile?.subscription ? (
                        <span className="bg-neutral-primary-medium border border-default-medium text-heading text-xs text-blue-600 font-medium px-2 py-1 rounded-sm">
                          Pro
                        </span>
                      ) : (
                        <span className="bg-neutral-secondary-medium border border-default-medium text-heading text-xs font-medium px-2 py-1 rounded-sm">
                          Free
                        </span>
                      )}
                    </Button>
                  </div>

                  {/* Social Stats - Full width on mobile */}
                  <div className="flex justify-around gap-2 w-full pt-2 border-t border-gray-200">
                    <Button
                      variant="empty"
                      size="empty"
                      onClick={() => navigate(`/social/${profile?.id}`)}
                      className="flex-1"
                    >
                      <div className="text-center">
                        <div className="text-xs sm:text-sm text-gray-600">posts</div>
                        <div className="text-sm sm:text-base font-semibold text-blue-600">{profile?.posts_count}</div>
                      </div>
                    </Button>
                    <Button
                      onClick={() => navigate(`/social/${profile?.id}`)}
                      variant="empty"
                      size="empty"
                      className="flex-1"
                    >
                      <div className="text-center">
                        <div className="text-xs sm:text-sm text-gray-600">followers</div>
                        <div className="text-sm sm:text-base font-semibold text-blue-600">{profile?.followers_count}</div>
                      </div>
                    </Button>
                    <Button
                      onClick={() => navigate(`/social/${profile?.id}`)}
                      variant="empty"
                      size="empty"
                      className="flex-1"
                    >
                      <div className="text-center">
                        <div className="text-xs sm:text-sm text-gray-600">following</div>
                        <div className="text-sm sm:text-base font-semibold text-blue-600">{profile?.following_count}</div>
                      </div>
                    </Button>
                  </div>
                </div>

                {/* Tablet & Desktop Layout (≥ 640px) */}
                <div className="hidden sm:flex items-start gap-4 mb-3">
                  {/* Profile Picture */}
                  <div className="flex-shrink-0">
                    <ProfilePictureUpload
                      viewMode={!isEditing}
                      userId={profile?.id}
                      currentPictureUrl={profileImg || 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
                      onUploadSuccess={handleProfilePictureUpdate}
                    />
                  </div>

                  {/* Name and Info Section */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 truncate">
                        <div className="flex gap-2">
                        <p className="first-letter:text-blue-600">{profile?.first_name}</p>
                        <p className="first-letter:text-purple-600"> {profile?.last_name}</p>
                        </div>
                      </h1>
                      {profile?.is_verified && (
                        <span title="verified ✓">
                          <img src={verifiedBadge} className="w-7 h-7 md:w-8 md:h-8 rounded-full" alt="Verified" />
                        </span>
                      )}
                      <Button variant="empty" size="empty" onClick={() => navigate('/subscription-plans')}>
                        {profile?.subscription ? (
                          <span className="bg-neutral-primary-medium border border-default-medium text-heading text-xs text-blue-600 font-medium px-1.5 py-0.5 rounded-sm">
                            Pro
                          </span>
                        ) : (
                          <span className="bg-neutral-secondary-medium border border-default-medium text-heading text-xs font-medium px-1.5 py-0.5 rounded-sm">
                            Free
                          </span>
                        )}
                      </Button>
                    </div>
                    <p className="text-gray-500 text-sm mb-3">@{profile?.username}</p>

                    {/* Social Stats - Horizontal on larger screens */}
                    <div className="flex gap-4 lg:gap-6">
                      <Button
                        variant="empty"
                        size="empty"
                        onClick={() => navigate(`/social/${profile?.id}`)}
                        className="hover:text-blue-600 transition-colors"
                      >
                        <span className="text-sm md:text-base">
                          posts <span className="text-blue-600 font-semibold">{profile?.posts_count}</span>
                        </span>
                      </Button>
                      <Button
                        onClick={() => navigate(`/social/${profile?.id}`)}
                        variant="empty"
                        size="empty"
                        className="hover:text-blue-600 transition-colors"
                      >
                        <span className="text-sm md:text-base">
                          followers <span className="text-blue-600 font-semibold">{profile?.followers_count}</span>
                        </span>
                      </Button>
                      <Button
                        onClick={() => navigate(`/social/${profile?.id}`)}
                        variant="empty"
                        size="empty"
                        className="hover:text-blue-600 transition-colors"
                      >
                        <span className="text-sm md:text-base">
                          following <span className="text-blue-600 font-semibold">{profile?.following_count}</span>
                        </span>
                      </Button>
                    </div>
                  </div>
                </div>
{/* location - Full width on all screens */}
                              {profile?.location && <p className="text-sm"><MapPin size={16} className="inline-block"/> {profile?.location}</p>}
                              {profile?.website && <a className="text-sm text-blue-600 hover:text-blue-400" href={profile?.website}><LinkIcon size={18} className="inline-block"/> {profile?.website}</a>}


                {/* Bio - Full width on all screens */}
                {profile?.bio && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-gray-700 text-sm sm:text-base">{profile?.bio}</p>
                  </div>
                )}
              </div>
            </>
          )}
{/**edit profile card */}
<EditProfileCard 
first_name={profile?.first_name}
last_name={profile?.last_name}
username={profile?.username}
bio={profile?.bio}
gender={profile?.gender}
website={profile?.website}
location={profile?.location}
current_weight={profile?.current_weight}
height_cm={profile?.height_cm}
isOpen={isEditing}
onClose={() =>setIsEditing(false)}
signedProfileImg={profileImg ? profileImg : 'https://cdn-icons-png.flaticon.com/128/15339/15339256.png'}
/>
<br></br>
          {/* Profile Details - Responsive */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-5 md:p-6">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800">Profile Details</h2>
            <div className="space-y-3 sm:space-y-4">
              {/* Name */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Name:
                </span>
                <span className="text-gray-600 text-sm sm:text-base sm:text-right">
                  {profile?.first_name} {profile?.last_name}
                </span>
              </div>

              {/* Age */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2 text-blue-600" icon={faDumbbell} size="1x" />
                  Age:
                </span>
                <span className="text-gray-600 text-sm sm:text-base sm:text-right">{calculatedAge ? Number(calculatedAge) : "-"} years</span>
              </div>

              {/* Gender */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Gender:
                </span>
                <span className="text-gray-600 text-sm sm:text-base capitalize sm:text-right">{profile?.gender}</span>
              </div>

              {/* Weight Unit */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Weight Unit:
                </span>
                <span className="text-gray-600 text-sm sm:text-base uppercase sm:text-right">{profile?.weight_unit}</span>
              </div>
              {/* Weight  */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Weight:
                </span>
                <span className="text-gray-600 text-sm sm:text-base uppercase sm:text-right">{profile?.current_weight ? `${profile?.current_weight} KG` : '--'}</span>
              </div>
              {/* height  */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Height:
                </span>
                <span className="text-gray-600 text-sm sm:text-base uppercase sm:text-right">{profile?.height_cm ? `${profile?.height_cm} CM` : '--'}</span>
              </div>
              {/* Member Since */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-gray-200 pb-3 gap-2 sm:gap-0">
                <span className="font-medium text-gray-700 text-sm sm:text-base">
                  <FontAwesomeIcon className="pr-2" icon={faDumbbell} size="1x" color="#2c3e50" />
                  Member since:
                </span>
                <span className="text-gray-600 text-sm sm:text-base capitalize sm:text-right">{createdAt}</span>
              </div>
            </div>

            {/* Edit Button - Full width on mobile, auto width on larger screens */}
            <div className="mt-4 sm:mt-6">
              <Button
                variant="primary"
                size="medium"
                className="w-full sm:w-auto sm:min-w-[200px]"
                onClick={isEditing ? () => setIsEditing(false) : () => setIsEditing(true)}
              >
                {isEditing ? '❌ Cancel' : (<><Pencil className="inline-block"/><span className="px-1">Edit Info</span></>)}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </>
  );
}

export default EditProfilePage;