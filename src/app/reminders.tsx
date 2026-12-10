import { useEffect, useState } from 'react';
import { Linking, Platform, Switch, Text, View } from 'react-native';

import { tap } from '@/components/motion';
import { TimePicker } from '@/components/time-picker';
import { Body, Button, Card, Screen } from '@/components/ui';
import { DEFAULT_REMINDER, formatTime, loadReminder, saveReminder, type ReminderSettings } from '@/lib/reminders';
import { fonts, space, useTheme } from '@/lib/theme';

/** The daily reminder: a local notification on this phone, so it needs no server. */
export default function Reminders() {
  const t = useTheme();
  const [settings, setSettings] = useState<ReminderSettings | null>(null);
  const [saved, setSaved] = useState<ReminderSettings | null>(null);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadReminder().then((s) => {
      setSettings(s);
      setSaved(s);
    });
  }, []);

  if (Platform.OS === 'web') {
    return (
      <Screen>
        <Body muted>Reminders work in the iPhone and Android app.</Body>
      </Screen>
    );
  }
  if (!settings) return <Screen>{null}</Screen>;

  const changed = JSON.stringify(settings) !== JSON.stringify(saved);
  const save = async (next: ReminderSettings) => {
    setBusy(true);
    const ok = await saveReminder(next);
    const stored = ok ? next : { ...next, enabled: false };
    setDenied(!ok);
    setSettings(stored);
    setSaved(stored);
    setBusy(false);
    if (ok) tap('success');
  };

  return (
    <Screen>
      <Card style={{ gap: space.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 24, color: t.text }}>Remind me each day</Text>
            <Body muted>{saved?.enabled ? `On, at ${formatTime(saved.hour, saved.minute)}` : 'Off'}</Body>
          </View>
          <Switch value={settings.enabled} onValueChange={(enabled) => void save({ ...settings, enabled })} trackColor={{ true: t.primary, false: t.border }} />
        </View>
        {settings.enabled ? <TimePicker hour={settings.hour} minute={settings.minute} onChange={(hour, minute) => setSettings({ ...settings, hour, minute })} /> : null}
        {settings.enabled && changed ? <Button title={`Remind me at ${formatTime(settings.hour, settings.minute)}`} loading={busy} onPress={() => void save(settings)} /> : null}
      </Card>
      {denied ? (
        <Card>
          <Body>Notifications are turned off for Christ Says. You can turn them on in your phone’s Settings.</Body>
          <Button title="Open Settings" variant="secondary" small onPress={() => void Linking.openSettings()} />
        </Card>
      ) : null}
      <Body muted style={{ fontSize: 14 }}>
        The reminder is set on this phone only. Nothing is sent from a server, and it stays quiet if you turn it off.
      </Body>
      {!settings.enabled && saved && !saved.enabled ? (
        <Button title={`Turn on at ${formatTime(DEFAULT_REMINDER.hour, DEFAULT_REMINDER.minute)}`} variant="secondary" onPress={() => void save({ ...DEFAULT_REMINDER, enabled: true })} />
      ) : null}
    </Screen>
  );
}
