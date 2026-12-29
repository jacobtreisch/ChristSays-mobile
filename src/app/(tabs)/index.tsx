import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DailySaying, Reflection } from '@/components/daily';
import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { redWords } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { WeekOfPrayer } from '@/components/streak';
import { IconButton, SectionHeader } from '@/components/ui';
import { track } from '@/lib/analytics';
import { useAuth } from '@/lib/auth';
import { addDays, greeting, localDate, longDate, shortDate } from '@/lib/dates';
import { initials } from '@/lib/names';
import { useDaily, useRecent } from '@/lib/queries';
import { fonts, radius, space, useTheme } from '@/lib/theme';
import { syncWidget } from '@/widgets/sync';

/** The last day whose saying was counted as seen, so a refresh or a tab switch doesn't count it twice. */
let viewed: string | null = null;

/**
 * Today: the top of the page takes the colour of the hour (dawn, day, dusk or night) and holds the day's saying.
 * Below it, on the paper, the reflection and prayer, the week of prayer, a way into Ask, and the days before.
 */
export default function Today() {
  const t = useTheme();
  const { user } = useAuth();
  const today = localDate();
  const tomorrowDate = addDays(today, 1);
  const daily = useDaily(today);
  const tomorrow = useDaily(tomorrowDate);
  const recent = useRecent(today);

  useEffect(() => {
    if (daily.data) syncWidget(daily.data, tomorrow.data);
  }, [daily.data, tomorrow.data]);

  // Once per day the saying loads on Today (not on every refresh).
  const shown = daily.data?.date;
  useEffect(() => {
    if (shown && viewed !== shown) {
      viewed = shown;
      track('daily_saying_viewed');
    }
  }, [shown]);

  const refresh = () => {
    void daily.refetch();
    void recent.refetch();
  };

  const me = initials(user?.displayName);
  const days = recent.data ?? [];

  return (
    <Page
      sky
      eyebrow={longDate(today)}
      subtitle={<Text style={{ fontFamily: fonts.italic, fontSize: 26, lineHeight: 30, color: t.text, textAlign: 'center' }}>{greeting(user?.displayName)}</Text>}
      right={
        <IconButton label="Your page" onPress={() => router.push('/you')} icon={me ? undefined : 'person-outline'}>
          {me ? <Text style={{ fontFamily: fonts.displaySemi, fontSize: 17, color: t.text }}>{me}</Text> : undefined}
        </IconButton>
      }
      left={<View style={{ width: 42 }} />}
      top={
        daily.data ? (
          <Reveal style={{ marginTop: space.lg }}>
            <DailySaying daily={daily.data} />
          </Reveal>
        ) : daily.error ? (
          <LoadError error={daily.error} onRetry={refresh} />
        ) : (
          <View style={{ alignItems: 'center', gap: space.md, marginTop: space.lg }}>
            <Skeleton width="50%" height={22} />
            <Skeleton width="92%" height={30} />
            <Skeleton width="86%" height={30} />
            <Skeleton width="70%" height={30} />
          </View>
        )
      }
      refreshing={daily.isRefetching}
      onRefresh={refresh}>
      {daily.data ? (
        <Reveal index={1}>
          <Reflection daily={daily.data} />
        </Reveal>
      ) : null}

      <Reveal index={2}>
        <WeekOfPrayer />
      </Reveal>

      <Reveal index={3} style={{ gap: space.md }}>
        <SectionHeader title="Bring it to Him" />
        <PressableScale
          onPress={() => router.push('/ask')}
          accessibilityRole="button"
          accessibilityLabel="Ask the Gospels"
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: t.border }}>
          <Text style={{ flex: 1, fontFamily: fonts.scriptureItalic, fontSize: 21, color: t.textMuted }}>What’s on your heart?</Text>
          <Ionicons name="arrow-forward" size={18} color={t.text} />
        </PressableScale>
        <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 15, color: t.textFaint, textAlign: 'center' }}>Write it in your own words and read what Jesus said.</Text>
      </Reveal>

      {days.length > 0 ? (
        <Reveal index={4} style={{ gap: space.xs }}>
          <SectionHeader title="Earlier this week" />
          {days.map((d, i) => (
            <PressableScale
              key={d.date}
              scaleTo={0.985}
              onPress={() => router.push({ pathname: '/day/[date]', params: { date: d.date } })}
              style={{ flexDirection: 'row', gap: space.lg, paddingVertical: space.lg, borderBottomWidth: i === days.length - 1 ? 0 : StyleSheet.hairlineWidth, borderBottomColor: t.border }}>
              <View style={{ width: 52, paddingTop: 4 }}>
                <SmallCaps size={10} color={t.gold}>
                  {shortDate(d.date)}
                </SmallCaps>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: 21, lineHeight: 25, color: t.text }} numberOfLines={1}>
                  {d.title}
                </Text>
                <Text numberOfLines={2} style={{ fontFamily: fonts.scriptureItalic, fontSize: 17, lineHeight: 22, color: t.red }}>
                  {redWords(d.passage)}
                </Text>
                <SmallCaps size={10}>{d.passage.reference}</SmallCaps>
              </View>
            </PressableScale>
          ))}
        </Reveal>
      ) : null}
    </Page>
  );
}
