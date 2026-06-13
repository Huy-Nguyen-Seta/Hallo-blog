import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}

function getPageRange(current: number, total: number, maxVisible = 7): number[] {
  if (total <= maxVisible) return Array.from({ length: total }, (_, i) => i + 1);
  const half = Math.floor(maxVisible / 2);
  const start = Math.max(1, Math.min(current - half, total - maxVisible + 1));
  return Array.from({ length: maxVisible }, (_, i) => start + i);
}

export default function Pagination({ page, totalPages, buildHref }: Props) {
  if (totalPages <= 1) return null;

  const pageRange = getPageRange(page, totalPages);
  const baseBtn = 'flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border min-h-[44px]';

  return (
    <nav className="flex items-center justify-center gap-2 mt-10" aria-label="Pagination">
      <Link
        href={buildHref(page - 1)}
        aria-disabled={page <= 1}
        className={`${baseBtn} ${page <= 1 ? 'pointer-events-none opacity-40' : 'hover:-translate-y-px hover:shadow-sm'}`}
        style={{
          background: 'var(--card)',
          borderColor: 'var(--border)',
          color: page <= 1 ? 'var(--muted-foreground)' : 'var(--foreground)',
        }}
      >
        <ChevronLeft className="h-4 w-4" />
        Prev
      </Link>

      <div className="flex items-center gap-1">
        {pageRange.map((p) => {
          const isActive = p === page;
          return (
            <Link
              key={p}
              href={buildHref(p)}
              aria-current={isActive ? 'page' : undefined}
              className="w-11 h-11 flex items-center justify-center rounded-xl text-sm font-medium transition-all border"
              style={isActive ? {
                background: 'var(--gradient-primary)',
                borderColor: 'transparent',
                color: '#fff',
              } : {
                background: 'var(--card)',
                borderColor: 'var(--border)',
                color: 'var(--foreground)',
              }}
            >
              {p}
            </Link>
          );
        })}
      </div>

      <Link
        href={buildHref(page + 1)}
        aria-disabled={page >= totalPages}
        className={`${baseBtn} ${page >= totalPages ? 'pointer-events-none opacity-40' : 'hover:-translate-y-px hover:shadow-sm'}`}
        style={{
          background: 'var(--card)',
          borderColor: 'var(--border)',
          color: page >= totalPages ? 'var(--muted-foreground)' : 'var(--foreground)',
        }}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}
