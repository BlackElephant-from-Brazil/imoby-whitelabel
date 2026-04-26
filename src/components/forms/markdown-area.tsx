'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

type Mode = 'edit' | 'preview';

type Props = {
  name: string;
  defaultValue?: string;
  rows?: number;
  placeholder?: string;
  className?: string;
};

export function MarkdownArea({
  name,
  defaultValue = '',
  rows = 10,
  placeholder,
  className,
}: Props) {
  const [value, setValue] = useState(defaultValue);
  const [mode, setMode] = useState<Mode>('edit');

  return (
    <div className={cn('border-border bg-card border', className)}>
      <div className="border-border bg-muted/40 flex items-center gap-1 border-b p-1">
        <TabButton active={mode === 'edit'} onClick={() => setMode('edit')}>
          Editar
        </TabButton>
        <TabButton active={mode === 'preview'} onClick={() => setMode('preview')}>
          Pré-visualizar
        </TabButton>
        <span className="text-foreground/45 ml-auto pr-2 text-[11px]">Markdown suportado</span>
      </div>
      {mode === 'edit' ? (
        <textarea
          name={name}
          rows={rows}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="font-sans focus-visible:outline-ring/30 w-full resize-y bg-transparent p-3 text-sm leading-relaxed focus-visible:outline-2"
        />
      ) : (
        <>
          <input type="hidden" name={name} value={value} />
          <div className="prose prose-sm max-w-none p-4">
            {value.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
            ) : (
              <p className="text-foreground/45 italic">— sem conteúdo para pré-visualizar —</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function TabButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-sm px-3 py-1.5 text-xs font-medium tracking-wide uppercase transition-colors',
        active
          ? 'bg-background text-foreground shadow-sm'
          : 'text-foreground/55 hover:text-foreground',
      )}
    >
      {children}
    </button>
  );
}
