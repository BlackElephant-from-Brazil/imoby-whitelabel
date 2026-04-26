'use client';

import { MessageCircle } from 'lucide-react';
import { track } from '@/lib/analytics/track-client';
import { cn } from '@/lib/utils';

type Props = {
  whatsapp: string; // E.164 +5511…
  message: string;
  variant?: 'sidebar' | 'sticky';
  propertyId?: string;
  path?: string;
};

export function WhatsAppCTA({ whatsapp, message, variant = 'sidebar', propertyId, path }: Props) {
  const number = whatsapp.replace(/\D/g, '');
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  function handleClick() {
    track({
      event_type: 'contact_click',
      path: path ?? (typeof window !== 'undefined' ? window.location.pathname : '/'),
      property_id: propertyId ?? null,
      metadata: { channel: 'whatsapp' },
    });
  }

  if (variant === 'sticky') {
    return (
      <div className="border-border bg-background/95 fixed inset-x-0 bottom-0 z-30 border-t p-3 backdrop-blur lg:hidden">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleClick}
          className="bg-foreground text-background hover:bg-foreground/90 flex h-12 w-full items-center justify-center gap-2 text-sm font-medium tracking-wide uppercase"
        >
          <MessageCircle className="h-4 w-4" />
          Falar no WhatsApp
        </a>
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={cn(
        'bg-foreground text-background hover:bg-foreground/90 flex h-12 items-center justify-center gap-2 text-sm font-medium tracking-wide uppercase',
      )}
    >
      <MessageCircle className="h-4 w-4" />
      Falar no WhatsApp
    </a>
  );
}
