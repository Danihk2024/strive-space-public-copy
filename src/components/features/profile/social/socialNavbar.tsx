interface SocialNavbarProps {
  followers_count: number;
  following_count: number;
  posts_count: number;
  activeTab: "followers" | "following" | "posts";
  onTabChange: (tab: "followers" | "following" | "posts") => void;
}

export default function SocialNavbar({
  followers_count,
  following_count,
  posts_count,
  activeTab,
  onTabChange,
}: SocialNavbarProps) {
  const tabs: ("posts" | "following" | "followers")[] = ["posts", "following", "followers"];
  const activeIndex = tabs.indexOf(activeTab);

  return (
    <nav className="w-full shadow-sm">
      <div className="relative flex justify-center w-full">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`flex-1 px-4 pt-2 font-semibold transition-colors duration-300 ${
              activeTab === tab ? "text-blue-600" : "text-gray-600"
            }`}
          >
            {tab === "posts" && `Posts ${posts_count}`}
            {tab === "following" && `Following ${following_count}`}
            {tab === "followers" && `Followers ${followers_count}`}
          </button>
        ))}

        {/* Sliding underline */}
        <span
        className="absolute bottom-0 h-1 bg-blue-600 transition-all duration-300"
        style={{
            width: `${100 / tabs.length}%`,
            left: `${activeIndex * (100 / tabs.length)}%`,
  }}
/>
      </div>
    </nav>
  );
}