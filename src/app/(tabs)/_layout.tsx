import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/lib/theme';

/**
 * The system tab bar. On iOS 26 and later it's Apple's Liquid Glass bar, which shrinks while you scroll and
 * puts Ask in its own round button. Older iOS gets the standard frosted bar, and Android the Material one.
 * This works in Expo Go; no dev build needed.
 */
export default function TabsLayout() {
  const t = useTheme();
  return (
    <NativeTabs
      tintColor={t.primary}
      iconColor={{ default: t.textMuted, selected: t.primary }}
      labelStyle={{ default: { color: t.textMuted }, selected: { color: t.primary } }}
      backgroundColor={t.surface}
      indicatorColor={t.chip}
      rippleColor={t.chip}
      minimizeBehavior="onScrollDown">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'sun.horizon', selected: 'sun.horizon.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="sunny" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="prayers">
        <NativeTabs.Trigger.Label>Prayers</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'hands.sparkles', selected: 'hands.sparkles.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="flame" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="read">
        <NativeTabs.Trigger.Label>Gospels</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book.closed', selected: 'book.closed.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="book" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>You</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="person-circle" />}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ask" role="search">
        <NativeTabs.Trigger.Label>Ask</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="text.bubble" src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="chatbubble-ellipses" />} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
