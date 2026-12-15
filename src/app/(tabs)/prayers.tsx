import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Reveal, Skeleton } from '@/components/motion';
import { Page } from '@/components/page';
import { PrayerCard } from '@/components/prayer';
import { LoadError } from '@/components/states';
import { WeekOfPrayer } from '@/components/streak';
import { Button, Empty, IconButton, Segmented } from '@/components/ui';
import { usePrayers, useStats, type PrayerStatus } from '@/lib/queries';
import { space } from '@/lib/theme';

/** The prayer journal: who and what you're praying for, written as lines in a book, and the prayers God answered. */
export default function Prayers() {
  const [status, setStatus] = useState<PrayerStatus>('praying');
  const prayers = usePrayers(status);
  const { data: stats } = useStats();
  const add = () => router.push('/prayer/new');

  return (
    <Page
      eyebrow="Your prayers"
      title="Prayer Journal"
      subtitle="Write them down. Pray them each day. Remember when they’re answered."
      left={<View style={{ width: 42 }} />}
      right={<IconButton icon="add" label="New prayer" onPress={add} />}
      refreshing={prayers.isRefetching}
      onRefresh={() => void prayers.refetch()}>
      <WeekOfPrayer checkIn />

      <View style={{ gap: space.sm }}>
        <Segmented
          options={[
            { key: 'praying', label: stats ? `Praying · ${stats.praying}` : 'Praying' },
            { key: 'answered', label: stats ? `Answered · ${stats.answered}` : 'Answered' },
          ]}
          value={status}
          onChange={setStatus}
        />
        {prayers.data ? (
          prayers.data.length === 0 ? (
            <View style={{ paddingTop: space.xl }}>
              {status === 'praying' ? (
                <Empty
                  title="A clean page"
                  body="Write down who and what you’re praying for. Tap the hands each day you pray, and mark a prayer answered when it is."
                  action={<Button title="Write a prayer" icon="add" small onPress={add} />}
                />
              ) : (
                <Empty title="No answered prayers yet" body="When God answers a prayer, open it and mark it answered. It will be kept here to remember." />
              )}
            </View>
          ) : (
            <View>
              {prayers.data.map((p, i) => (
                <Reveal key={p.prayerId} index={Math.min(i, 8)}>
                  <PrayerCard prayer={p} />
                </Reveal>
              ))}
              {status === 'praying' ? (
                <Button title="Write a prayer" icon="add" variant="secondary" small onPress={add} style={{ alignSelf: 'center', marginTop: space.xl }} />
              ) : null}
            </View>
          )
        ) : prayers.error ? (
          <LoadError error={prayers.error} onRetry={() => void prayers.refetch()} />
        ) : (
          <View style={{ gap: space.lg, paddingTop: space.lg }}>
            <Skeleton width="100%" height={72} />
            <Skeleton width="100%" height={72} />
            <Skeleton width="100%" height={72} />
          </View>
        )}
      </View>
    </Page>
  );
}
