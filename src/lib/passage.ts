import type { Passage, Verse } from './types';

/** One verse as a passage, so it can be saved, shared or prayed over like any other passage. */
export function verseAsPassage(v: Verse): Passage {
  return {
    reference: `${v.book} ${v.chapter}:${v.verse}`,
    bookSlug: v.bookSlug,
    chapter: v.chapter,
    startVerse: v.verse,
    endVerse: v.verse,
    verseId: v.verseId,
    endVerseId: v.verseId,
    text: v.text,
    verses: [v],
  };
}

const GOSPEL_LINES: Record<string, string> = {
  matthew: 'The King and His kingdom',
  mark: 'The servant who came to serve',
  luke: 'The friend of sinners',
  john: 'The Word made flesh',
};

export function gospelLine(slug: string): string | undefined {
  return GOSPEL_LINES[slug];
}
