import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { Body, Screen } from '@/components/ui';
import { gospelLine } from '@/lib/passage';
import { useBooks } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';

/** A book's chapters as a grid of numbers. */
export default function BookChapters() {
  const t = useTheme();
  const { book: slug } = useLocalSearchParams<{ book: string }>();
  const { data: books } = useBooks();
  const book = books?.find((b) => b.slug === slug);
  return (
    <Screen>
      <Stack.Screen options={{ title: book?.name ?? '' }} />
      {book ? (
        <>
          <Reveal style={{ gap: space.xs }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 40, color: t.text }}>{book.name}</Text>
            {gospelLine(book.slug) ? <Text style={{ fontFamily: fonts.italic, fontSize: 19, color: t.red }}>{gospelLine(book.slug)}</Text> : null}
            <Body muted>{book.chapters} chapters</Body>
          </Reveal>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
              <PressableScale
                key={n}
                onPress={() => router.push({ pathname: '/read/[book]/[chapter]', params: { book: book.slug, chapter: String(n) } })}
                scaleTo={0.9}
                style={{ width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: 21, color: t.text }}>{n}</Text>
              </PressableScale>
            ))}
          </View>
        </>
      ) : (
        <Skeleton width="100%" height={300} />
      )}
    </Screen>
  );
}
