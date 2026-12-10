import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { PressableScale, Reveal } from '@/components/motion';
import { TabScreen } from '@/components/tab-screen';
import { Body, Button, Card, ErrorText, Heading, type IconName } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { config } from '@/lib/config';
import { useStats } from '@/lib/queries';
import { formatTime, loadReminder, type ReminderSettings } from '@/lib/reminders';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';

export default function Profile() {
  const t = useTheme();
  const { user, signOut } = useAuth();
  const stats = useStats();
  const [reminder, setReminder] = useState<ReminderSettings | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadReminder().then(setReminder);
    }, []),
  );

  const resend = async () => {
    setError(null);
    try {
      await api('/auth/resend-verification', { method: 'POST' });
      setNote('Sent. Check your inbox for the link.');
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const deleteAccount = () =>
    Alert.alert('Delete your account?', 'This removes your prayers, streak and saved verses for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api('/me', { method: 'DELETE' });
            await signOut();
          } catch (e) {
            setError(errorMessage(e));
          }
        },
      },
    ]);

  const name = user?.displayName || 'Friend';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const s = stats.data;

  return (
    <TabScreen title="You" refreshing={stats.isRefetching} onRefresh={() => void stats.refetch()}>
      <Reveal>
        <View style={[{ borderRadius: radius.xl }, shadow(t, 2)]}>
          <LinearGradient colors={t.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: space.xl, gap: space.lg, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', right: -50, top: -50, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(226,194,122,0.10)' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
              <LinearGradient colors={['#E2C27A', '#A8812F']} style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.display, fontSize: 28, color: '#FFFFFF' }}>{initials || '✝'}</Text>
              </LinearGradient>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: fonts.display, fontSize: 28, color: t.heroText }} numberOfLines={1}>
                  {name}
                </Text>
                {user?.email ? (
                  <Text style={{ color: t.heroMuted, fontSize: 14 }} numberOfLines={1}>
                    {user.email}
                  </Text>
                ) : null}
              </View>
              <PressableScale onPress={() => router.push('/edit-profile')} accessibilityLabel="Edit your name" hitSlop={8}>
                <Ionicons name="create-outline" size={22} color={t.gold} />
              </PressableScale>
            </View>
            <View style={{ flexDirection: 'row', borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.08)' }}>
              <HeroStat value={s?.streak.current ?? '–'} label="Day streak" />
              <HeroStat value={s?.streak.totalDays ?? '–'} label="Days prayed" />
              <HeroStat value={s?.answered ?? '–'} label="Answered" />
            </View>
          </LinearGradient>
        </View>
      </Reveal>

      {user?.email && !user.emailVerified ? (
        <Card>
          <Heading>Confirm your email</Heading>
          <Body muted>{user.email} isn’t confirmed yet. Confirming lets you reset your password if you forget it.</Body>
          <Button title="Resend confirmation email" variant="secondary" small onPress={resend} />
          {note ? <Body muted>{note}</Body> : null}
        </Card>
      ) : null}

      <Reveal index={1}>
        <Group>
          <MenuRow icon="heart-outline" label="Saved verses" detail={s ? String(s.saved) : undefined} onPress={() => router.push('/saved')} />
          <MenuRow
            icon="notifications-outline"
            label="Daily reminder"
            detail={reminder ? (reminder.enabled ? formatTime(reminder.hour, reminder.minute) : 'Off') : undefined}
            onPress={() => router.push('/reminders')}
          />
          <MenuRow icon="flame-outline" label="Best streak" detail={s ? `${s.streak.best} ${s.streak.best === 1 ? 'day' : 'days'}` : undefined} last />
        </Group>
      </Reveal>

      <Reveal index={2}>
        <Group>
          <MenuRow icon="book-outline" label="About Christ Says" onPress={() => router.push('/about')} />
          <MenuRow icon="person-outline" label="Your name" onPress={() => router.push('/edit-profile')} />
          <MenuRow icon="log-out-outline" label="Sign out" onPress={signOut} />
          <MenuRow icon="trash-outline" label="Delete account" danger onPress={deleteAccount} last />
        </Group>
      </Reveal>
      <ErrorText message={error} />
      {__DEV__ ? <Body muted style={{ fontSize: 12 }}>API: {config.apiUrl}</Body> : null}
    </TabScreen>
  );
}

function HeroStat({ value, label }: { value: number | string; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: space.md }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 28, color: t.heroText }}>{value}</Text>
      <Text style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.6, color: t.gold }}>{label.toUpperCase()}</Text>
    </View>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <View style={[{ borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }, shadow(t, 1)]}>{children}</View>;
}

function MenuRow({ icon, label, detail, onPress, danger, last }: { icon: IconName; label: string; detail?: string; onPress?: () => void; danger?: boolean; last?: boolean }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.99}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      <Ionicons name={icon} size={20} color={danger ? t.danger : t.primary} />
      <Text style={{ flex: 1, color: danger ? t.danger : t.text, fontSize: 16 }}>{label}</Text>
      {detail ? <Text style={{ color: t.textMuted, fontSize: 15 }}>{detail}</Text> : null}
      {onPress && !danger ? <Ionicons name="chevron-forward" size={16} color={t.textFaint} /> : null}
    </PressableScale>
  );
}
