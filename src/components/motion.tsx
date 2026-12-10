import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { router, type Href } from 'expo-router';
import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { radius, useTheme } from '@/lib/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** A light tap you can feel. Haptics are a no-op on web and quietly ignored if the device can't do them. */
export function tap(kind: 'light' | 'select' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  const p =
    kind === 'select'
      ? Haptics.selectionAsync()
      : kind === 'success'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  p.catch(() => undefined);
}

type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** How far it shrinks while pressed. */
  scaleTo?: number;
  haptic?: boolean;
  /** Where to go when pressed. Used in place of <Link asChild>, which rejects array styles on its child. */
  href?: Href;
  children?: ReactNode;
};

/** Pressable that sinks a little under your finger and springs back. */
export function PressableScale({ style, scaleTo = 0.97, haptic, href, onPressIn, onPressOut, onPress, children, ...rest }: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(pressed.get(), [0, 1], [1, scaleTo]) }],
    opacity: interpolate(pressed.get(), [0, 1], [1, 0.92]),
  }));
  return (
    <AnimatedPressable
      accessibilityRole={href ? 'link' : undefined}
      {...rest}
      onPressIn={(e) => {
        pressed.set(withTiming(1, { duration: 90 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        pressed.set(withSpring(0, { damping: 14, stiffness: 260 }));
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (haptic) tap();
        onPress?.(e);
        if (href && !e.defaultPrevented) router.push(href);
      }}
      style={[style, animated]}>
      {children}
    </AnimatedPressable>
  );
}

/** Fades and lifts in. Staggers by index for the first few items of a list, then appears at once. */
export function Reveal({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const delay = index < 10 ? index * 45 : 0;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(420).easing(Easing.out(Easing.cubic))} style={style}>
      {children}
    </Animated.View>
  );
}

/** A soft pulsing block that stands in for content while it loads. */
export function Skeleton({ width, height, round, style }: { width: number | `${number}%`; height: number; round?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [pulse]);
  const animated = useAnimatedStyle(() => ({ opacity: interpolate(pulse.get(), [0, 1], [0.45, 0.9]) }));
  return (
    <Animated.View
      style={[{ width, height, borderRadius: round ? radius.pill : radius.sm, backgroundColor: t.surfaceAlt }, animated, style]}
    />
  );
}
