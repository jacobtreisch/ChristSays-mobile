import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Reveal, Skeleton } from '@/components/motion';
import { PrayerCard } from '@/components/prayer';
import { LoadError } from '@/components/states';
import { StreakCard } from '@/components/streak';
import { TabScreen } from '@/components/tab-screen';
import { Button, Empty, IconButton, Segmented } from '@/components/ui';
import { usePrayers, useStats, type PrayerStatus } from '@/lib/queries';
import { space } from '@/lib/theme';

export default function Prayers() {
  const [status, setStatus] = useState<PrayerStatus>('praying');
  const prayers = usePrayers(status);
  const { data: stats } = useStats();
  const add = () => router.push('/prayer/new');

  return (
    <TabScreen
      title="Prayers"
      right={<IconButton icon="add" label="New prayer" onPress={add} />}
      refreshing={prayers.isRefetching}
      onRefresh={() => void prayers.refetch()}>
      <StreakCard />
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
          status === 'praying' ? (
            <Empty
              icon="flame-outline"
              title="Your prayer journal"
              body="Write down who and what you’re praying for. Tap the hand each day you pray, and mark prayers answered when they are."
              action={<Button title="Add a prayer" icon="add" small onPress={add} />}
            />
          ) : (
            <Empty icon="sparkles-outline" title="No answered prayers yet" body="When God answers a prayer, open it and mark it answered. It will be kept here to remember." />
          )
        ) : (
          <View style={{ gap: space.md }}>
            {prayers.data.map((p, i) => (
              <Reveal key={p.prayerId} index={Math.min(i, 8)}>
                <PrayerCard prayer={p} />
              </Reveal>
            ))}
            {status === 'praying' ? (
              <Button title="Add a prayer" icon="add" variant="ghost" small onPress={add} style={{ alignSelf: 'center' }} />
            ) : null}
          </View>
        )
      ) : prayers.error ? (
        <LoadError error={prayers.error} onRetry={() => void prayers.refetch()} />
      ) : (
        <View style={{ gap: space.md }}>
          <Skeleton width="100%" height={92} />
          <Skeleton width="100%" height={92} />
          <Skeleton width="100%" height={92} />
        </View>
      )}
    </TabScreen>
  );
}
