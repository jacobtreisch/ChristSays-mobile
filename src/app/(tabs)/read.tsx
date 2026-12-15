import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { Cross, SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { LoadError } from '@/components/states';
import { Segmented, SectionHeader } from '@/components/ui';
import { gospelLine } from '@/lib/passage';
import { useBooks } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';
import type { Book } from '@/lib/types';

const openBook = (b: Book) =>
  b.chapters === 1
    ? router.push({ pathname: '/read/[book]/[chapter]', params: { book: b.slug, chapter: '1' } })
    : router.push({ pathname: '/read/[book]', params: { book: b.slug } });

const NUMERALS = ['I', 'II', 'III', 'IV'];

/** The four Gospels up front as book plates, and the rest of the World English Bible below as a table of contents. */
export default function Read() {
  const t = useTheme();
  const books = useBooks();
  const [testament, setTestament] = useState<'NT' | 'OT'>('NT');
  const gospels = books.data?.filter((b) => b.isGospel) ?? [];
  const rest = books.data?.filter((b) => !b.isGospel && b.testament === testament) ?? [];

  return (
    <Page
      eyebrow="World English Bible"
      title="The Gospels"
      subtitle="Four tellings of one life, with every word He spoke in red."
      refreshing={books.isRefetching}
      onRefresh={() => void books.refetch()}>
      {books.error && !books.data ? <LoadError error={books.error} onRetry={() => void books.refetch()} /> : null}

      <View style={{ gap: space.md }}>
        {books.data
          ? gospels.map((b, i) => (
              <Reveal key={b.slug} index={i}>
                <BookPlate book={b} numeral={NUMERALS[i] ?? ''} />
              </Reveal>
            ))
          : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} width="100%" height={112} />)}
      </View>

      {books.data ? (
        <Reveal index={4} style={{ gap: space.md }}>
          <SectionHeader title="The whole Bible" subtitle="With the words of Jesus in red wherever He speaks" />
          <Segmented
            options={[
              { key: 'NT', label: 'New Testament' },
              { key: 'OT', label: 'Old Testament' },
            ]}
            value={testament}
            onChange={setTestament}
          />
          <View>
            {rest.map((b, i) => (
              <PressableScale
                key={b.slug}
                onPress={() => openBook(b)}
                scaleTo={0.99}
                style={{
                  flexDirection: 'row',
                  alignItems: 'baseline',
                  paddingVertical: 13,
                  borderBottomWidth: i === rest.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  borderBottomColor: t.border,
                }}>
                <Text style={{ flex: 1, fontFamily: fonts.displaySemi, fontSize: 20, color: t.text }}>{b.name}</Text>
                <Text style={{ fontFamily: fonts.bodyItalic, color: t.textFaint, fontSize: 15, marginRight: space.sm }}>
                  {b.chapters} {b.chapters === 1 ? 'chapter' : 'chapters'}
                </Text>
                <Ionicons name="chevron-forward" size={14} color={t.textFaint} />
              </PressableScale>
            ))}
          </View>
        </Reveal>
      ) : null}
    </Page>
  );
}

/** A Gospel as the plate inside a fine book's cover: paper, a thin gold frame set in from the edge, the name in the middle. */
function BookPlate({ book, numeral }: { book: Book; numeral: string }) {
  const t = useTheme();
  return (
    <PressableScale onPress={() => openBook(book)} haptic scaleTo={0.98} style={{ borderRadius: radius.sm, backgroundColor: t.surface, padding: 6 }}>
      <View
        style={{
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderColor: t.gold,
          borderRadius: 2,
          paddingVertical: space.lg,
          paddingHorizontal: space.lg,
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.lg,
        }}>
        <View style={{ width: 34, alignItems: 'center', gap: 6 }}>
          <Cross size={14} />
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 15, color: t.gold }}>{numeral}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: t.text }}>{book.name}</Text>
          <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 16, lineHeight: 21, color: t.textMuted }}>{gospelLine(book.slug)}</Text>
        </View>
        <SmallCaps size={10} color={t.gold} style={{ textAlign: 'right' }}>
          {`${book.chapters}\nch.`}
        </SmallCaps>
      </View>
    </PressableScale>
  );
}
