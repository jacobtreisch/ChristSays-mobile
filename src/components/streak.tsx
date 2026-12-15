import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { weekdayLetter } from '@/lib/dates';
import { useCheckIn, useStats } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';

import { PressableScale, Skeleton, tap } from './motion';
import { SmallCaps } from './ornament';

/**
 * The week of prayer: seven candles, one for each of the last seven days, lit on the days you prayed.
 * With `checkIn`, a line under it lets you mark today.
 */
export function WeekOfPrayer({ checkIn: showCheckIn }: { checkIn?: boolean }) {
  const t = useTheme();
  const { data } = useStats();
  const checkIn = useCheckIn();
  if (!data) return <Skeleton width="100%" height={110} />;
  const s = data.streak;
  const days = s.current === 1 ? 'day' : 'days';
  return (
    <View style={{ gap: space.lg }}>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <SmallCaps color={t.accent} center>
          Your week of prayer
        </SmallCaps>
        <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: t.text, textAlign: 'center' }}>
          {s.current} {days} in a row
        </Text>
        <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 16, color: t.textMuted, textAlign: 'center' }}>
          {s.prayedToday
            ? 'You’ve prayed today.'
            : s.current > 0
              ? 'Pray today to keep the candle lit.'
              : s.best > 0
                ? `Your best is ${s.best} days. Begin again today.`
                : 'Pray once a day and light a candle.'}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.sm }}>
        {s.lastSevenDays.map((d, i) => {
          const today = i === s.lastSevenDays.length - 1;
          return (
            <View key={d.date} style={{ alignItems: 'center', gap: 6, width: 32 }}>
              {d.prayed ? (
                <Animated.View entering={today ? ZoomIn.springify() : undefined}>
                  <Ionicons name="flame" size={24} color={t.gold} />
                </Animated.View>
              ) : (
                <Ionicons name="flame-outline" size={24} color={today ? t.textMuted : t.border} />
              )}
              <View style={{ width: 2, height: 10, borderRadius: 1, backgroundColor: d.prayed ? t.gold : t.border, marginTop: -6 }} />
              <Text style={{ fontSize: 11, fontWeight: '600', letterSpacing: 1, color: today ? t.text : t.textFaint }}>{weekdayLetter(d.date)}</Text>
            </View>
          );
        })}
      </View>
      {showCheckIn && !s.prayedToday ? (
        <PressableScale
          onPress={() => {
            tap('success');
            checkIn.mutate();
          }}
          disabled={checkIn.isPending}
          style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm }}>
          <Ionicons name="hand-left-outline" size={17} color={t.accent} />
          <Text style={{ color: t.accent, fontFamily: fonts.bodyItalic, fontSize: 17 }}>I prayed today</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}
