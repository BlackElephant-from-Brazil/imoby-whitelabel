'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { PlaceDetails, PlacesAutocompleteSuggestion } from '@/lib/places/types';
import { cn } from '@/lib/utils';

type Props = {
  initialValue?: string;
  onSelect: (details: PlaceDetails) => void;
  /** Disable when admin is editing manually elsewhere. */
  disabled?: boolean;
};

type Status = 'idle' | 'loading' | 'unconfigured' | 'error';

const DEBOUNCE_MS = 250;

export function PlacesAutocompleteInput({ initialValue = '', onSelect, disabled }: Props) {
  const [text, setText] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [suggestions, setSuggestions] = useState<PlacesAutocompleteSuggestion[]>([]);
  const sessionTokenRef = useRef<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function ensureToken() {
    if (!sessionTokenRef.current) {
      sessionTokenRef.current =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    return sessionTokenRef.current;
  }

  useEffect(() => {
    if (status === 'unconfigured' || disabled) return;
    if (text.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setStatus('loading');
      try {
        const res = await fetch('/admin/api/places/autocomplete', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ input: text.trim(), sessionToken: ensureToken() }),
        });
        const data = await res.json();
        if (!data.ok) {
          if (data.reason === 'unconfigured') {
            setStatus('unconfigured');
            setSuggestions([]);
          } else {
            setStatus('error');
            setSuggestions([]);
          }
          return;
        }
        setSuggestions(data.suggestions);
        setStatus('idle');
        setOpen(true);
      } catch {
        setStatus('error');
      }
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [text, status, disabled]);

  async function handlePick(suggestion: PlacesAutocompleteSuggestion) {
    setOpen(false);
    setStatus('loading');
    try {
      const res = await fetch('/admin/api/places/details', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ placeId: suggestion.place_id, sessionToken: ensureToken() }),
      });
      const data = await res.json();
      sessionTokenRef.current = null; // reset session after a successful pick
      if (data.ok) {
        onSelect(data.details as PlaceDetails);
        setText(data.details.formatted_address ?? suggestion.description);
        setStatus('idle');
      } else if (data.reason === 'unconfigured') {
        setStatus('unconfigured');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="relative">
      <div className="relative">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Comece a digitar o endereço…"
          disabled={disabled}
          className="h-10 pr-9"
          autoComplete="off"
        />
        <div className="text-foreground/45 absolute top-1/2 right-3 -translate-y-1/2">
          {status === 'loading' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPin className="h-4 w-4" />
          )}
        </div>
      </div>

      {open && suggestions.length > 0 && (
        <ul className="bg-card border-border shadow-float absolute top-full right-0 left-0 z-30 mt-1 max-h-72 overflow-auto border">
          {suggestions.map((s) => (
            <li key={s.place_id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handlePick(s)}
                className="hover:bg-muted flex w-full items-start gap-2 px-3 py-2 text-left text-sm transition-colors"
              >
                <MapPin className="text-foreground/40 mt-0.5 h-4 w-4 shrink-0" />
                <span>{s.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {status === 'unconfigured' && (
        <p
          className={cn(
            'text-foreground/55 mt-2 flex items-start gap-1.5 text-xs',
            'border-border/60 bg-muted/40 border px-2.5 py-1.5',
          )}
        >
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Autocomplete do Google Maps não configurado. Preencha o endereço manualmente nos campos
            abaixo.
          </span>
        </p>
      )}
      {status === 'error' && (
        <p className="text-destructive mt-2 text-xs">
          Falha ao consultar endereços. Tente novamente.
        </p>
      )}
    </div>
  );
}
