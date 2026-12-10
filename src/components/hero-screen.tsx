import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useTheme } from '@/lib/theme';

/**
 * A pushed page whose top is a night-to-wine gradient that runs up under the see-through header.
 * Content passed as `hero` sits on the gradient; `children` follow on the page background.
 */
export function HeroScreen({
  hero,
  children,
  colors,
  overlap = 0,
  refreshing,
  onRefresh,
}: {
  hero?: ReactNode;
  children: ReactNode;
  colors?: readonly [string, string, ...string[]];
  overlap?: number;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.background }}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor="#FFFFFF" progressViewOffset={insets.top + 44} /> : undefined}
      contentContainerStyle={{ paddingBottom: insets.bottom + space.xxl }}>
      <LinearGradient
        colors={colors ?? t.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingTop: insets.top + 56, paddingHorizontal: space.lg, paddingBottom: space.xl + overlap, gap: space.md, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', right: -60, top: -40, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.06)' }} />
        <View style={{ position: 'absolute', left: -40, bottom: -70, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(227,191,111,0.10)' }} />
        {hero}
      </LinearGradient>
      <View style={{ paddingHorizontal: space.lg, gap: space.xl, marginTop: -overlap }}>{children}</View>
    </ScrollView>
  );
}
