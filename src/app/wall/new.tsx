import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { tap } from '@/components/motion';
import { Cross, SmallCaps } from '@/components/ornament';
import { Body, Button, ErrorText, Screen } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCreateWallPost } from '@/lib/queries';
import { fonts, space, useTheme } from '@/lib/theme';

const MAX = 500;
const GUIDELINES_KEY = 'wall-guidelines-v1';

/** Asking for prayer on the wall. The first time, the wall's few rules come first. */
export default function NewWallPost() {
  const [agreed, setAgreed] = useState<boolean | null>(null);
  useEffect(() => {
    SecureStore.getItemAsync(GUIDELINES_KEY)
      .then((v) => setAgreed(v === 'yes'))
      .catch(() => setAgreed(false));
  }, []);
  if (agreed === null) return null;
  return agreed ? (
    <Compose />
  ) : (
    <Guidelines
      onAgree={() => {
        SecureStore.setItemAsync(GUIDELINES_KEY, 'yes').catch(() => undefined);
        setAgreed(true);
      }}
    />
  );
}

function Guidelines({ onAgree }: { onAgree: () => void }) {
  const t = useTheme();
  const rules = [
    'Ask for prayer, for yourself or for someone else. Keep it kind and about prayer.',
    'No links, phone numbers, selling or harsh language.',
    'Don’t share someone else’s private details. Use first names or say “a friend”.',
    'Report anything that doesn’t belong, and block anyone you’d rather not hear from. Reported posts are reviewed and can be removed, along with people who break these rules.',
  ];
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: space.sm, paddingTop: space.md }}>
        <Cross size={22} />
        <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: t.text, textAlign: 'center' }}>Before you post</Text>
        <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 17, color: t.textMuted, textAlign: 'center' }}>
          “Bear one another’s burdens.” Galatians 6:2
        </Text>
      </View>
      <View style={{ gap: space.lg }}>
        {rules.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: space.md }}>
            <Text style={{ width: 22, fontFamily: fonts.displaySemi, fontSize: 20, color: t.gold }}>{['I', 'II', 'III', 'IV'][i]}</Text>
            <Body style={{ flex: 1 }}>{r}</Body>
          </View>
        ))}
      </View>
      <Button title="I’ll keep to these" onPress={onAgree} />
      <Button title="Not now" variant="ghost" small onPress={() => router.back()} />
    </Screen>
  );
}

function Compose() {
  const t = useTheme();
  const { user } = useAuth();
  const [body, setBody] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const create = useCreateWallPost();
  const first = user?.displayName?.trim().split(/\s+/)[0];
  const left = MAX - body.length;

  const post = async () => {
    try {
      await create.mutateAsync({ body: body.trim(), anonymous });
      tap('success');
      router.back();
    } catch {
      // Shown below from the mutation's error.
    }
  };

  return (
    <Screen>
      <View style={{ gap: space.xs }}>
        <SmallCaps color={focusColor(t, body)}>What would you like prayer for?</SmallCaps>
        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Please pray for…"
          placeholderTextColor={t.textFaint}
          multiline
          autoFocus
          maxLength={MAX}
          style={{
            minHeight: 160,
            fontFamily: fonts.body,
            fontSize: 20,
            lineHeight: 29,
            color: t.text,
            textAlignVertical: 'top',
            paddingVertical: space.sm,
            borderBottomWidth: StyleSheet.hairlineWidth * 2,
            borderBottomColor: t.border,
          }}
        />
        <Text style={{ alignSelf: 'flex-end', fontSize: 12, color: left < 40 ? t.danger : t.textFaint }}>{left}</Text>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 20, color: t.text }}>Post anonymously</Text>
          <Body muted style={{ fontSize: 15, lineHeight: 21 }}>
            {anonymous ? 'Your name won’t be shown.' : first ? `It will be signed “${first}”.` : 'It will be signed with your first name.'}
          </Body>
        </View>
        <Switch value={anonymous} onValueChange={setAnonymous} trackColor={{ true: t.accent, false: t.border }} />
      </View>

      <ErrorText message={create.error ? errorMessage(create.error) : null} />
      <Button title="Ask for prayer" loading={create.isPending} disabled={body.trim().length === 0} onPress={post} />
    </Screen>
  );
}

function focusColor(t: ReturnType<typeof useTheme>, body: string) {
  return body ? t.accent : t.textMuted;
}
