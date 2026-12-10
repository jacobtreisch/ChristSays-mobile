import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';

import { PressableScale, tap } from './motion';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function Screen({ children, scroll = true, padded = true }: { children: ReactNode; scroll?: boolean; padded?: boolean }) {
  const t = useTheme();
  const inner = <View style={[padded && { padding: space.lg }, { gap: space.lg }]}>{children}</View>;
  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: t.background }}>
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

// ===== Type =====

/** Big serif page title. */
export function LargeTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: t.text, letterSpacing: -0.3 }, style]}>{children}</Text>;
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.display, fontSize: 26, lineHeight: 32, color: t.text }, style]}>{children}</Text>;
}

export function Heading({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, color: t.text }, style]}>{children}</Text>;
}

/** Small spaced capitals above a title. */
export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  const t = useTheme();
  return <Text style={{ color: color ?? t.accent, fontSize: 12, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase' }}>{children}</Text>;
}

export function Body({ children, muted, style, numberOfLines }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontSize: 15, lineHeight: 21, color: muted ? t.textMuted : t.text }, style]}>
      {children}
    </Text>
  );
}

/** A section title with an optional "See all"-style action on the right. */
export function SectionHeader({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.md }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Heading>{title}</Heading>
        {subtitle ? <Text style={{ color: t.textMuted, fontSize: 13 }}>{subtitle}</Text> : null}
      </View>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={{ color: t.primary, fontWeight: '600', fontSize: 14 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ===== Controls =====

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  small,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const t = useTheme();
  const fg = variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? t.danger : t.primary;
  const content = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: small ? 14 : 16, fontWeight: '600' }}>{title}</Text>
    </View>
  );
  const height = small ? 38 : 50;
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      haptic={variant === 'primary'}
      disabled={disabled || loading}
      style={[{ minHeight: height, borderRadius: radius.pill, opacity: disabled ? 0.5 : 1 }, variant === 'primary' && shadow(t, 2), style]}>
      {variant === 'primary' ? (
        <LinearGradient
          colors={[t.hero[1], t.hero[2]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ minHeight: height, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xl }}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={{
            minHeight: height,
            borderRadius: radius.pill,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: space.xl,
            backgroundColor: variant === 'ghost' ? 'transparent' : t.surface,
            borderWidth: variant === 'ghost' ? 0 : StyleSheet.hairlineWidth * 2,
            borderColor: t.border,
          }}>
          {content}
        </View>
      )}
    </PressableScale>
  );
}

/** A round icon button, for headers and toolbars. */
export function IconButton({ icon, onPress, label, tint }: { icon: IconName; onPress: () => void; label: string; tint?: string }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      haptic
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={[{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface }, shadow(t, 1)]}>
      <Ionicons name={icon} size={20} color={tint ?? t.text} />
    </PressableScale>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text style={{ color: t.textMuted, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      <TextInput
        placeholderTextColor={t.textFaint}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[styles.input, { color: t.text, borderColor: focused ? t.primary : t.border, backgroundColor: t.surface }]}
      />
    </View>
  );
}

/** A rounded search box with a magnifier and a clear button. */
export function SearchField({ value, onChangeText, placeholder, autoFocus }: { value: string; onChangeText: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          minHeight: 48,
          paddingHorizontal: space.md,
          borderRadius: radius.lg,
          backgroundColor: t.surface,
          borderWidth: StyleSheet.hairlineWidth * 2,
          borderColor: focused ? t.primary : t.border,
        },
        shadow(t, 1),
      ]}>
      <Ionicons name="search" size={18} color={focused ? t.primary : t.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.textFaint}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ flex: 1, color: t.text, fontSize: 16, paddingVertical: space.sm }}
      />
      {value.length > 0 ? (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)}>
          <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear">
            <Ionicons name="close-circle" size={18} color={t.textFaint} />
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  tone = 'default',
  icon,
  count,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'default' | 'blocked' | 'gold';
  icon?: IconName;
  count?: number;
}) {
  const t = useTheme();
  const bg = selected ? (tone === 'blocked' ? t.danger : tone === 'gold' ? t.accent : t.primary) : tone === 'gold' ? t.accentSoft : t.chip;
  const fg = selected ? t.primaryText : tone === 'gold' ? t.accent : t.chipText;
  return (
    <PressableScale
      onPress={
        onPress
          ? () => {
              tap('select');
              onPress();
            }
          : undefined
      }
      disabled={!onPress}
      scaleTo={0.94}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      {count !== undefined ? <Text style={{ color: fg, opacity: 0.7, fontSize: 12, fontWeight: '600' }}>{count}</Text> : null}
    </PressableScale>
  );
}

