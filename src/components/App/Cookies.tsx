import { ChartBar } from "lucide-react";
import { useState, useEffect } from "react";
import {initLogRocket} from '../../lib/user-tracking/logRocket';
import {useUser} from "../../context/userContext";
function CookieBanner() {
  const [phase, setPhase] = useState<"modal" | "icon" | "hidden">("hidden");
  const {userId} = useUser();
  useEffect(() => {
    const consent = localStorage.getItem("analytics_consent");
    /*if (consent === null) {
      setPhase("modal");
    } else 
      */
     if(consent !== null){
      if (consent === "true") {
      setPhase("hidden");
      return;
    }
       if (consent === "false") 
         setPhase("icon");
        return;
      }
    // Delay modal — Googlebot won't wait this long
  const timer = setTimeout(() => {
    setPhase("modal");
  }, 2500);

  return () => clearTimeout(timer);
  }, []);

  const accept = () => {
  localStorage.setItem("analytics_consent", "true");
  window.gtag?.("consent", "update", { analytics_storage: "granted" });
  // manually fire a page view since location won't change
  window.gtag?.("event", "page_view", {
    page_path: window.location.pathname,
    page_location: window.location.href,
  });
  initLogRocket(userId || undefined);
  setPhase("hidden");
};

  const decline = () => {
    localStorage.setItem("analytics_consent", "false");
    setPhase("icon");
  };

  if (phase === "hidden") return null;

  if (phase === "modal") {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
              <ChartBar size={22} className="text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">
              Help us improve Strive Space
            </h2>
          </div>

          <p className="text-sm text-gray-400 leading-relaxed text-center">
            We use analytics to improve your experience. 
          </p>

          <div className="flex flex-col gap-2 pt-1">
            <button
              onClick={accept}
              className="w-full bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-2.5 rounded-xl transition-all duration-300"
            >
              Accept analytics
            </button>
            <button
              onClick={decline}
              className="w-full text-gray-600 hover:text-gray-400 text-sm py-2 transition-colors"
            >
              No thanks
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Floating icon
  return (
    <button
      onClick={() => setPhase("modal")}
      title="Cookie preferences"
      className="fixed bottom-20 right-4 z-50 w-10 h-10 rounded-full bg-white border border-gray-800 shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
    >
      <ChartBar size={18} className="text-blue-400" />
    </button>
  );
}

export default CookieBanner;