import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { ApiError, request } from '@/lib/api';
import { useAuth } from '@/features/auth/AuthContext';
import type { Artwork } from '@/features/search/types';
import type { WishlistItem } from '@/features/wishlist/types';

type ToggleVars = { artwork: Artwork; saved: boolean };

/** The signed-in user's wishlist plus an optimistic save/unsave toggle.
 *
 * Shared by every heart in the app so they stay in sync through the one
 * `['wishlist']` query. Logged out: `items` is empty and callers should send
 * the user to /login instead of calling `toggle`. */
export function useWishlist() {
  const { user, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: () => request<WishlistItem[]>('/wishlist'),
    enabled: !!user,
  });
  const items = useMemo(() => query.data ?? [], [query.data]);
  const savedIds = useMemo(() => new Set(items.map((it) => it.artwork.id)), [items]);

  const mutation = useMutation<void, ApiError, ToggleVars, { previous?: WishlistItem[] }>({
    mutationFn: ({ artwork, saved }) =>
      saved
        ? request<void>(`/wishlist/${artwork.id}`, { method: 'DELETE' })
        : request<void>('/wishlist', { method: 'POST', body: { artwork_id: artwork.id } }).then(
            () => undefined,
          ),
    onMutate: async ({ artwork, saved }) => {
      await queryClient.cancelQueries({ queryKey: ['wishlist'] });
      const previous = queryClient.getQueryData<WishlistItem[]>(['wishlist']);
      queryClient.setQueryData<WishlistItem[]>(['wishlist'], (curr = []) =>
        saved
          ? curr.filter((it) => it.artwork.id !== artwork.id)
          : [{ id: -1, artwork, notes: null }, ...curr],
      );
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(['wishlist'], ctx.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  return {
    user,
    authLoading,
    items,
    isLoading: query.isLoading,
    isSaved: (id: number) => savedIds.has(id),
    toggle: (artwork: Artwork) => mutation.mutate({ artwork, saved: savedIds.has(artwork.id) }),
    isPending: mutation.isPending,
  };
}
