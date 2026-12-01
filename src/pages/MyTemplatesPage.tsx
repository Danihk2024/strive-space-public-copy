/*import { useParams } from "react-router-dom";

function MyTemplatesPage() {
  const { id } = useParams(); // will be undefined if route is /templates

  if (id) {
    // Show detail view for a single template
    return <TemplateDetails id={id} />;
  }

  // Otherwise show list of templates
  return <TemplateList />;
}
export default MyTemplatesPage;*/
// src/pages/TemplateDetailsPage.tsx
import { useParams } from 'react-router-dom';
import TemplateDetails from '../components/features/workout/templateDetails';
import Footer from '../components/layout/Footer';
import { Helmet } from 'react-helmet-async';
export default function TemplateDetailsPage() {
  const { id } = useParams<{ id: string }>();

 

  if (!id) {
    return (
            < >
{    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div>Template ID not found</div>
      </div>
      </>
    );
  }

  return (

    < >
{    // every authenticated page 
}<Helmet>
  <meta name="robots" content="noindex, nofollow" />
</Helmet>
      <main className="flex-1 pt-20 pb-8">
        <TemplateDetails id={id} />
      </main>
      <Footer />
    </>
  );
}
