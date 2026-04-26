import { NextResponse } from 'next/server';
import { getPublishedNeighborhoods } from '@/lib/properties/public-queries';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const cidade = url.searchParams.get('cidade')?.trim();
  if (!cidade) {
    return NextResponse.json({ neighborhoods: [] });
  }
  const neighborhoods = await getPublishedNeighborhoods(cidade);
  return NextResponse.json({ neighborhoods });
}
