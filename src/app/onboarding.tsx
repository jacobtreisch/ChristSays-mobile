import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Reveal } from '@/components/motion';
import { Cross, Ornament, SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { TimePicker } from '@/components/time-picker';
import { Body, Button, ErrorText } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { DEFAULT_REMINDER, saveReminder } from '@/lib/reminders';
import { fonts, space, useTheme } from '@/lib/theme';
import type { User } from '@/lib/types';

const FEATURES = [
  { numeral: 'I', title: 'Red Letter Daily', body: 'One saying of Jesus each morning, with a short reflection and a prayer. Add it to your home screen too.' },
  { numeral: 'II', title: 'Ask the Gospels', body: 'Write what’s on your heart, like worry or grief, and read what Jesus said about it.' },
  { numeral: 'III', title: 'Prayer journal', body: 'Keep the people and things you pray for. Mark prayers answered and keep a streak.' },
] as const;

/** First run: what the app does, and an optional daily reminder. */
export default function Onboarding() {
  const t = useTheme();
  const { user, setUser } = useAuth();
  const [remind, setRemind] = useState(true);
  const [hour, setHour] = useState(DEFAULT_REMINDER.hour);
  const [minute, setMinute] = useState(DEFAULT_REMINDER.minute);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const begin = async () => {
    setBusy(true);
    setError(null);
    try {
      // A "no" to notifications only leaves the reminder off; it never blocks getting started.
      await saveReminder({ enabled: remind, hour, minute }).catch(() => false);
      setUser(await api<User>('/me', { method: 'PATCH', body: { onboarded: true } }));
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  const name = user?.displayName?.split(' ')[0];

  return (
    <Page
      sky
      top={
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.xl }}>
          <Cross size={26} />
          <SmallCaps center>{name ? `Welcome, ${name}` : 'Welcome'}</SmallCaps>
          <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 48, color: t.text, textAlign: 'center' }}>Hear Him first, every day.</Text>
          <Ornament width={110} />
          <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 23, lineHeight: 30, color: t.red, textAlign: 'center', maxWidth: 320 }}>
            “My sheep hear my voice, and I know them, and they follow me.”
          </Text>
          <SmallCaps center color={t.gold}>
            John 10:27
          </SmallCaps>
        </View>
      }>
      <View style={{ gap: space.xl }}>
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} index={i} style={{ flexDirection: 'row', gap: space.lg }}>
            <Text style={{ width: 40, textAlign: 'center', fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 30, color: t.gold }}>{f.numeral}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: t.text }}>{f.title}</Text>
              <Body muted>{f.body}</Body>
            </View>
          </Reveal>
        ))}
      </View>

      <Reveal index={3} style={{ gap: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, paddingTop: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 24, color: t.text }}>A daily reminder</Text>
            <Body muted>A gentle nudge when today’s saying is ready. You can change it any time.</Body>
          </View>
          <Switch value={remind} onValueChange={setRemind} trackColor={{ true: t.accent, false: t.border }} />
        </View>
        {remind ? (
          <TimePicker
            hour={hour}
            minute={minute}
            onChange={(h, m) => {
              setHour(h);
              setMinute(m);
            }}
          />
        ) : null}
      </Reveal>

      <View style={{ gap: space.md }}>
        <ErrorText message={error} />
        <Button title="Begin" icon="arrow-forward" loading={busy} onPress={begin} />
        <Text style={{ textAlign: 'center', color: t.textFaint, fontFamily: fonts.bodyItalic, fontSize: 14 }}>
          Free, with no ads. Scripture from the World English Bible, which is in the public domain.
        </Text>
      </View>
    </Page>
  );
}
