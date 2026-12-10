import { Stack, useLocalSearchParams } from 'expo-router';

import { DailyHero, Reflection } from '@/components/daily';
import { Reveal, Skeleton } from '@/components/motion';
import { LoadError } from '@/components/states';
import { Screen } from '@/components/ui';
import { localDate, shortDate } from '@/lib/dates';
import { useDaily } from '@/lib/queries';
import { radius } from '@/lib/theme';

/** A past day's saying, opened from "Earlier this week". */
export default function Day() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const daily = useDaily(date);
  return (
    <Screen>
      <Stack.Screen options={{ title: shortDate(date) }} />
      {daily.data ? (
        <>
          <Reveal>
            <DailyHero daily={daily.data} showDate />
          </Reveal>
          <Reveal index={1}>
            <Reflection daily={daily.data} canCheckIn={date === localDate()} />
          </Reveal>
        </>
      ) : daily.error ? (
        <LoadError error={daily.error} onRetry={() => void daily.refetch()} />
      ) : (
        <Skeleton width="100%" height={340} style={{ borderRadius: radius.xl }} />
      )}
    </Screen>
  );
}
