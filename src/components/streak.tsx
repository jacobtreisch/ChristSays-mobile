import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { weekdayLetter } from '@/lib/dates';
import { useCheckIn, useStats } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';

import { PressableScale, Skeleton, tap } from './motion';

/** Days in a row with a prayer, the last seven days as dots, and "I prayed today". */
export function StreakCard() {
  const t = useTheme();
  const { data } = useStats();
  const checkIn = useCheckIn();
  if (!data) return <Skeleton width="100%" height={150} />;
  const s = data.streak;
  const days = s.current === 1 ? 'day' : 'days';
  return (
    <View style={[{ borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }, shadow(t, 1)]}>
      <View style={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <LinearGradient colors={['#E2C27A', '#A8812F']} style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="flame" size={24} color="#FFFFFF" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 28, color: t.text, lineHeight: 32 }}>
              {s.current} {days} of prayer
            </Text>
            <Text style={{ color: t.textMuted, fontSize: 13 }}>
              {s.prayedToday
                ? 'You’ve prayed today. See you tomorrow.'
                : s.current > 0
                  ? 'Pray today to keep it going.'
                  : s.best > 0
                    ? `Your best is ${s.best} days. Start again today.`
                    : 'Pray once a day and watch it grow.'}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {s.lastSevenDays.map((d, i) => {
            const today = i === s.lastSevenDays.length - 1;
            return (
              <View key={d.date} style={{ alignItems: 'center', gap: 6 }}>
                {d.prayed ? (
                  <Animated.View entering={today ? ZoomIn.springify() : undefined}>
                    <LinearGradient colors={[t.hero[1], t.hero[2]]} style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </LinearGradient>
                  </Animated.View>
                ) : (
                  <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: today ? t.accent : t.border, borderStyle: today ? 'dashed' : 'solid' }} />
                )}
                <Text style={{ fontSize: 11, fontWeight: '700', color: today ? t.text : t.textFaint }}>{weekdayLetter(d.date)}</Text>
              </View>
            );
          })}
        </View>
      </View>
      {!s.prayedToday ? (
        <PressableScale
          onPress={() => {
            tap('success');
            checkIn.mutate();
          }}
          disabled={checkIn.isPending}
          style={{ borderTopWidth: 1, borderTopColor: t.border, paddingVertical: space.md, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: space.sm }}>
          <Ionicons name="hand-left-outline" size={17} color={t.primary} />
          <Text style={{ color: t.primary, fontWeight: '700', fontSize: 15 }}>I prayed today</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}
