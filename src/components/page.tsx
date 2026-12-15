import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { Platform, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, skyColors, skyFor, space, useTheme, type SkyName } from '@/lib/theme';

import { Ornament, SmallCaps } from './ornament';
import { GlassSurface, LargeTitle } from './ui';

/** The name of today's light, fixed for as long as the screen is open. */
export function useSky(): SkyName {
  const [name] = useState(() => skyFor(new Date().getHours()));
  return name;
}

/**
 * The title block of a page, centred like the head of a chapter: small capitals, the title, an optional line in
 * italics, and a small cross between rules.
 */
export function Masthead({ eyebrow, title, subtitle, ornament = true }: { eyebrow?: ReactNode; title?: string; subtitle?: ReactNode; ornament?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      {typeof eyebrow === 'string' ? <SmallCaps center>{eyebrow}</SmallCaps> : eyebrow}
      {title ? <LargeTitle>{title}</LargeTitle> : null}
      {subtitle ? (
        typeof subtitle === 'string' ? (
          <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 17, lineHeight: 23, color: t.textMuted, textAlign: 'center', maxWidth: 320 }}>{subtitle}</Text>
        ) : (
          subtitle
        )
      ) : null}
      {ornament ? <Ornament style={{ marginTop: space.sm }} /> : null}
    </View>
  );
}

/**
 * A page of the app. In a tab it runs edge to edge under the status bar, with a frosted strip that fades in once
 * you scroll. With `sky`, the top of the page takes on the colour of the hour and melts into the paper.
 * `corners` sit in the top left and right (glass buttons); `top` is extra content inside the sky.
 */
export function Page({
  eyebrow,
  title,
  subtitle,
  left,
  right,
  top,
  children,
  sky,
  tab = true,
  refreshing,
  onRefresh,
}: {
  eyebrow?: ReactNode;
  title?: string;
  subtitle?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  top?: ReactNode;
  children?: ReactNode;
  sky?: boolean;
  /** True for a tab (no navigation bar above it); false for a pushed screen with a header. */
  tab?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const skyName = useSky();
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });
  const strip = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [8, 48], [0, 1], 'clamp') }));

  const head = (
    <>
      {left || right ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 42, marginBottom: title || eyebrow ? -space.md : 0 }}>
          <View>{left}</View>
          <View>{right}</View>
        </View>
      ) : null}
      {title || eyebrow ? <Masthead eyebrow={eyebrow} title={title} subtitle={subtitle} /> : null}
      {top}
    </>
  );
  const headStyle = { paddingTop: (tab ? insets.top : 0) + space.md, paddingHorizontal: space.page, paddingBottom: space.xl, gap: space.lg };

  return (
    <View style={{ flex: 1, backgroundColor: t.background }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior={tab ? 'never' : 'automatic'}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.textMuted} progressViewOffset={tab ? insets.top : 0} /> : undefined}
        contentContainerStyle={{ paddingBottom: tab ? insets.bottom + (Platform.OS === 'ios' ? 96 : 120) : insets.bottom + space.xxl }}>
        {sky ? (
          <LinearGradient colors={skyColors(t, skyName)} locations={[0, 0.55, 1]} style={headStyle}>
            {head}
          </LinearGradient>
        ) : (
          <View style={headStyle}>{head}</View>
        )}
        <View style={{ paddingHorizontal: space.page, gap: space.xxl }}>{children}</View>
      </Animated.ScrollView>
      {tab ? (
        <Animated.View pointerEvents="none" style={[styles.strip, { height: insets.top }, strip]}>
          <GlassSurface style={StyleSheet.absoluteFill} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
});
