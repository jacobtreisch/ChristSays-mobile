import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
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
import { Ornament, SmallCaps } from './ornament';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

/** A plain page for pushed screens and forms. */
export function Screen({ children, scroll = true, padded = true }: { children: ReactNode; scroll?: boolean; padded?: boolean }) {
  const t = useTheme();
  const inner = <View style={[padded && { paddingHorizontal: space.page, paddingVertical: space.xl }, { gap: space.xl }]}>{children}</View>;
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

/** The big centred serif title at the top of a page. */
export function LargeTitle({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.display, fontSize: 38, lineHeight: 44, color: t.text, textAlign: 'center' }, style]}>{children}</Text>;
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.display, fontSize: 28, lineHeight: 33, color: t.text }, style]}>{children}</Text>;
}

export function Heading({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.displaySemi, fontSize: 22, lineHeight: 27, color: t.text }, style]}>{children}</Text>;
}

/** Small capitals above a title. */
export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  const t = useTheme();
  return <SmallCaps color={color ?? t.accent}>{children}</SmallCaps>;
}

/** Reading text, in the book face. */
export function Body({ children, muted, style, numberOfLines }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  const t = useTheme();
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: muted ? t.textMuted : t.text }, style]}>
      {children}
    </Text>
  );
}

/** A section label in small capitals with a hairline running to the right, and an optional action. */
export function SectionHeader({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <SmallCaps color={t.text}>{title}</SmallCaps>
        <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: t.border }} />
        {action && onAction ? (
          <Pressable onPress={onAction} hitSlop={10}>
            <Text style={{ color: t.accent, fontFamily: fonts.bodyItalic, fontSize: 16 }}>{action}</Text>
          </Pressable>
        ) : null}
      </View>
      {subtitle ? <Text style={{ fontFamily: fonts.bodyItalic, color: t.textMuted, fontSize: 15 }}>{subtitle}</Text> : null}
    </View>
  );
}

// ===== Controls =====

/** Ink buttons: solid ink for the main action, a hairline outline for the rest. No colour, no gradient. */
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
  const solid = variant === 'primary';
  const fg = solid ? t.primaryText : variant === 'danger' ? t.danger : t.text;
  const height = small ? 40 : 52;
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      haptic={solid}
      disabled={disabled || loading}
      style={[
        {
          minHeight: height,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: small ? space.lg : space.xl,
          opacity: disabled ? 0.45 : 1,
          backgroundColor: solid ? t.primary : 'transparent',
          borderWidth: variant === 'secondary' || variant === 'danger' ? StyleSheet.hairlineWidth * 2 : 0,
          borderColor: variant === 'danger' ? t.danger : t.text,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          {icon ? <Ionicons name={icon} size={small ? 15 : 17} color={fg} /> : null}
          <Text style={{ color: fg, fontSize: small ? 14 : 16, fontWeight: '600', letterSpacing: 0.3 }}>{title}</Text>
        </View>
      )}
    </PressableScale>
  );
}

/** A round glass button, for the corners of a page. */
export function IconButton({ icon, onPress, label, tint, children }: { icon?: IconName; onPress: () => void; label: string; tint?: string; children?: ReactNode }) {
  const t = useTheme();
  return (
    <PressableScale onPress={onPress} haptic accessibilityRole="button" accessibilityLabel={label} hitSlop={8} scaleTo={0.9}>
      <GlassSurface style={[{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }]} interactive>
        {children ?? (icon ? <Ionicons name={icon} size={20} color={tint ?? t.text} /> : null)}
      </GlassSurface>
    </PressableScale>
  );
}

/** A text field written on a line, like a form in a book: label in small capitals, words in the book face. */
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 2 }}>
      <SmallCaps color={focused ? t.accent : t.textMuted}>{label}</SmallCaps>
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
        style={[styles.input, { color: t.text, borderBottomColor: focused ? t.accent : t.border, fontFamily: fonts.body }]}
      />
    </View>
  );
}

