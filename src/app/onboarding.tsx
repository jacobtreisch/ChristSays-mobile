import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';

import { HeroScreen } from '@/components/hero-screen';
import { Reveal } from '@/components/motion';
import { TimePicker } from '@/components/time-picker';
import { Body, Button, ErrorText } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { DEFAULT_REMINDER, saveReminder } from '@/lib/reminders';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { User } from '@/lib/types';

const FEATURES = [
  { icon: 'sunny-outline', title: 'Red Letter Daily', body: 'One saying of Jesus each morning, with a short reflection and a prayer. Add it to your home screen too.' },
  { icon: 'chatbubble-ellipses-outline', title: 'Ask the Gospels', body: 'Write what’s on your heart, like worry or grief, and read what Jesus said about it.' },
  { icon: 'flame-outline', title: 'Prayer journal', body: 'Keep the people and things you pray for. Mark prayers answered and keep a streak.' },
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
    <HeroScreen
      overlap={space.xl}
      hero={
        <View style={{ gap: space.md, paddingBottom: space.lg }}>
          <Text style={{ color: t.gold, fontSize: 12, fontWeight: '800', letterSpacing: 2.4 }}>WELCOME{name ? `, ${name.toUpperCase()}` : ''}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 46, color: t.heroText }}>Hear Him first, every day.</Text>
          <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 21, lineHeight: 28, color: t.heroRed }}>
            “My sheep hear my voice, and I know them, and they follow me.”
          </Text>
          <Text style={{ fontFamily: fonts.displaySemi, fontSize: 15, color: t.gold }}>John 10:27</Text>
        </View>
      }>
      <View style={[{ borderRadius: radius.xl, backgroundColor: t.elevated, borderWidth: 1, borderColor: t.border, padding: space.xl, gap: space.xl }, shadow(t, 2)]}>
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} index={i} style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.chip }}>
              <Ionicons name={f.icon} size={22} color={t.primary} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 22, color: t.text }}>{f.title}</Text>
              <Body muted>{f.body}</Body>
            </View>
          </Reveal>
        ))}
      </View>

      <Reveal index={3} style={[{ borderRadius: radius.xl, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, padding: space.xl, gap: space.lg }, shadow(t, 1)]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: t.text }}>A daily reminder</Text>
            <Body muted>A gentle nudge when today’s saying is ready. You can change it any time.</Body>
          </View>
          <Switch value={remind} onValueChange={setRemind} trackColor={{ true: t.primary, false: t.border }} />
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

      <ErrorText message={error} />
      <Button title="Begin" icon="arrow-forward" loading={busy} onPress={begin} />
      <Text style={{ textAlign: 'center', color: t.textFaint, fontSize: 12 }}>Free, with no ads. Scripture from the World English Bible, which is in the public domain.</Text>
    </HeroScreen>
  );
}
