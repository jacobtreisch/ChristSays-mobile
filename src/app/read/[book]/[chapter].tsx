import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale, Skeleton, tap } from '@/components/motion';
import { Ornament, SmallCaps } from '@/components/ornament';
import { RedLetters, SaveButton, sharePassage } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { GlassSurface } from '@/components/ui';
import { verseAsPassage } from '@/lib/passage';
import { useChapter } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';
import type { Verse } from '@/lib/types';

/**
 * A chapter in red letters. Tap a verse to save it, share it or pray about it.
 * Opened from a passage, the verse it came from is lit in gold.
 */
export default function ChapterReader() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ book: string; chapter: string; verse?: string }>();
  const chapterNo = Number(params.chapter) || 1;
  const { data, error, refetch } = useChapter(params.book, chapterNo);
  const [selected, setSelected] = useState<Verse | null>(null);
  const highlight = selected?.verseId ?? (params.verse ? Number(params.verse) : null);

  const go = (n: number | null) => {
    if (!n || !data) return;
    tap('select');
    router.replace({ pathname: '/read/[book]/[chapter]', params: { book: data.book.slug, chapter: String(n) } });
  };

  const title = data ? `${data.book.name} ${data.chapter}` : '';
  const passage = selected ? verseAsPassage(selected) : null;

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Stack.Screen options={{ title }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: space.xl, paddingBottom: insets.bottom + 120, gap: space.xl }}>
        {data ? (
          <>
            <View style={{ alignItems: 'center', gap: 2, marginBottom: space.sm }}>
              <SmallCaps center color={t.gold}>
                {data.book.name}
              </SmallCaps>
              <Text style={{ fontFamily: fonts.display, fontSize: 64, lineHeight: 70, color: t.text }}>{data.chapter}</Text>
              <Ornament width={90} />
            </View>
            <RedLetters
              verses={data.verses}
              size={21}
              highlight={highlight}
              onVersePress={(v) => {
                tap('select');
                setSelected((s) => (s?.verseId === v.verseId ? null : v));
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.lg }}>
              <ChapterButton label="Previous" icon="chevron-back" disabled={!data.previousChapter} onPress={() => go(data.previousChapter)} />
              <ChapterButton label="Next" icon="chevron-forward" disabled={!data.nextChapter} onPress={() => go(data.nextChapter)} trailing />
            </View>
            <Text style={{ textAlign: 'center', color: t.textFaint, fontSize: 12 }}>World English Bible · Public domain</Text>
          </>
        ) : error ? (
          <LoadError error={error} onRetry={() => void refetch()} />
        ) : (
          <View style={{ gap: space.md }}>
            {Array.from({ length: 10 }, (_, i) => (
              <Skeleton key={i} width={i % 3 === 2 ? '70%' : '100%'} height={20} />
            ))}
          </View>
        )}
      </ScrollView>

      {passage ? (
        <Animated.View entering={FadeInDown.duration(220)} exiting={FadeOutDown.duration(180)} style={{ position: 'absolute', left: space.lg, right: space.lg, bottom: insets.bottom + space.md }}>
          <GlassSurface style={{ borderRadius: radius.xl, padding: space.md, flexDirection: 'row', alignItems: 'center', gap: space.md, overflow: 'hidden' }}>
            <Text style={{ flex: 1, fontFamily: fonts.displaySemi, fontSize: 18, color: t.text, paddingLeft: space.sm }}>{passage.reference}</Text>
            <BarButton icon="share-outline" label="Share" onPress={() => sharePassage(passage)} />
            <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <SaveButton passage={passage} size={21} />
            </View>
            <BarButton
              icon="hand-left-outline"
              label="Pray"
              onPress={() => router.push({ pathname: '/prayer/new', params: { verseId: String(passage.verseId), reference: passage.reference } })}
            />
            <BarButton icon="close" label="Close" onPress={() => setSelected(null)} />
          </GlassSurface>
        </Animated.View>
      ) : null}
    </View>
  );
}

function BarButton({ icon, label, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} scaleTo={0.88} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={21} color={icon === 'close' ? t.textMuted : t.primary} />
    </PressableScale>
  );
}

function ChapterButton({ label, icon, disabled, onPress, trailing }: { label: string; icon: 'chevron-back' | 'chevron-forward'; disabled: boolean; onPress: () => void; trailing?: boolean }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: t.border, opacity: disabled ? 0.35 : 1 }}>
      {!trailing ? <Ionicons name={icon} size={16} color={t.text} /> : null}
      <Text style={{ color: t.text, fontFamily: fonts.bodyItalic, fontSize: 17 }}>{label}</Text>
      {trailing ? <Ionicons name={icon} size={16} color={t.text} /> : null}
    </PressableScale>
  );
}
