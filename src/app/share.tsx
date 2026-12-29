import { Stack, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Skeleton, tap } from '@/components/motion';
import { sharePassage } from '@/components/scripture';
import { ShareCard, type CardRef, type CardStyle } from '@/components/share-card';
import { LoadError } from '@/components/states';
import { Button, Chip, Screen } from '@/components/ui';
import { localDate } from '@/lib/dates';
import { track } from '@/lib/analytics';
import { useDaily } from '@/lib/queries';
import { space } from '@/lib/theme';

/** Shares the day's saying as an image (for stories, posts and texts), with a choice of paper or candlelight. */
export default function Share() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  const daily = useDaily(date || localDate());
  const { width } = useWindowDimensions();
  const [style, setStyle] = useState<CardStyle>('paper');
  const [busy, setBusy] = useState(false);
  const card = useRef<CardRef>(null);
  const cardWidth = Math.min(width - space.page * 2, 420);

  const shareImage = async () => {
    if (!card.current || !daily.data) return;
    setBusy(true);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing isn’t available on this device.');
      tap('success');
      await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: daily.data.passage.reference });
      track('share_card_shared', { style });
    } catch (e) {
      Alert.alert('Couldn’t share the image', e instanceof Error ? e.message : 'Try again, or share it as text.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Share today’s saying' }} />
      {daily.data ? (
        <>
          <View style={{ alignItems: 'center' }}>
            <ShareCard ref={card} daily={daily.data} style={style} width={cardWidth} />
          </View>
          <View style={{ flexDirection: 'row', gap: space.sm, justifyContent: 'center' }}>
            <Chip label="Paper" icon="sunny-outline" selected={style === 'paper'} onPress={() => setStyle('paper')} />
            <Chip label="Candlelight" icon="moon-outline" selected={style === 'candle'} onPress={() => setStyle('candle')} />
          </View>
          <Button title="Share image" icon="share-outline" loading={busy} onPress={shareImage} />
          <Button title="Share as text" variant="ghost" small onPress={() => sharePassage(daily.data!.passage)} />
        </>
      ) : daily.error ? (
        <LoadError error={daily.error} onRetry={() => void daily.refetch()} />
      ) : (
        <Skeleton width={cardWidth} height={cardWidth * 1.25} style={{ alignSelf: 'center' }} />
      )}
    </Screen>
  );
}
