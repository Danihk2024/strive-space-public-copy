import UserFollowingsContainer from "../components/features/profile/social/userFollowingsContainer";
import { useState } from "react";


function ProfilePage() {
    const userId = "175cdf53-a083-491e-8869-76bac2628fea"; // Replace with actual
    const [activeTab, setActiveTab] = useState<"followers" | "following" | "posts">("following");
    
        return (
            <>
            {!userId ? (
  <div className="p-8 text-center text-gray-500 mb-[300px]">No user selected</div>
) : (
  <div className="max-w-2xl mx-auto mt-12">
    {/* Tabs */}
    <div className="flex gap-2 mb-4">
      {(['followers', 'following', 'posts'] as const).map(tab => (
        <button
          key={tab}
          onClick={() => setActiveTab(tab)}
          className={`px-4 py-2 rounded text-sm font-medium capitalize transition-colors ${
            activeTab === tab
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>

    {/* Tab content */}
    {activeTab === 'followers' && <UserFollowingsContainer userId={userId} />}
    {activeTab === 'following' && (
      <div className="p-8 text-center text-gray-500">Following list coming soon</div>
    )}
    {activeTab === 'posts' && (
      <div className="p-8 text-center text-gray-500">Posts coming soon</div>
    )}
  </div>
)}
</>
        )
    }
    export default ProfilePage;