/** A search box on a line, with a clear button. */
export function SearchField({ value, onChangeText, placeholder, autoFocus }: { value: string; onChangeText: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: focused ? t.accent : t.border }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.textFaint}
        autoCorrect
        returnKeyType="search"
        autoFocus={autoFocus}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ flex: 1, color: t.text, fontFamily: fonts.scriptureItalic, fontSize: 26, paddingVertical: space.md }}
      />
      {value.length > 0 ? (
        <Animated.View entering={FadeIn.duration(150)} exiting={FadeOut.duration(150)}>
          <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityLabel="Clear">
            <Ionicons name="close" size={20} color={t.textFaint} />
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

/** An outlined choice in the book face. Filled with ink when it's on. */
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
  const fg = selected ? t.primaryText : tone === 'gold' ? t.gold : tone === 'blocked' ? t.danger : t.text;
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
      scaleTo={0.95}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, { backgroundColor: selected ? t.primary : 'transparent', borderColor: selected ? t.primary : t.border }]}>
      {icon ? <Ionicons name={icon} size={14} color={fg} /> : null}
      <Text style={{ color: fg, fontFamily: fonts.body, fontSize: 16 }}>{label}</Text>
      {count !== undefined ? <Text style={{ color: fg, opacity: 0.6, fontSize: 12, fontWeight: '600' }}>{count}</Text> : null}
    </PressableScale>
  );
}

/** Two or three choices as words with a line under the one that's on, like the tabs of a ledger. */
export function Segmented<K extends string>({ options, value, onChange }: { options: { key: K; label: string }[]; value: K; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              if (!on) tap('select');
              onChange(o.key);
            }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: space.md }}>
            <Text style={{ color: on ? t.text : t.textMuted, fontFamily: on ? fonts.displaySemi : fonts.scripture, fontSize: 19 }}>{o.label}</Text>
            {on ? (
              <Animated.View
                layout={LinearTransition.springify().damping(18)}
                style={{ position: 'absolute', bottom: -StyleSheet.hairlineWidth, left: '22%', right: '22%', height: 2, borderRadius: 1, backgroundColor: t.text }}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function ErrorText({ message }: { message?: string | null }) {
  const t = useTheme();
  if (!message) return null;
  return <Text style={{ color: t.danger, fontFamily: fonts.body, fontSize: 16 }}>{message}</Text>;
}

export function Loading() {
  const t = useTheme();
  return (
    <View style={{ padding: space.xl, alignItems: 'center' }}>
      <ActivityIndicator color={t.textMuted} />
    </View>
  );
}

/** What a page says when there's nothing on it yet: a quiet ornament, a title and a line. */
export function Empty({ title, body, action }: { title: string; body?: string; action?: ReactNode; icon?: IconName }) {
  return (
    <Animated.View entering={FadeIn.duration(300)} style={{ paddingVertical: space.xl, gap: space.md, alignItems: 'center' }}>
      <Ornament width={90} />
      <Heading style={{ textAlign: 'center' }}>{title}</Heading>
      {body ? <Body muted style={{ textAlign: 'center', maxWidth: 310 }}>{body}</Body> : null}
      {action ? <View style={{ marginTop: space.sm }}>{action}</View> : null}
    </Animated.View>
  );
}

export function Row({ children, wrap, style }: { children: ReactNode; wrap?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }, wrap && { flexWrap: 'wrap' }, style]}>{children}</View>;
}

/** A leaf of paper set on the page: a lighter tone and a hairline edge, no shadow. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: t.surface, borderRadius: radius.md, padding: space.xl, gap: space.md, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border }, style]}>
      {children}
    </View>
  );
}

/** A big number with small capitals under it. */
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
      style={{ flex: 1, paddingVertical: space.sm, alignItems: 'center', gap: 2 }}>
      <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: selected ? t.accent : t.text }}>{value}</Text>
      <SmallCaps size={10}>{label}</SmallCaps>
    </PressableScale>
  );
}

/**
 * A frosted surface. Liquid Glass on iOS 26 and later, a blur on older iOS, and a solid tint on Android,
 * where blur is slow.
 */
export function GlassSurface({ children, style, tint, interactive }: { children?: ReactNode; style?: StyleProp<ViewStyle>; tint?: string; interactive?: boolean }) {
  const t = useTheme();
  if (Platform.OS === 'ios' && liquidGlass()) {
    return (
      <GlassView style={style} glassEffectStyle="regular" tintColor={tint} isInteractive={interactive}>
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
  return <View style={[{ backgroundColor: t.overlay, borderWidth: StyleSheet.hairlineWidth, borderColor: t.border }, shadow(t, 1), style]}>{children}</View>;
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
  input: { minHeight: 46, borderBottomWidth: 1.5, paddingVertical: space.sm, fontSize: 19 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 15, paddingVertical: 7, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth * 2 },
});
