import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import { NativeTabs } from 'expo-router/native-tabs';

import { useStats } from '@/lib/queries';
import { useTheme } from '@/lib/theme';
import { syncPrayerWidget } from '@/widgets/sync';

/**
 * The system tab bar: Today, the Gospels, the prayer journal and the prayer wall, and Ask in its own round button.
 * On iOS 26 and later it's Apple's Liquid Glass bar, which shrinks while you read. Older iOS gets the frosted bar,
 * and Android the Material one. Your own page opens from the button at the top of Today.
 */
export default function TabsLayout() {
  const t = useTheme();
  // Keeps the prayer journal widget current: the numbers refresh whenever a prayer changes.
  const stats = useStats();
  useEffect(() => {
    if (stats.data) void syncPrayerWidget(stats.data);
  }, [stats.data]);
  return (
    <NativeTabs
      tintColor={t.text}
      iconColor={{ default: t.textMuted, selected: t.text }}
      labelStyle={{ default: { color: t.textMuted }, selected: { color: t.text } }}
      backgroundColor={t.background}
      indicatorColor={t.surfaceAlt}
      rippleColor={t.surfaceAlt}
      minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'sun.horizon', selected: 'sun.horizon.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="sunny" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="read">
        <NativeTabs.Trigger.Label>Gospels</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book.closed', selected: 'book.closed.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="book" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="prayers">
        <NativeTabs.Trigger.Label>Journal</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'hands.sparkles', selected: 'hands.sparkles.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="journal" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="wall">
        <NativeTabs.Trigger.Label>Wall</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.2', selected: 'person.2.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="people" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ask" role="search">
        <NativeTabs.Trigger.Label>Ask</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="text.bubble" src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="chatbubble-ellipses" />} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
