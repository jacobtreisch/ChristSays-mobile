import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Share, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { track } from '@/lib/analytics';
import { useSavedIds, useToggleSaved } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';
import type { Passage, Verse } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { SmallCaps } from './ornament';
import { GlassSurface } from './ui';

/**
 * Verses with the words of Jesus in red, the way red-letter Bibles print them. Verse numbers are small and gold.
 * Red is used for nothing else in the app, so it always means "He said this".
 */
export function RedLetters({
  verses,
  size = 21,
  numbers = true,
  center,
  style,
  highlight,
  onVersePress,
}: {
  verses: Verse[];
  size?: number;
  numbers?: boolean;
  center?: boolean;
  style?: StyleProp<TextStyle>;
  highlight?: number | null;
  onVersePress?: (v: Verse) => void;
}) {
  const t = useTheme();
  return (
    <Text
      style={[{ fontFamily: fonts.scripture, fontSize: size, lineHeight: size * 1.4, color: t.text }, center && { textAlign: 'center' }, style]}
      selectable>
      {verses.map((v, i) => (
        <Text
          key={v.verseId}
          onPress={onVersePress ? () => onVersePress(v) : undefined}
          style={highlight === v.verseId ? { backgroundColor: t.dark ? 'rgba(201,168,107,0.20)' : 'rgba(164,131,75,0.18)' } : undefined}>
          {numbers && verses.length > 1 ? (
            <Text style={{ fontFamily: fonts.bodyMedium, fontSize: size * 0.55, color: t.gold }}>{`${i === 0 ? '' : '  '}${v.verse} `}</Text>
          ) : i > 0 ? (
            ' '
          ) : null}
          {v.segments.map((s, k) => (
            <Text key={k} style={s.j ? { color: t.red } : undefined}>
              {s.t}
            </Text>
          ))}
        </Text>
      ))}
    </Text>
  );
}

/** Only the words of Jesus in a passage, for short previews. Falls back to the whole text. */
export function redWords(p: Passage): string {
  return p.verses.flatMap((v) => v.segments.filter((s) => s.j).map((s) => s.t)).join(' ').trim() || p.text;
}

export function shareText(p: Passage): string {
  const words = p.verses.map((v) => v.text).join(' ');
  return `${words}\n\n${p.reference} (World English Bible)\nShared from Christ Says`;
}

export function sharePassage(p: Passage) {
  tap();
  Share.share({ message: shareText(p) })
    .then((r) => {
      if (r.action === Share.sharedAction) track('passage_shared', { as: 'text' });
    })
    .catch(() => undefined);
}

/** A bookmark that keeps the passage in the person's saved verses. */
export function SaveButton({ passage, tint, size = 21 }: { passage: Passage; tint?: string; size?: number }) {
  const t = useTheme();
  const { data: ids } = useSavedIds();
  const toggle = useToggleSaved();
  const saved = ids?.has(passage.verseId) ?? false;
  return (
    <PressableScale
      hitSlop={10}
      scaleTo={0.85}
      accessibilityRole="button"
      accessibilityLabel={saved ? 'Remove from saved verses' : 'Save this verse'}
      onPress={() => {
        tap(saved ? 'light' : 'success');
        toggle.mutate({ verseId: passage.verseId, endVerseId: passage.endVerseId, saved: !saved });
      }}>
      <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={size} color={saved ? t.gold : (tint ?? t.textMuted)} />
    </PressableScale>
  );
}

export function openChapter(p: { bookSlug: string; chapter: number; verseId?: number }) {
  router.push({ pathname: '/read/[book]/[chapter]', params: { book: p.bookSlug, chapter: String(p.chapter), verse: p.verseId ? String(p.verseId) : undefined } });
}

/** A floating Liquid Glass bar with Share, Save and Read the chapter. `onShare` replaces the plain text share. */
export function PassageActions({ passage, onShare }: { passage: Passage; onShare?: () => void }) {
  const t = useTheme();
  return (
    <GlassSurface style={styles.bar} interactive>
      <PressableScale onPress={onShare ?? (() => sharePassage(passage))} haptic accessibilityRole="button" accessibilityLabel="Share" style={styles.action}>
        <Ionicons name="share-outline" size={19} color={t.text} />
      </PressableScale>
      <View style={[styles.divider, { backgroundColor: t.border }]} />
      <View style={styles.action}>
        <SaveButton passage={passage} tint={t.text} size={19} />
      </View>
      <View style={[styles.divider, { backgroundColor: t.border }]} />
      <PressableScale onPress={() => openChapter(passage)} haptic accessibilityRole="button" style={[styles.action, { flexDirection: 'row', gap: 6, paddingHorizontal: space.md }]}>
        <Ionicons name="book-outline" size={18} color={t.text} />
        <Text style={{ fontFamily: fonts.body, fontSize: 16, color: t.text }}>Read the chapter</Text>
      </PressableScale>
    </GlassSurface>
  );
}

/**
 * A passage as an excerpt on the page, not a boxed card: the reference in small capitals over a hairline, the
 * red-letter text, and quiet actions.
 */
export function PassageCard({ passage, note, size = 20 }: { passage: Passage; note?: string | null; size?: number }) {
  const t = useTheme();
  return (
    <View style={{ gap: space.md, paddingTop: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <SmallCaps color={t.accent}>{passage.reference}</SmallCaps>
        <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
          <PressableScale hitSlop={10} scaleTo={0.85} accessibilityLabel="Share" onPress={() => sharePassage(passage)}>
            <Ionicons name="share-outline" size={19} color={t.textMuted} />
          </PressableScale>
          <SaveButton passage={passage} size={19} />
        </View>
      </View>
      <RedLetters verses={passage.verses} size={size} />
      {note ? <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 16, lineHeight: 22, color: t.textMuted }}>{note}</Text> : null}
      <PressableScale onPress={() => openChapter(passage)} style={{ alignSelf: 'flex-start' }}>
        <Text style={{ color: t.accent, fontFamily: fonts.bodyItalic, fontSize: 16 }}>Read it in context</Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', borderRadius: 999, paddingHorizontal: 6, height: 48, overflow: 'hidden' },
  action: { height: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  divider: { width: StyleSheet.hairlineWidth * 2, height: 20 },
});
