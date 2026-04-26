import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/get-session';
import type { PlacesAutocompleteSuggestion } from '@/lib/places/types';

const bodySchema = z.object({
  input: z.string().trim().min(1).max(200),
  sessionToken: z.string().trim().min(1).max(64),
});

type AutocompleteResponse =
  | { ok: true; suggestions: PlacesAutocompleteSuggestion[] }
  | { ok: false; reason: 'unauthorized' | 'invalid' | 'unconfigured' | 'upstream' };

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json<AutocompleteResponse>(
      { ok: false, reason: 'unauthorized' },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<AutocompleteResponse>(
      { ok: false, reason: 'invalid' },
      { status: 400 },
    );
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<AutocompleteResponse>(
      { ok: false, reason: 'invalid' },
      { status: 400 },
    );
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || apiKey === 'placeholder' || apiKey.length < 10) {
    return NextResponse.json<AutocompleteResponse>({ ok: false, reason: 'unconfigured' });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
  url.searchParams.set('input', parsed.data.input);
  url.searchParams.set('sessiontoken', parsed.data.sessionToken);
  url.searchParams.set('components', 'country:br');
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('key', apiKey);

  try {
    const res = await fetch(url.toString(), { cache: 'no-store' });
    const data = await res.json();
    if (data.status === 'REQUEST_DENIED') {
      return NextResponse.json<AutocompleteResponse>({ ok: false, reason: 'unconfigured' });
    }
    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return NextResponse.json<AutocompleteResponse>({ ok: false, reason: 'upstream' });
    }
    type Prediction = { description: string; place_id: string };
    const suggestions = (data.predictions ?? [])
      .slice(0, 6)
      .map((p: Prediction) => ({ description: p.description, place_id: p.place_id }));
    return NextResponse.json<AutocompleteResponse>({ ok: true, suggestions });
  } catch {
    return NextResponse.json<AutocompleteResponse>({ ok: false, reason: 'upstream' });
  }
}
