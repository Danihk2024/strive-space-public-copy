import { ChevronDown, Shield } from "lucide-react";
import Footer from "../components/layout/Footer";
import { useState, useEffect } from "react";
import { useAppContent } from "../hooks/useAppContent";
import { Helmet } from "react-helmet-async";
/*const SECTIONS = [
    {
        id:"v0.1.2",
        title:"v0.1.2 - New Page",
        content: {
            major:[
                "releases page created"
            ],
            minor: [
                "log in/signup pages locked up"
            ]
        }
    },
    {
        id:"v0.1.1",
        title:"v0.1.1 - New Design",
        content: {
            major: [
                "New UI design implemented",
                "New charts added"
            ],
            minor: [
                "bug fixes"
            ]
        }
    },
    {
        id:"v0.1.0",
        title:"v0.1.0 - Strive Space is born",
        content: {
            major:[
                "The birth of the futuristic progress tracking platform Dec 2025"
            ],
            minor: [
                ""
            ]
        }
    },
]*/
function ReleasesPage () {
  const { data, isLoading, error } = useAppContent('release');
     const [activeId, setActiveId] = useState<string | null>(null);
     useEffect(() => {
  if (data && data.length > 0) {
    setActiveId(data[0].id);
  }
}, [data]);
      // On mobile we use an accordion; on desktop a sidebar
      const [openMobile, setOpenMobile] = useState<string | null>(data?.[0]?.id || null);
    
      const activeSection = data?.find(s => s.id === activeId);
      if (!activeSection) console.log("No active section found for id:", activeId);
      if(isLoading) console.log("Loading content...");
      //if(error) return console.error("Error loading content:", error);
      if (error) {
  console.error("Error loading content:", error);
  return <p>Error loading content</p>;
}

    return (
      <>
      <Helmet>
  <title>Releases & Changelog | Strive Space</title>
  <meta name="description" content="Follow the latest updates, new features, and improvements to Strive Space. See what we've shipped and what's coming next." />
  <link rel="canonical" href="https://strivespace.netlify.app/releases" />
  <meta property="og:title" content="Releases & Changelog | Strive Space" />
  <meta property="og:description" content="Follow the latest updates, new features, and improvements to Strive Space." />
  <meta property="og:url" content="https://strivespace.netlify.app/releases" />
  <meta property="og:image" content="https://strivespace.netlify.app/logo-blue.png" />
  <meta property="og:type" content="website" />
</Helmet>
        <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="flex items-start gap-4 mb-10">
          <div className="bg-[#5227FF]/20 border border-[#5227FF]/30 rounded-xl p-3 shrink-0 mt-1">
            <Shield className="w-6 h-6 text-[#5227FF]" />
          </div>
          <div className="mt-2">
            <h1 className="text-3xl font-bold text-white">Releases</h1>
            <p className="text-gray-400 text-sm mt-2 max-w-xl">
              Stay up to date with our latest updates!
            </p>
          </div>
        </div>

        {/* ── Desktop layout: sidebar + content ── */}
        <div className="hidden md:flex gap-8">

          {/* Sidebar */}
          <aside className="w-56 shrink-0">
            <nav className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden sticky top-6">
              {data?.map((section) => {
                const isActive = section.id === activeId;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveId(section.id)}
                    className={`w-full text-left px-4 py-3 text-sm transition-colors border-l-2
                      ${isActive
                        ? 'bg-[#5227FF]/15 text-white border-[#5227FF]'
                        : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
                      }`}
                  >
                    {section.title}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content panel */}
          <div className="flex-1 bg-[#1a1a2e] border border-gray-800 rounded-xl p-8">
            <h2 className="text-xl font-semibold text-white mb-3">{activeSection?.title}</h2>
            <span className="text-gray-400 mb-3 text-sm">{activeSection?.published_at}</span>
            <div>{/*activeSection.content*/}
               <li> {activeSection?.body}</li>
            </div>
          </div>
        </div>

        {/* ── Mobile layout: accordion ── */}
        <div className="md:hidden space-y-2">
          {data?.map((section) => {
            const isOpen = openMobile === section.id;
            return (
              <div
                key={section.id}
                className="bg-[#1a1a2e] border border-gray-800 rounded-xl overflow-hidden"
              >
                <button
                  onClick={() => setOpenMobile(isOpen ? null : section.id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-sm font-medium text-left"
                >
                  <span className={isOpen ? 'text-white' : 'text-gray-300'}>{section.title}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 border-t border-gray-800 pt-4">
                    {/*section.content*/}
                    {activeSection?.body.split('\n').map((item, i) => <li key={i}>{item}</li>)}

                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
      <Footer />
    </div>
    </>
    );
}
export default ReleasesPage;