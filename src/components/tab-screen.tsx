import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Platform, RefreshControl, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useTheme } from '@/lib/theme';

import { LargeTitle } from './ui';

const ios = Platform.OS === 'ios';

/**
 * Scroll offsets, padding and a small frosted title bar that fades in once the big title scrolls away.
 * On iOS the system pads the scroll view for the status bar and the Liquid Glass tab bar, so we only add
 * our own padding on Android.
 */
export function useTabChrome() {
  const insets = useSafeAreaInsets();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y + (ios ? insets.top : 0));
  });
  const barStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [36, 72], [0, 1], 'clamp') }));
  const contentStyle: ViewStyle = {
    paddingHorizontal: space.lg,
    paddingTop: ios ? space.sm : insets.top + space.md,
    paddingBottom: ios ? space.xxl : 112,
    gap: space.xl,
  };
  return { onScroll, barStyle, contentStyle, insets };
}

export function TopBar({ title, style }: { title: string; style: React.ComponentProps<typeof Animated.View>['style'] }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View pointerEvents="none" style={[styles.bar, { height: insets.top + 44 }, style]}>
      {ios ? (
        <BlurView intensity={80} tint={t.dark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: t.background }]} />
      )}
      <View style={[StyleSheet.absoluteFill, { top: undefined, height: StyleSheet.hairlineWidth, backgroundColor: t.border }]} />
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 12 }}>
        <Text style={{ color: t.text, fontSize: 17, fontWeight: '600' }}>{title}</Text>
      </View>
    </Animated.View>
  );
}

/** A tab's page: big serif title, scrolling content and the fading top bar. */
export function TabScreen({
  title,
  eyebrow,
  right,
  children,
  refreshing,
  onRefresh,
}: {
  title: string;
  eyebrow?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const t = useTheme();
  const { onScroll, barStyle, contentStyle } = useTabChrome();
  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.primary} /> : undefined}
        contentContainerStyle={contentStyle}>
        <PageTitle title={title} eyebrow={eyebrow} right={right} />
        {children}
      </Animated.ScrollView>
      <TopBar title={title} style={barStyle} />
    </View>
  );
}

export function PageTitle({ title, eyebrow, right }: { title: string; eyebrow?: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md, marginBottom: -space.sm }}>
      <View style={{ flex: 1, gap: 2 }}>
        {eyebrow}
        <LargeTitle>{title}</LargeTitle>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
});
