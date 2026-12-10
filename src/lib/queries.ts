import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from './api';
import { localDate } from './dates';
import type { AskResult, Book, Chapter, Daily, Prayer, PrayerCategory, SavedVerse, Stats, Topic } from './types';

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
    queryFn: ({ signal }) => {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (topic) params.set('topic', topic);
      return api<AskResult>(`/ask?${params}`, { signal });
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
    onSuccess: changed,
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
    onSuccess: changed,
  });
}

export function useAnswered(id: string) {
  const changed = usePrayerChanged();
  return useMutation({
    mutationFn: (input: { answered: boolean; note?: string | null }) => api<Prayer>(`/prayers/${id}/answered`, { body: input }),
    onSuccess: changed,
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
    onSuccess: (stats) => qc.setQueryData(keys.stats, stats),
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
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.saved });
      qc.invalidateQueries({ queryKey: keys.stats });
    },
  });
}
