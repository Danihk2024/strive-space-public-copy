import { HOSTNAME } from "./routes";

export const robots = `User-agent: *
Allow: /
Allow: /about-us
Allow: /subscription-plans
Allow: /releases
Allow: /privacy
Allow: /login
Allow: /signup

Disallow: /profile
Disallow: /social/
Disallow: /analytics/
Disallow: /workout
Disallow: /workout-history
Disallow: /start-workout/
Disallow: /template/
Disallow: /settings
Disallow: /admin
Disallow: /events
Disallow: /notifications
Disallow: /complete-profile
Disallow: /calendar
Disallow: /feature-test
Disallow: /mock

Sitemap: ${HOSTNAME}/sitemap.xml`