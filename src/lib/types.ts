// Shapes returned by the Christ Says API (/api/v1). Kept by hand in step with the C# records.

export interface User {
  userId: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string;
  onboarded: boolean;
  hasPassword: boolean;
  linkedProviders: string[];
}

export interface AuthTokens {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export interface AuthResult {
  tokens: AuthTokens;
  user: User;
  isNewUser: boolean;
}

/** A run of verse text. j is true for the words of Jesus (red letters). */
export interface Segment {
  t: string;
  j: boolean;
}

export interface Verse {
  verseId: number;
  book: string;
  bookSlug: string;
  chapter: number;
  verse: number;
  text: string;
  hasJesusWords: boolean;
  segments: Segment[];
}

export interface Passage {
  reference: string;
  bookSlug: string;
  chapter: number;
  startVerse: number;
  endVerse: number;
  verseId: number;
  endVerseId: number;
  text: string;
  verses: Verse[];
}

export interface Daily {
  date: string;
  number: number;
  title: string;
  reflection: string;
  prayer: string;
  passage: Passage;
  translation: string;
}

export interface Topic {
  slug: string;
  name: string;
  icon: string;
  heading: string;
}

export interface AskResult {
  query: string;
  topic: Topic | null;
  passages: Passage[];
  moreWords: Passage[];
  bibleLoaded: boolean;
}

export interface Book {
  bookId: number;
  code: string;
  name: string;
  slug: string;
  testament: 'OT' | 'NT';
  chapters: number;
  isGospel: boolean;
}

export interface Chapter {
  book: Book;
  chapter: number;
  previousChapter: number | null;
  nextChapter: number | null;
  verses: Verse[];
}

export type PrayerCategory = 'family' | 'friends' | 'health' | 'work' | 'guidance' | 'gratitude' | 'faith' | 'world' | 'other';

export interface Prayer {
  prayerId: string;
  title: string;
  details: string | null;
  category: PrayerCategory;
  createdAt: string;
  updatedAt: string;
  lastPrayedAt: string | null;
  prayedCount: number;
  answeredAt: string | null;
  answerNote: string | null;
  verse: Passage | null;
}

export interface Streak {
  current: number;
  best: number;
  prayedToday: boolean;
  totalDays: number;
  lastSevenDays: { date: string; prayed: boolean }[];
}

export interface Stats {
  streak: Streak;
  praying: number;
  answered: number;
  saved: number;
}

export interface SavedVerse {
  verseId: number;
  savedAt: string;
  note: string | null;
  passage: Passage;
}

/** A prayer request on the prayer wall. authorName is the author's first name, or null when they posted anonymously. */
export interface WallPost {
  postId: string;
  body: string;
  authorName: string | null;
  anonymous: boolean;
  isMine: boolean;
  prayingCount: number;
  iPrayed: boolean;
  createdAt: string;
  /** Only ever true on your own posts: it was hidden after people reported it. */
  hidden: boolean;
}

export interface Block {
  blockId: string;
  label: string;
  createdAt: string;
}

export type ReportReason = 'spam' | 'offensive' | 'harassment' | 'not_a_prayer' | 'other';
