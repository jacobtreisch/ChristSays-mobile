import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { track } from './analytics';
import { api } from './api';
import { localDate } from './dates';
import type { AskResult, Block, Book, Chapter, Daily, Prayer, PrayerCategory, ReportReason, SavedVerse, Stats, Topic, WallPost } from './types';

export const keys = {
  daily: (date: string) => ['daily', date] as const,
  recent: (date: string) => ['daily', 'recent', date] as const,
  topics: ['ask', 'topics'] as const,
  ask: (q: string, topic: string | null) => ['ask', q, topic] as const,
  books: ['bible', 'books'] as const,
  chapter: (book: string, chapter: number) => ['bible', book, chapter] as const,
  prayers: (status: string) => ['prayers', status] as const,
  prayer: (id: string) => ['prayer', id] as const,
  stats: ['stats'] as const,
  saved: ['saved'] as const,
  savedIds: ['saved', 'ids'] as const,
  wall: (mine: boolean) => ['wall', mine ? 'mine' : 'all'] as const,
  blocks: ['blocks'] as const,
};

// ===== The daily saying =====

export function useDaily(date = localDate()) {
  return useQuery({ queryKey: keys.daily(date), queryFn: () => api<Daily>(`/daily?date=${date}`), staleTime: 60 * 60_000 });
}

export function useRecent(date = localDate()) {
  return useQuery({ queryKey: keys.recent(date), queryFn: () => api<Daily[]>(`/daily/recent?date=${date}&days=6`), staleTime: 60 * 60_000 });
}

// ===== Ask the Gospels =====

export function useTopics() {
  return useQuery({ queryKey: keys.topics, queryFn: () => api<Topic[]>('/ask/topics'), staleTime: Infinity });
}

export function useAsk(q: string, topic: string | null) {
  const query = q.trim();
  return useQuery({
    queryKey: keys.ask(query, topic),
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (topic) params.set('topic', topic);
      const result = await api<AskResult>(`/ask?${params}`, { signal });
      // Never the words they typed: only whether it found anything, and the fixed topic they picked, if any.
      const count = result.passages.length + result.moreWords.length;
      track('ask_searched', { had_results: count > 0, result_count: count, typed: !!query, topic: topic ?? null });
      return result;
    },
    enabled: query.length >= 2 || !!topic,
    placeholderData: keepPreviousData,
    staleTime: 10 * 60_000,
  });
}

// ===== The reader =====

export function useBooks() {
  return useQuery({ queryKey: keys.books, queryFn: () => api<Book[]>('/bible/books'), staleTime: Infinity });
}

export function useChapter(book: string, chapter: number) {
  return useQuery({
    queryKey: keys.chapter(book, chapter),
    queryFn: () => api<Chapter>(`/bible/${book}/${chapter}`),
    staleTime: Infinity,
    enabled: !!book && chapter > 0,
  });
}

// ===== Prayers =====

export type PrayerStatus = 'praying' | 'answered';

export function usePrayers(status: PrayerStatus) {
  return useQuery({ queryKey: keys.prayers(status), queryFn: () => api<Prayer[]>(`/prayers?status=${status}`) });
}

export function usePrayer(id: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.prayer(id),
    queryFn: () => api<Prayer>(`/prayers/${id}`),
    // Show what the list already has while the full prayer loads.
    initialData: () =>
      (['praying', 'answered'] as const)
        .flatMap((s) => qc.getQueryData<Prayer[]>(keys.prayers(s)) ?? [])
        .find((p) => p.prayerId === id),
  });
}

export function useStats() {
  return useQuery({ queryKey: keys.stats, queryFn: () => api<Stats>(`/me/stats?date=${localDate()}`) });
}

function usePrayerChanged() {
  const qc = useQueryClient();
  return (prayer?: Prayer) => {
    if (prayer) qc.setQueryData(keys.prayer(prayer.prayerId), prayer);
    qc.invalidateQueries({ queryKey: ['prayers'] });
    qc.invalidateQueries({ queryKey: keys.stats });
  };
}

export type PrayerInput = { title: string; details?: string | null; category: PrayerCategory; verseId?: number | null };

export function useCreatePrayer() {
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (input: PrayerInput) => api<Prayer>('/prayers', { body: input }),
    onSuccess: (_, input) => {
      track('prayer_added', { category: input.category, has_verse: !!input.verseId });
      changed();
    },
  });
}

export function useUpdatePrayer(id: string) {
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (input: Partial<PrayerInput>) => api<Prayer>(`/prayers/${id}`, { method: 'PATCH', body: input }),
    onSuccess: changed,
  });
}

export function usePrayed() {
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (id: string) => api<Prayer>(`/prayers/${id}/prayed`, { body: { date: localDate() } }),
    onSuccess: () => {
      track('prayer_prayed');
      changed();
    },
  });
}

export function useAnswered(id: string) {
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (input: { answered: boolean; note?: string | null }) => api<Prayer>(`/prayers/${id}/answered`, { body: input }),
    onSuccess: (_, input) => {
      if (input.answered) track('prayer_answered', { has_note: !!input.note?.trim() });
      changed();
    },
  });
}

