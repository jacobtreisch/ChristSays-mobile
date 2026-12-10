import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Daily reminders are local notifications scheduled on the phone, so they need no server, no push service
 * and no account anywhere. Settings are kept on the phone too.
 */
export type ReminderSettings = { enabled: boolean; hour: number; minute: number };

const KEY = 'christsays.reminders';
const CHANNEL = 'daily';
export const DEFAULT_REMINDER: ReminderSettings = { enabled: false, hour: 7, minute: 30 };

// Lines for the reminder, one picked each time the reminder is set. Short, warm, and never guilt-driven.
const LINES = [
  'Today’s words of Jesus are waiting for you.',
  'A quiet minute with the words of Jesus.',
  'Come and rest a moment. Your daily saying is here.',
  'Before the day gets loud: today’s red letters.',
  'Take a breath. Here’s what Jesus says today.',
];

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

export async function loadReminder(): Promise<ReminderSettings> {
  if (Platform.OS === 'web') return DEFAULT_REMINDER;
  const raw = await SecureStore.getItemAsync(KEY).catch(() => null);
  return raw ? { ...DEFAULT_REMINDER, ...(JSON.parse(raw) as Partial<ReminderSettings>) } : DEFAULT_REMINDER;
}

/** Asks for permission if needed. Returns false if the person said no (then the reminder stays off). */
export async function saveReminder(settings: ReminderSettings): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (settings.enabled && !(await ensurePermission())) {
    await SecureStore.setItemAsync(KEY, JSON.stringify({ ...settings, enabled: false }));
    await cancelReminders();
    return false;
  }
  await SecureStore.setItemAsync(KEY, JSON.stringify(settings));
  await cancelReminders();
  if (settings.enabled) {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily saying', importance: AndroidImportance.DEFAULT });
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Christ Says', body: LINES[Math.floor(Math.random() * LINES.length)], data: { url: '/' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: settings.hour, minute: settings.minute, channelId: CHANNEL },
    });
  }
  return true;
}

export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
}

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export function formatTime(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
