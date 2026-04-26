import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
};

function buildPages(page: number, totalPages: number): (number | '…')[] {
  const out: (number | '…')[] = [];
  const window = 1;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= window) {
      out.push(i);
    } else if (out[out.length - 1] !== '…') {
      out.push('…');
    }
  }
  return out;
}

export function Pagination({ page, totalPages, buildHref }: Props) {
  const pages = buildPages(page, totalPages);
  return (
    <nav className="flex items-center justify-center gap-1 text-sm">
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          className="border-border hover:bg-muted flex h-9 items-center gap-1 border px-3"
        >
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </Link>
      ) : (
        <span className="border-border text-foreground/40 flex h-9 items-center gap-1 border px-3">
          <ChevronLeft className="h-4 w-4" />
          Anterior
        </span>
      )}

      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="text-foreground/40 px-2">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            className={cn(
              'border-border flex h-9 min-w-9 items-center justify-center border px-2',
              p === page ? 'bg-foreground text-background border-foreground' : 'hover:bg-muted',
            )}
          >
            {p}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={buildHref(page + 1)}
          className="border-border hover:bg-muted flex h-9 items-center gap-1 border px-3"
        >
          Próxima
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="border-border text-foreground/40 flex h-9 items-center gap-1 border px-3">
          Próxima
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
