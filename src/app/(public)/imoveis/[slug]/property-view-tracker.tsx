'use client';

import { useEffect } from 'react';
import { track } from '@/lib/analytics/track-client';

type Props = {
  propertyId: string;
  path: string;
};

export function PropertyViewTracker({ propertyId, path }: Props) {
  useEffect(() => {
    track({ event_type: 'property_view', path, property_id: propertyId });
  }, [propertyId, path]);
  return null;
}
