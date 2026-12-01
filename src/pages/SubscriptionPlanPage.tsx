import SubscriptionPlans from "../components/features/subscription/subscriptionPlans";
import Footer from "../components/layout/Footer";
import { FeatureComparison } from "../components/features/subscription/featureComparison";
import { Helmet } from "react-helmet-async"; 
function SubscriptionPlanPage() {
  return (
    <
>
<Helmet>
  <title>Pricing Plans — Free & Pro | Strive Space</title>
  <meta name="description" content="Start free with 22 workouts per month, or upgrade to Pro for unlimited workouts, 12 months of analytics history, templates, and data export." />
  <link rel="canonical" href="https://strivespace.netlify.app/subscription-plans" />
  <meta property="og:title" content="Pricing Plans — Free & Pro | Strive Space" />
  <meta property="og:description" content="Start free with 22 workouts per month, or upgrade to Pro for unlimited workouts, 12 months of analytics history, templates, and data export." />
  <meta property="og:url" content="https://strivespace.netlify.app/subscription-plans" />
  <meta property="og:image" content="https://strivespace.netlify.app/logo-blue.png" />
</Helmet>
  <main className="flex-1 px-3 sm:px-4 md:px-6 py-4 sm:py-6 max-w-5xl mx-auto w-full mt-4 sm:mt-6 space-y-4 sm:space-y-6">
    <div>
      <SubscriptionPlans />
      <h1 className="text-white text-2xl font-bold p-2">Future Plan (Diamond)</h1>
      <FeatureComparison />
    </div>
  </main>
  <Footer />
</>

  );
}
export default SubscriptionPlanPage;