export function useDeletePrayer() {
  const qc = useQueryClient();
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (id: string) => api<void>(`/prayers/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: keys.prayer(id) });
      changed();
    },
  });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<Stats>('/me/checkin', { body: { date: localDate() } }),
    onSuccess: (stats) => {
      track('daily_amen_tapped');
      qc.setQueryData(keys.stats, stats);
    },
  });
}

// ===== Saved verses =====

export function useSaved() {
  return useQuery({ queryKey: keys.saved, queryFn: () => api<SavedVerse[]>('/saved') });
}

export function useSavedIds() {
  return useQuery({ queryKey: keys.savedIds, queryFn: () => api<number[]>('/saved/ids'), select: (ids) => new Set(ids) });
}

/** Saves or un-saves a passage. Updates the heart straight away and puts it back if the server says no. */
export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ verseId, endVerseId, saved }: { verseId: number; endVerseId?: number; saved: boolean }) =>
      saved
        ? api<void>(`/saved/${verseId}`, { method: 'PUT', body: { endVerseId: endVerseId && endVerseId !== verseId ? endVerseId : null } })
        : api<void>(`/saved/${verseId}`, { method: 'DELETE' }),
    onMutate: async ({ verseId, saved }) => {
      await qc.cancelQueries({ queryKey: keys.savedIds });
      const before = qc.getQueryData<number[]>(keys.savedIds);
      qc.setQueryData<number[]>(keys.savedIds, (ids = []) => (saved ? [...ids, verseId] : ids.filter((i) => i !== verseId)));
      return { before };
    },
    onError: (_e, _v, ctx) => qc.setQueryData(keys.savedIds, ctx?.before),
    onSuccess: (_, { saved }) => {
      if (saved) track('verse_saved');
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.saved });
      qc.invalidateQueries({ queryKey: keys.stats });
    },
  });
}

// ===== The prayer wall =====

const WALL_PAGE = 30;

/** The wall, newest first, a page at a time. */
export function useWall(mine: boolean) {
  return useInfiniteQuery({
    queryKey: keys.wall(mine),
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      if (pageParam) params.set('before', pageParam);
      if (mine) params.set('mine', 'true');
      return api<WallPost[]>(`/wall?${params}`);
    },
    initialPageParam: '',
    getNextPageParam: (last) => (last.length < WALL_PAGE ? undefined : last[last.length - 1].createdAt),
  });
}

type WallPages = InfiniteData<WallPost[], string>;

/** Swaps a post in every cached page of the wall (or drops it when `post` is null). */
function useWallCache() {
  const qc = useQueryClient();
  return (postId: string, post: WallPost | null) => {
    for (const mine of [false, true]) {
      qc.setQueryData<WallPages>(keys.wall(mine), (data) =>
        data
          ? { ...data, pages: data.pages.map((page) => (post ? page.map((p) => (p.postId === postId ? post : p)) : page.filter((p) => p.postId !== postId))) }
          : data,
      );
    }
  };
}

export function useCreateWallPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { body: string; anonymous: boolean }) => api<WallPost>('/wall', { body: input }),
    onSuccess: (_, input) => {
      track('wall_post_created', { anonymous: input.anonymous });
      return qc.invalidateQueries({ queryKey: ['wall'] });
    },
  });
}

/** "Praying" on a post, or taking it back. The count changes at once and goes back if the server says no. */
export function usePraying() {
  const qc = useQueryClient();
  const swap = useWallCache();
  return useMutation({
    mutationFn: ({ post, praying }: { post: WallPost; praying: boolean }) =>
      api<WallPost>(`/wall/${post.postId}/praying`, { method: praying ? 'POST' : 'DELETE' }),
    onMutate: async ({ post, praying }) => {
      await qc.cancelQueries({ queryKey: ['wall'] });
      swap(post.postId, { ...post, iPrayed: praying, prayingCount: Math.max(0, post.prayingCount + (praying ? 1 : -1)) });
      return { post };
    },
    onError: (_e, _v, ctx) => ctx && swap(ctx.post.postId, ctx.post),
    onSuccess: (post, { praying }) => {
      if (praying) track('wall_praying_tapped');
      swap(post.postId, post);
    },
  });
}

export function useDeleteWallPost() {
  const swap = useWallCache();
  return useMutation({
    mutationFn: (postId: string) => api<void>(`/wall/${postId}`, { method: 'DELETE' }),
    onSuccess: (_, postId) => swap(postId, null),
  });
}

/** Reports a post. It disappears from your wall straight away. */
export function useReportWallPost() {
  const swap = useWallCache();
  return useMutation({
    mutationFn: ({ postId, reason }: { postId: string; reason: ReportReason }) => api<void>(`/wall/${postId}/report`, { body: { reason } }),
    onSuccess: (_, { postId, reason }) => {
      track('wall_post_reported', { reason });
      swap(postId, null);
    },
  });
}

/** Blocks whoever wrote a post: their posts leave your wall, and yours leave theirs. */
export function useBlockAuthor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => api<Block>(`/wall/${postId}/block`, { method: 'POST' }),
    onSuccess: () => {
      track('wall_author_blocked');
      qc.invalidateQueries({ queryKey: ['wall'] });
      qc.invalidateQueries({ queryKey: keys.blocks });
    },
  });
}

export function useBlocks() {
  return useQuery({ queryKey: keys.blocks, queryFn: () => api<Block[]>('/me/blocks') });
}

export function useUnblock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (blockId: string) => api<void>(`/me/blocks/${blockId}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.blocks });
      qc.invalidateQueries({ queryKey: ['wall'] });
    },
  });
}
