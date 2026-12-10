import { View } from 'react-native';

import { Reveal, Skeleton } from '@/components/motion';
import { PassageCard } from '@/components/scripture';
import { LoadError } from '@/components/states';
import { Empty, Screen } from '@/components/ui';
import { useSaved } from '@/lib/queries';
import { space } from '@/lib/theme';

export default function Saved() {
  const { data, error, refetch } = useSaved();
  return (
    <Screen>
      {data ? (
        data.length === 0 ? (
          <Empty icon="heart-outline" title="No saved verses yet" body="Tap the heart on any saying or verse to keep it here." />
        ) : (
          <View style={{ gap: space.md }}>
            {data.map((s, i) => (
              <Reveal key={s.verseId} index={Math.min(i, 8)}>
                <PassageCard passage={s.passage} note={s.note} />
              </Reveal>
            ))}
          </View>
        )
      ) : error ? (
        <LoadError error={error} onRetry={() => void refetch()} />
      ) : (
        <View style={{ gap: space.md }}>
          <Skeleton width="100%" height={140} />
          <Skeleton width="100%" height={140} />
        </View>
      )}
    </Screen>
  );
}
