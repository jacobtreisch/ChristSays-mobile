import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { useTheme } from '@/lib/theme';

/** A small cross drawn from two strokes, so it looks the same on every phone (the ✝ character can turn into an emoji). */
export function Cross({ size = 14, color, weight }: { size?: number; color?: string; weight?: number }) {
  const t = useTheme();
  const c = color ?? t.gold;
  const w = weight ?? Math.max(1.2, size / 9);
  return (
    <View style={{ width: size * 0.7, height: size, alignItems: 'center' }} accessible={false}>
      <View style={{ position: 'absolute', width: w, height: size, backgroundColor: c, borderRadius: w }} />
      <View style={{ position: 'absolute', top: size * 0.28, width: size * 0.7, height: w, backgroundColor: c, borderRadius: w }} />
    </View>
  );
}

/** A centred divider: a hairline, a small cross, a hairline. The book's way of saying "a new part starts here". */
export function Ornament({ width = 120, style, color }: { width?: number; style?: StyleProp<ViewStyle>; color?: string }) {
  const t = useTheme();
  const c = color ?? t.gold;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, alignSelf: 'center' }, style]}>
      <View style={{ width: width / 2 - 14, height: StyleSheet.hairlineWidth * 2, backgroundColor: c, opacity: 0.55 }} />
      <Cross size={12} color={c} />
      <View style={{ width: width / 2 - 14, height: StyleSheet.hairlineWidth * 2, backgroundColor: c, opacity: 0.55 }} />
    </View>
  );
}

/** A full-width hairline. */
export function Rule({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: t.border }, style]} />;
}

/** Small, widely spaced capitals: the labels of the app (dates, sections, references). */
export function SmallCaps({ children, color, size = 11, style, center }: { children: ReactNode; color?: string; size?: number; style?: StyleProp<TextStyle>; center?: boolean }) {
  const t = useTheme();
  return (
    <Text
      style={[
        { color: color ?? t.textMuted, fontSize: size, fontWeight: '600', letterSpacing: size * 0.18, textTransform: 'uppercase' },
        center && { textAlign: 'center' },
        style,
      ]}>
      {children}
    </Text>
  );
}
