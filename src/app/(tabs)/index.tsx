import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { DailyHero, Reflection } from '@/components/daily';
import { PressableScale, Reveal, Skeleton } from '@/components/motion';
import { LoadError } from '@/components/states';
import { StreakCard } from '@/components/streak';
import { TabScreen } from '@/components/tab-screen';
import { Eyebrow, SectionHeader } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { addDays, greeting, localDate, longDate, shortDate } from '@/lib/dates';
import { useDaily, useRecent } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import { syncWidget } from '@/widgets/sync';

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

  const refresh = () => {
    void daily.refetch();
    void recent.refetch();
  };

  return (
    <TabScreen title={greeting(user?.displayName)} eyebrow={<Eyebrow>{longDate(today)}</Eyebrow>} refreshing={daily.isRefetching} onRefresh={refresh}>
      {daily.data ? (
        <>
          <Reveal>
            <DailyHero daily={daily.data} />
          </Reveal>
          <Reveal index={1}>
            <Reflection daily={daily.data} />
          </Reveal>
        </>
      ) : daily.error ? (
        <LoadError error={daily.error} onRetry={refresh} />
      ) : (
        <>
          <Skeleton width="100%" height={340} style={{ borderRadius: radius.xl }} />
          <Skeleton width="100%" height={220} />
        </>
      )}

      <Reveal index={2}>
        <StreakCard />
      </Reveal>

      <Reveal index={3}>
        <PressableScale
          onPress={() => router.push('/ask')}
          style={[
            { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border },
            shadow(t, 1),
          ]}>
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.chip }}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={t.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 21, color: t.text }}>Ask the Gospels</Text>
            <Text style={{ color: t.textMuted, fontSize: 14 }}>Tell Him what’s on your heart. Read what He said.</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={t.textFaint} />
        </PressableScale>
      </Reveal>

      {recent.data && recent.data.length > 0 ? (
        <Reveal index={4} style={{ gap: space.md }}>
          <SectionHeader title="Earlier this week" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md, paddingRight: space.lg }} style={{ marginHorizontal: -space.lg, paddingLeft: space.lg }}>
            {recent.data.map((d) => (
              <PressableScale
                key={d.date}
                onPress={() => router.push({ pathname: '/day/[date]', params: { date: d.date } })}
                style={[{ width: 220, padding: space.lg, gap: space.sm, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }, shadow(t, 1)]}>
                <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 }}>{shortDate(d.date).toUpperCase()}</Text>
                <Text style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 23, color: t.text }} numberOfLines={2}>
                  {d.title}
                </Text>
                <Text numberOfLines={3} style={{ fontFamily: fonts.scriptureItalic, fontSize: 16, lineHeight: 21, color: t.red }}>
                  {d.passage.verses.flatMap((v) => v.segments.filter((s) => s.j).map((s) => s.t)).join(' ').trim() || d.passage.text}
                </Text>
                <Text style={{ color: t.textMuted, fontSize: 12, fontWeight: '600' }}>{d.passage.reference}</Text>
              </PressableScale>
            ))}
          </ScrollView>
        </Reveal>
      ) : null}
    </TabScreen>
  );
}
