// src/pages/NewsPage.tsx
import { useParams, Navigate } from 'react-router-dom';
import { useNewsPage } from '../hooks/useNewsQueries';
import { CONTENT_TYPE_CONFIG } from '../lib/news/contentTypeConfig';
import type { AppContentItem } from '../lib/news/newsHelpers';
import Pagination from '../components/news/Pagination';
import Footer from '../components/layout/Footer';
import { Cardio } from 'ldrs/react';
import { Link } from 'react-router-dom';
function ImageOrPlaceholder({ item, className }: { item: AppContentItem; className: string }) {
  const config = CONTENT_TYPE_CONFIG[item.type];
  const Icon = config.icon;

  if (item.image_url) {
    return <img src={item.image_url} alt={item.title} className={`${className} object-cover`} />;
  }

  return (
    <div
      className={`${className} flex items-center justify-center`}
      style={{
        background: `linear-gradient(135deg, ${config.color}33, #0d0d1a)`,
      }}
    >
      <Icon size={32} style={{ color: config.color }} strokeWidth={1.5} />
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function TypeTag({ item }: { item: AppContentItem }) {
  const config = CONTENT_TYPE_CONFIG[item.type];
  return (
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
  );
}

export default function NewsPage() {
  const { page } = useParams<{ page: string }>();
  const pageNum = Math.max(1, parseInt(page || '1', 10) || 1);

  const { data, isLoading, error } = useNewsPage(pageNum);

  // If someone lands on a page number beyond what exists, snap to the last real page
  if (data && !isLoading && pageNum > data.totalPages && data.totalPages > 0) {
    return <Navigate to={`/news/${data.totalPages}`} replace />;
  }

  const [hero, ...rest] = data?.items ?? [];
  const showHero = pageNum === 1 && hero;
  const gridItems = showHero ? rest : (data?.items ?? []);

  return (
    <>
    <div className="min-h-screen flex flex-col bg-[#0d0d1a]">

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">What's new</h1>
          <p className="text-gray-400 mt-2">
            Releases, updates, and events from Strive Space.
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <Cardio size="100" stroke="4" speed="2" color="blue" />
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-800 text-red-300 rounded-lg p-4">
            Couldn't load news right now. Try again shortly.
          </div>
        )}

        {!isLoading && !error && (data?.items.length ?? 0) === 0 && (
          <div className="text-center py-16 text-gray-500">Nothing here yet — check back soon.</div>
        )}

        {/* Hero: latest item, page 1 only */}
        {showHero && (
            <Link
            to={`/news/article/${hero.id}`}
            className="grid sm:grid-cols-2 gap-0 mb-10 rounded-xl overflow-hidden border border-gray-800 bg-[#1a1a2e] hover:border-gray-700 transition-colors"
          >
            <ImageOrPlaceholder item={hero} className="w-full h-56 sm:h-full" />
            <div className="p-6 sm:p-8 flex flex-col justify-center">
              <TypeTag item={hero} />
              <h2 className="text-2xl font-bold text-white mt-3 mb-2">{hero.title}</h2>
              <p className="text-gray-400 text-sm line-clamp-4">{hero.body}</p>
              <p className="text-gray-500 text-xs mt-4">{formatDate(hero.published_at)}</p>
            </div>
          </Link>
        )}

        {/* Grid of remaining items */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gridItems.map((item) => (
            <Link
              key={item.id}
              to={`/news/article/${item.id}`}
              className="rounded-xl border border-gray-800 bg-[#1a1a2e] overflow-hidden hover:border-gray-700 transition-colors flex flex-col"
            >
              <ImageOrPlaceholder item={item} className="w-full h-36" />
              <div className="p-5 flex flex-col flex-1">
                <TypeTag item={item} />
                <h3 className="text-lg font-semibold text-white mt-2 mb-1.5">{item.title}</h3>
                <p className="text-gray-400 text-sm line-clamp-3 flex-1">{item.body}</p>
                <p className="text-gray-500 text-xs mt-4">{formatDate(item.published_at)}</p>
              </div>
            </Link>
          ))}
        </div>

        {data && (
          <Pagination currentPage={pageNum} totalPages={data.totalPages} basePath="/news" />
        )}
      </main>

      <Footer />
    </div>
    </>
  );
}