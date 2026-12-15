import { Alert, StyleSheet, Text, View } from 'react-native';

import { Skeleton } from '@/components/motion';
import { LoadError } from '@/components/states';
import { Body, Button, Empty, Screen } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { ago } from '@/lib/dates';
import { useBlocks, useUnblock } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';

/** The people you've blocked on the prayer wall, with a way to undo it. */
export default function Blocked() {
  const t = useTheme();
  const blocks = useBlocks();
  const unblock = useUnblock();
  return (
    <Screen>
      <Body muted>You don’t see prayer requests from people you’ve blocked, and they don’t see yours.</Body>
      {blocks.data ? (
        blocks.data.length === 0 ? (
          <Empty title="No one is blocked" body="You can block someone from the … on any prayer request." />
        ) : (
          <View>
            {blocks.data.map((b, i) => (
              <View
                key={b.blockId}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: space.md,
                  paddingVertical: space.md,
                  borderBottomWidth: i === blocks.data.length - 1 ? 0 : StyleSheet.hairlineWidth,
                  borderBottomColor: t.border,
                }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontFamily: fonts.body, fontSize: 18, color: t.text }}>{b.label}</Text>
                  <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 14, color: t.textMuted }}>Blocked {ago(b.createdAt)}</Text>
                </View>
                <Button
                  title="Unblock"
                  variant="secondary"
                  small
                  loading={unblock.isPending && unblock.variables === b.blockId}
                  onPress={() => unblock.mutate(b.blockId, { onError: (e) => Alert.alert('Couldn’t unblock', errorMessage(e)) })}
                />
              </View>
            ))}
          </View>
        )
      ) : blocks.error ? (
        <LoadError error={blocks.error} onRetry={() => void blocks.refetch()} />
      ) : (
        <Skeleton width="100%" height={60} />
      )}
    </Screen>
  );
}
