import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/get-session';
import { extractPlaceDetails } from '@/lib/places/extract';
import type { GooglePlacesDetailsRaw, PlaceDetails } from '@/lib/places/types';

const bodySchema = z.object({
  placeId: z.string().trim().min(1).max(200),
  sessionToken: z.string().trim().min(1).max(64),
});

type DetailsResponse =
  | { ok: true; details: PlaceDetails }
  | { ok: false; reason: 'unauthorized' | 'invalid' | 'unconfigured' | 'upstream' };

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json<DetailsResponse>(
      { ok: false, reason: 'unauthorized' },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<DetailsResponse>({ ok: false, reason: 'invalid' }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<DetailsResponse>({ ok: false, reason: 'invalid' }, { status: 400 });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey || apiKey === 'placeholder' || apiKey.length < 10) {
    return NextResponse.json<DetailsResponse>({ ok: false, reason: 'unconfigured' });
  }

  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
  url.searchParams.set('place_id', parsed.data.placeId);
  url.searchParams.set('sessiontoken', parsed.data.sessionToken);
  url.searchParams.set('fields', 'address_components,geometry,formatted_address,place_id');
  url.searchParams.set('language', 'pt-BR');
  url.searchParams.set('key', apiKey);

  try {
    const res = await fetch(url.toString(), { cache: 'no-store' });
    const data = await res.json();
    if (data.status === 'REQUEST_DENIED') {
      return NextResponse.json<DetailsResponse>({ ok: false, reason: 'unconfigured' });
    }
    if (data.status !== 'OK' || !data.result) {
      return NextResponse.json<DetailsResponse>({ ok: false, reason: 'upstream' });
    }
    const details = extractPlaceDetails(data.result as GooglePlacesDetailsRaw);
    return NextResponse.json<DetailsResponse>({ ok: true, details });
  } catch {
    return NextResponse.json<DetailsResponse>({ ok: false, reason: 'upstream' });
  }
}
