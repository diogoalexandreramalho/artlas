import { useQuery } from '@tanstack/react-query';

import { request } from '@/lib/api';
import type { Movement } from '@/features/movements/types';

/** `GET /movements`: the 15 editorial movements with their artists and works. */
export function useMovements() {
  return useQuery<Movement[]>({
    queryKey: ['movements'],
    queryFn: () => request<Movement[]>('/movements', { auth: false }),
    staleTime: 5 * 60 * 1000,
  });
}

/** Same rule as the backend's `movement_slug`: 'De Stijl' → 'de-stijl'.
 *  Used as the `/movements#<slug>` anchor. */
export function movementSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
