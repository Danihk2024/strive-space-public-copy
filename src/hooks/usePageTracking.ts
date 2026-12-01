import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { initLogRocket } from "../lib/user-tracking/logRocket";
import { useUser } from "../context/userContext";
const UUID_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

const sanitizePath = (pathname: string): string => {
  return pathname
    .replace(UUID_REGEX, "[id]")
    .replace(/\/workout\/\d+/g, "/workout/[id]");
};

function usePageTracking() {
  const location = useLocation();
  const { userId } = useUser();

  useEffect(() => {
    if (typeof window.gtag === "undefined") return;
    
    const cleanPath = sanitizePath(location.pathname);

    // always fires, no personal data
    window.gtag("event", "page_visit", {
      anonymize_ip: true,
      page_path: cleanPath,
    });

    // full tracking only with consent
    const consent = localStorage.getItem("analytics_consent");
    if (consent !== "true") return;

    window.gtag("event", "page_view", {
      page_path: cleanPath,
      page_location: window.location.origin + cleanPath,
    });
    initLogRocket(userId || undefined);
  }, [location, userId]);
}

export default usePageTracking;