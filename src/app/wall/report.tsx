import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale, tap } from '@/components/motion';
import { Body, Button, ErrorText, Screen } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useReportWallPost } from '@/lib/queries';
import { fonts, useTheme } from '@/lib/theme';
import type { ReportReason } from '@/lib/types';

const REASONS: { key: ReportReason; label: string }[] = [
  { key: 'offensive', label: 'Hurtful or offensive' },
  { key: 'harassment', label: 'Aimed at someone' },
  { key: 'spam', label: 'Spam or selling' },
  { key: 'not_a_prayer', label: 'Not a prayer request' },
  { key: 'other', label: 'Something else' },
];

/** Reporting a prayer request. It leaves your wall at once; enough reports take it off everyone's until it's reviewed. */
export default function ReportPost() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const report = useReportWallPost();

  const send = () => {
    if (!reason) return;
    report.mutate(
      { postId: id, reason },
      {
        onSuccess: () => {
          tap('success');
          router.back();
        },
      },
    );
  };

  return (
    <Screen>
      <Body muted>Thank you for keeping the wall a safe place. Why doesn’t this belong here?</Body>
      <View>
        {REASONS.map((r, i) => {
          const on = r.key === reason;
          return (
            <PressableScale
              key={r.key}
              scaleTo={0.99}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tap('select');
                setReason(r.key);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 15,
                borderBottomWidth: i === REASONS.length - 1 ? 0 : StyleSheet.hairlineWidth,
                borderBottomColor: t.border,
              }}>
              <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 18, color: t.text }}>{r.label}</Text>
              <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? t.accent : t.textFaint} />
            </PressableScale>
          );
        })}
      </View>
      <ErrorText message={report.error ? errorMessage(report.error) : null} />
      <Button title="Report" variant="danger" disabled={!reason} loading={report.isPending} onPress={send} />
    </Screen>
  );
}
