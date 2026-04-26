import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

type Props = { children: string; className?: string };

/**
 * Public-site markdown renderer with editorial typography overrides.
 * Headings keep the display serif; body text uses Inter.
 */
export function PublicMarkdown({ children, className }: Props) {
  return (
    <div
      className={cn(
        'prose-imoby max-w-none text-base leading-relaxed',
        '[&_h1]:font-display [&_h1]:text-3xl [&_h1]:tracking-tight',
        '[&_h2]:font-display [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:tracking-tight',
        '[&_h3]:font-display [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:tracking-tight',
        '[&_p]:mb-4',
        '[&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6',
        '[&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6',
        '[&_li]:mb-1',
        '[&_a]:text-foreground hover:[&_a]:text-foreground/70 [&_a]:underline [&_a]:underline-offset-4',
        '[&_strong]:font-semibold',
        '[&_em]:italic',
        '[&_blockquote]:border-accent [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:italic',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
