import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { PressableScale, Reveal } from '@/components/motion';
import { SmallCaps } from '@/components/ornament';
import { Page } from '@/components/page';
import { Body, Button, Card, ErrorText, Heading, Stat, type IconName } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { config } from '@/lib/config';
import { initials } from '@/lib/names';
import { useStats } from '@/lib/queries';
import { formatTime, loadReminder, type ReminderSettings } from '@/lib/reminders';
import { fonts, space, useTheme } from '@/lib/theme';

/** Your page, opened from the round button on Today: your name, your prayer life in three numbers, and settings. */
export default function You() {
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
  const s = stats.data;

  return (
    <Page tab={false} refreshing={stats.isRefetching} onRefresh={() => void stats.refetch()}>
      <Reveal style={{ alignItems: 'center', gap: space.sm }}>
        <PressableScale
          onPress={() => router.push('/edit-profile')}
          accessibilityLabel="Edit your name"
          style={{
            width: 84,
            height: 84,
            borderRadius: 42,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderColor: t.gold,
            backgroundColor: t.surface,
          }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 34, color: t.text }}>{initials(name)}</Text>
        </PressableScale>
        <Text style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: t.text, textAlign: 'center' }} numberOfLines={1}>
          {name}
        </Text>
        {user?.email ? (
          <Text style={{ fontFamily: fonts.bodyItalic, color: t.textMuted, fontSize: 16 }} numberOfLines={1}>
            {user.email}
          </Text>
        ) : null}
      </Reveal>

      <Reveal index={1}>
        <View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: t.border, paddingVertical: space.md }}>
          <Stat value={s?.streak.current ?? '–'} label="In a row" />
          <View style={{ width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: t.border }} />
          <Stat value={s?.streak.totalDays ?? '–'} label="Days prayed" />
          <View style={{ width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: t.border }} />
          <Stat value={s?.answered ?? '–'} label="Answered" />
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

      <Reveal index={2}>
        <Group title="Your book">
          <MenuRow icon="bookmark-outline" label="Saved verses" detail={s ? String(s.saved) : undefined} onPress={() => router.push('/saved')} />
          <MenuRow
            icon="notifications-outline"
            label="Daily reminder"
            detail={reminder ? (reminder.enabled ? formatTime(reminder.hour, reminder.minute) : 'Off') : undefined}
            onPress={() => router.push('/reminders')}
          />
          <MenuRow icon="hand-left-outline" label="Blocked on the prayer wall" onPress={() => router.push('/blocked')} />
          <MenuRow icon="flame-outline" label="Longest run of prayer" detail={s ? `${s.streak.best} ${s.streak.best === 1 ? 'day' : 'days'}` : undefined} last />
        </Group>
      </Reveal>

      <Reveal index={3}>
        <Group title="Account">
          <MenuRow icon="book-outline" label="About Christ Says" onPress={() => router.push('/about')} />
          <MenuRow icon="person-outline" label="Your name" onPress={() => router.push('/edit-profile')} />
          <MenuRow icon="log-out-outline" label="Sign out" onPress={signOut} />
          <MenuRow icon="trash-outline" label="Delete account" danger onPress={deleteAccount} last />
        </Group>
      </Reveal>
      <ErrorText message={error} />
      {__DEV__ ? <Body muted style={{ fontSize: 12 }}>API: {config.apiUrl}</Body> : null}
    </Page>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: space.xs }}>
      <SmallCaps color={t.gold}>{title}</SmallCaps>
      <View>{children}</View>
    </View>
  );
}

function MenuRow({ icon, label, detail, onPress, danger, last }: { icon: IconName; label: string; detail?: string; onPress?: () => void; danger?: boolean; last?: boolean }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.99}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        paddingVertical: 15,
        borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth,
        borderBottomColor: t.border,
      }}>
      <Ionicons name={icon} size={19} color={danger ? t.danger : t.textMuted} />
      <Text style={{ flex: 1, color: danger ? t.danger : t.text, fontFamily: fonts.body, fontSize: 18 }}>{label}</Text>
      {detail ? <Text style={{ color: t.textMuted, fontFamily: fonts.bodyItalic, fontSize: 16 }}>{detail}</Text> : null}
      {onPress && !danger ? <Ionicons name="chevron-forward" size={15} color={t.textFaint} /> : null}
    </PressableScale>
  );
}
