// src/pages/NewsArticlePage.tsx
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useNewsArticle } from '../hooks/useNewsQueries';
import { CONTENT_TYPE_CONFIG } from '../lib/news/contentTypeConfig';
import Footer from '../components/layout/Footer';
import { Cardio } from 'ldrs/react';

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function NewsArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useNewsArticle(id);

  if (!isLoading && (!data?.data || data.error)) {
    return <Navigate to="/news/1" replace />;
  }

  const item = data?.data;
  const config = item ? CONTENT_TYPE_CONFIG[item.type] : null;
  const Icon = config?.icon;

  return (
    <div className="min-h-screen flex flex-col bg-[#0d0d1a]">
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link
          to="/news/1"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft size={16} />
          Back to news
        </Link>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Cardio size="100" stroke="4" speed="2" color="blue" />
          </div>
        )}

        {item && config && Icon && (
          <article>
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-64 sm:h-80 object-cover rounded-xl mb-8 border border-gray-800"
              />
            ) : (
              <div
                className="w-full h-64 sm:h-80 rounded-xl mb-8 border border-gray-800 flex items-center justify-center"
                style={{ background: `linear-gradient(135deg, ${config.color}33, #0d0d1a)` }}
              >
                <Icon size={48} style={{ color: config.color }} strokeWidth={1.5} />
              </div>
            )}

            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: config.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: config.color }} />
              {config.label}
              {item.version && (
                <span className="font-mono text-gray-500 ml-1">{item.version.trim()}</span>
              )}
            </span>

            <h1 className="text-3xl sm:text-4xl font-bold text-white mt-3 mb-2">{item.title}</h1>
            <p className="text-gray-500 text-sm mb-8">{formatDate(item.published_at)}</p>

            <div className="text-gray-300 leading-relaxed whitespace-pre-line">
              {item.body}
            </div>
          </article>
        )}
      </main>

      <Footer />
    </div>
  );
}