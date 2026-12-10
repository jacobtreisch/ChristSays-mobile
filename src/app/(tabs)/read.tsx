import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { LoadError } from '@/components/states';
import { TabScreen } from '@/components/tab-screen';
import { Segmented, SectionHeader } from '@/components/ui';
import { gospelLine } from '@/lib/passage';
import { useBooks } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { Book } from '@/lib/types';

const openBook = (b: Book) =>
  b.chapters === 1
    ? router.push({ pathname: '/read/[book]/[chapter]', params: { book: b.slug, chapter: '1' } })
    : router.push({ pathname: '/read/[book]', params: { book: b.slug } });

/** The four Gospels up front, in red letters, and the rest of the World English Bible below. */
export default function Read() {
  const t = useTheme();
  const books = useBooks();
  const [testament, setTestament] = useState<'NT' | 'OT'>('NT');
  const gospels = books.data?.filter((b) => b.isGospel) ?? [];
  const rest = books.data?.filter((b) => !b.isGospel && b.testament === testament) ?? [];

  return (
    <TabScreen title="Gospels" refreshing={books.isRefetching} onRefresh={() => void books.refetch()}>
      {books.error && !books.data ? <LoadError error={books.error} onRetry={() => void books.refetch()} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {books.data
          ? gospels.map((b, i) => (
              <Reveal key={b.slug} index={i} style={{ width: '47.5%' }}>
                <GospelCard book={b} index={i} />
              </Reveal>
            ))
          : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} width="47.5%" height={170} style={{ borderRadius: radius.lg }} />)}
      </View>

      {books.data ? (
        <Reveal index={4} style={{ gap: space.md }}>
          <SectionHeader title="The whole Bible" subtitle="World English Bible, with the words of Jesus in red" />
          <Segmented
            options={[
              { key: 'NT', label: 'New Testament' },
              { key: 'OT', label: 'Old Testament' },
            ]}
            value={testament}
            onChange={setTestament}
          />
          <View style={[{ borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }, shadow(t, 1)]}>
            {rest.map((b, i) => (
              <PressableScale
                key={b.slug}
                onPress={() => openBook(b)}
                scaleTo={0.99}
                style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: space.lg, borderBottomWidth: i === rest.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                <Text style={{ flex: 1, fontFamily: fonts.displaySemi, fontSize: 19, color: t.text }}>{b.name}</Text>
                <Text style={{ color: t.textFaint, fontSize: 13, marginRight: space.sm }}>
                  {b.chapters} {b.chapters === 1 ? 'chapter' : 'chapters'}
                </Text>
                <Ionicons name="chevron-forward" size={15} color={t.textFaint} />
              </PressableScale>
            ))}
          </View>
        </Reveal>
      ) : null}
    </TabScreen>
  );
}

const SHADES: readonly (readonly [string, string])[] = [
  ['#2B1419', '#6E1F2A'],
  ['#1E1A2B', '#4A2C4F'],
  ['#2A1B12', '#7A4A1E'],
  ['#14202B', '#2C4A63'],
];

function GospelCard({ book, index }: { book: Book; index: number }) {
  const t = useTheme();
  return (
    <PressableScale onPress={() => openBook(book)} haptic style={[{ borderRadius: radius.lg }, shadow(t, 2)]}>
      <LinearGradient colors={SHADES[index % 4]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 170, borderRadius: radius.lg, padding: space.lg, justifyContent: 'space-between', overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -30, top: -30, width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(226,194,122,0.10)' }} />
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius.lg, borderWidth: 1, borderColor: 'rgba(226,194,122,0.22)' }]} pointerEvents="none" />
        <Text style={{ color: t.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.6 }}>{book.chapters} CHAPTERS</Text>
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, color: '#FFF8F0' }}>{book.name}</Text>
          <Text style={{ fontFamily: fonts.italic, fontSize: 15, lineHeight: 18, color: 'rgba(255,248,240,0.75)' }}>{gospelLine(book.slug)}</Text>
        </View>
      </LinearGradient>
    </PressableScale>
  );
}
