import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Share, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { useSavedIds, useToggleSaved } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { Passage, Verse } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { Eyebrow } from './ui';

/**
 * Verses with the words of Jesus in red, the way red-letter Bibles print them. Verse numbers are small and gold.
 * `onHero` uses colours that read on the dark gradient.
 */
export function RedLetters({
  verses,
  size = 21,
  numbers = true,
  onHero,
  style,
  highlight,
  onVersePress,
}: {
  verses: Verse[];
  size?: number;
  numbers?: boolean;
  onHero?: boolean;
  style?: StyleProp<TextStyle>;
  highlight?: number | null;
  onVersePress?: (v: Verse) => void;
}) {
  const t = useTheme();
  const black = onHero ? t.heroText : t.text;
  const red = onHero ? t.heroRed : t.red;
  const gold = onHero ? t.gold : t.accent;
  return (
    <Text style={[{ fontFamily: fonts.scripture, fontSize: size, lineHeight: size * 1.42, color: black }, style]} selectable>
      {verses.map((v, i) => (
        <Text
          key={v.verseId}
          onPress={onVersePress ? () => onVersePress(v) : undefined}
          style={highlight === v.verseId ? { backgroundColor: t.dark ? 'rgba(226,194,122,0.18)' : 'rgba(168,129,47,0.16)' } : undefined}>
          {numbers && verses.length > 1 ? (
            <Text style={{ fontFamily: undefined, fontSize: size * 0.52, fontWeight: '700', color: gold }}>
              {`${i === 0 ? '' : ' '}${v.verse} `}
            </Text>
          ) : i > 0 ? (
            ' '
          ) : null}
          {v.segments.map((s, k) => (
            <Text key={k} style={s.j ? { color: red } : undefined}>
              {s.t}
            </Text>
          ))}
        </Text>
      ))}
    </Text>
  );
}

export function shareText(p: Passage): string {
  const words = p.verses.map((v) => v.text).join(' ');
  return `${words}\n\n${p.reference} (World English Bible)\nShared from Christ Says`;
}

export function sharePassage(p: Passage) {
  tap();
  Share.share({ message: shareText(p) }).catch(() => undefined);
}

/** A heart that saves the passage to the person's saved verses. */
export function SaveButton({ passage, tint, size = 22 }: { passage: Passage; tint?: string; size?: number }) {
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
      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={size} color={saved ? (tint ?? t.red) : (tint ?? t.textMuted)} />
    </PressableScale>
  );
}

export function openChapter(p: { bookSlug: string; chapter: number; verseId?: number }) {
  router.push({ pathname: '/read/[book]/[chapter]', params: { book: p.bookSlug, chapter: String(p.chapter), verse: p.verseId ? String(p.verseId) : undefined } });
}

/** A passage on a card: reference, red-letter text, and save, share and read-in-context. */
export function PassageCard({ passage, note, size = 19 }: { passage: Passage; note?: string | null; size?: number }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, shadow(t, 1)]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Eyebrow>{passage.reference}</Eyebrow>
        <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
          <PressableScale hitSlop={10} scaleTo={0.85} accessibilityLabel="Share" onPress={() => sharePassage(passage)}>
            <Ionicons name="share-outline" size={20} color={t.textMuted} />
          </PressableScale>
          <SaveButton passage={passage} size={20} />
        </View>
      </View>
      <RedLetters verses={passage.verses} size={size} />
      {note ? <Text style={{ fontFamily: fonts.italic, fontSize: 16, color: t.textMuted }}>{note}</Text> : null}
      <PressableScale onPress={() => openChapter(passage)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
        <Text style={{ color: t.primary, fontWeight: '600', fontSize: 13 }}>Read in context</Text>
        <Ionicons name="chevron-forward" size={13} color={t.primary} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.md, borderWidth: StyleSheet.hairlineWidth },
});
