// src/components/ui/Pagination.tsx
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string; // e.g. "/news"
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = Array.from(pages).filter(p => p >= 1 && p <= total).sort((a, b) => a - b);

  const result: (number | 'ellipsis')[] = [];
  sorted.forEach((p, idx) => {
    if (idx > 0 && p - sorted[idx - 1] > 1) result.push('ellipsis');
    result.push(p);
  });
  return result;
}

export default function Pagination({ currentPage, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  const linkClasses = (active: boolean) =>
    `flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-[#5227FF] text-white'
        : 'text-gray-400 hover:bg-[#1a1a2e] hover:text-white'
    }`;

  return (
    <nav className="flex items-center justify-center gap-1.5 mt-10" aria-label="News pages">
      <Link
        to={`${basePath}/${Math.max(1, currentPage - 1)}`}
        aria-disabled={currentPage === 1}
        className={`${linkClasses(false)} ${currentPage === 1 ? 'pointer-events-none opacity-30' : ''}`}
      >
        <ChevronLeft size={16} />
      </Link>

      {pages.map((p, idx) =>
        p === 'ellipsis' ? (
          <span key={`e-${idx}`} className="w-9 h-9 flex items-center justify-center text-gray-500">
            …
          </span>
        ) : (
          <Link key={p} to={`${basePath}/${p}`} className={linkClasses(p === currentPage)}>
            {p}
          </Link>
        )
      )}

      <Link
        to={`${basePath}/${Math.min(totalPages, currentPage + 1)}`}
        aria-disabled={currentPage === totalPages}
        className={`${linkClasses(false)} ${currentPage === totalPages ? 'pointer-events-none opacity-30' : ''}`}
      >
        <ChevronRight size={16} />
      </Link>
    </nav>
  );
}