/** A row of options where one is on, with a sliding highlight. */
export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', padding: 4, borderRadius: radius.pill, backgroundColor: t.surfaceAlt }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => {
              if (!on) tap('select');
              onChange(o.key);
            }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 34 }}>
            {on ? (
              <Animated.View
                layout={LinearTransition.springify().damping(18)}
                style={[StyleSheet.absoluteFill, { borderRadius: radius.pill, backgroundColor: t.surface }, shadow(t, 1)]}
              />
            ) : null}
            <Text style={{ color: on ? t.text : t.textMuted, fontWeight: on ? '700' : '600', fontSize: 13 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ErrorText({ message }: { message?: string | null }) {
  const t = useTheme();
  if (!message) return null;
  return <Text style={{ color: t.danger, fontSize: 14 }}>{message}</Text>;
}

export function Loading() {
  const t = useTheme();
  return (
    <View style={{ padding: space.xl, alignItems: 'center' }}>
      <ActivityIndicator color={t.primary} />
    </View>
  );
}

export function Empty({ title, body, action, icon }: { title: string; body?: string; action?: ReactNode; icon?: IconName }) {
  const t = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(300)} style={{ paddingVertical: space.xl, gap: space.sm, alignItems: 'center' }}>
      {icon ? (
        <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: t.chip, marginBottom: space.xs }}>
          <Ionicons name={icon} size={28} color={t.primary} />
        </View>
      ) : null}
      <Heading style={{ textAlign: 'center' }}>{title}</Heading>
      {body ? <Body muted style={{ textAlign: 'center', maxWidth: 300 }}>{body}</Body> : null}
      {action ? <View style={{ marginTop: space.sm }}>{action}</View> : null}
    </Animated.View>
  );
}

export function Row({ children, wrap, style }: { children: ReactNode; wrap?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View
      style={[
        { backgroundColor: t.surface, borderRadius: radius.lg, padding: space.lg, gap: space.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border },
        shadow(t, 1),
        style,
      ]}>
      {children}
    </View>
  );
}

/** A big number with a label under it. Tappable when given onPress, and highlighted when selected. */
export function Stat({ value, label, onPress, selected }: { value: number | string; label: string; onPress?: () => void; selected?: boolean }) {
  const t = useTheme();
  return (
    <PressableScale
      onPress={
        onPress
          ? () => {
              tap('select');
              onPress();
            }
          : undefined
      }
      disabled={!onPress}
      style={{
        flex: 1,
        paddingVertical: space.md,
        paddingHorizontal: space.sm,
        borderRadius: radius.md,
        alignItems: 'center',
        backgroundColor: selected ? t.primary : 'transparent',
      }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 24, color: selected ? t.primaryText : t.text }}>{value}</Text>
      <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '600', color: selected ? t.primaryText : t.textMuted, marginTop: 2 }}>
        {label}
      </Text>
    </PressableScale>
  );
}

/**
 * A frosted surface. Liquid Glass on iOS 26 and later, a blur on older iOS, and a solid tint on Android,
 * where blur is slow.
 */
export function GlassSurface({ children, style, tint }: { children?: ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  const t = useTheme();
  if (Platform.OS === 'ios' && liquidGlass()) {
    return (
      <GlassView style={style} glassEffectStyle="regular" tintColor={tint}>
        {children}
      </GlassView>
    );
  }
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={60} tint={t.dark ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={[{ overflow: 'hidden' }, style]}>
        {children}
      </BlurView>
    );
  }
  return <View style={[{ backgroundColor: t.overlay }, style]}>{children}</View>;
}

let glassChecked: boolean | undefined;
function liquidGlass(): boolean {
  if (glassChecked === undefined) {
    try {
      glassChecked = isLiquidGlassAvailable();
    } catch {
      glassChecked = false;
    }
  }
  return glassChecked;
}

const styles = StyleSheet.create({
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, paddingVertical: 7, borderRadius: radius.pill },
});
