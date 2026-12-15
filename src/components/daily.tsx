import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { longDate } from '@/lib/dates';
import { useCheckIn, useStats } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';
import type { Daily } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { Ornament, SmallCaps } from './ornament';
import { PassageActions, RedLetters } from './scripture';

/**
 * The day's saying, set like the opening of a chapter: its title in italics, the words of Jesus large and centred
 * in red, the reference in small capitals, and a glass bar to share, save or read the chapter.
 */
export function DailySaying({ daily, showDate }: { daily: Daily; showDate?: boolean }) {
  const t = useTheme();
  const p = daily.passage;
  const long = p.text.length > 240;
  return (
    <View style={{ alignItems: 'center', gap: space.lg }}>
      <SmallCaps color={t.gold} center>
        {showDate ? longDate(daily.date) : 'Red letter daily'}
      </SmallCaps>
      <Text style={{ fontFamily: fonts.italic, fontSize: 24, lineHeight: 28, color: t.textMuted, textAlign: 'center' }}>{daily.title}</Text>
      <RedLetters verses={p.verses} size={long ? 24 : 30} center numbers={p.verses.length > 1} style={{ paddingHorizontal: space.xs }} />
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Ornament width={70} />
        <SmallCaps color={t.text} size={12} center>
          {p.reference}
        </SmallCaps>
      </View>
      <PassageActions passage={p} onShare={() => router.push({ pathname: '/share', params: { date: daily.date } })} />
    </View>
  );
}

/** The reflection, set as a page of a book, then the day's prayer and an Amen that marks today as a day of prayer. */
export function Reflection({ daily, canCheckIn = true }: { daily: Daily; canCheckIn?: boolean }) {
  const t = useTheme();
  const { data: stats } = useStats();
  const checkIn = useCheckIn();
  const prayed = stats?.streak.prayedToday ?? false;
  const [first, ...rest] = daily.reflection.split(' ');
  return (
    <View style={{ gap: space.xl }}>
      <View style={{ gap: space.md }}>
        <SmallCaps color={t.accent}>Reflection</SmallCaps>
        <Text style={{ fontFamily: fonts.body, fontSize: 19, lineHeight: 30, color: t.text }}>
          <Text style={{ fontFamily: fonts.bodyMedium, letterSpacing: 1.5 }}>{first.toUpperCase()}</Text> {rest.join(' ')}
        </Text>
      </View>

      <View style={{ alignItems: 'center', gap: space.lg, paddingVertical: space.lg, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: t.surface }}>
        <SmallCaps color={t.accent} center>
          A prayer for today
        </SmallCaps>
        <Text style={{ fontFamily: fonts.italic, fontSize: 24, lineHeight: 31, color: t.text, textAlign: 'center' }}>{daily.prayer}</Text>
        {canCheckIn ? (
          prayed ? (
            <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', gap: 6 }}>
              <View style={{ width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: t.accent }}>
                <Ionicons name="checkmark" size={26} color={t.accent} />
              </View>
              <Animated.Text entering={FadeIn.delay(150)} style={{ fontFamily: fonts.bodyItalic, fontSize: 16, color: t.accent }}>
                Amen. You prayed today.
              </Animated.Text>
            </Animated.View>
          ) : (
            <PressableScale
              disabled={checkIn.isPending}
              accessibilityRole="button"
              accessibilityLabel="Amen, mark today as a day of prayer"
              scaleTo={0.92}
              onPress={() => {
                tap('success');
                checkIn.mutate();
              }}
              style={{ alignItems: 'center', gap: 6 }}>
              <View style={{ width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: t.primary }}>
                <Ionicons name="hand-left-outline" size={24} color={t.primaryText} />
              </View>
              <Text style={{ fontFamily: fonts.displaySemi, fontSize: 20, color: t.text }}>Amen</Text>
            </PressableScale>
          )
        ) : null}
      </View>
    </View>
  );
}
