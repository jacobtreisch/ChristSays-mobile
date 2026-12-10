import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { longDate } from '@/lib/dates';
import { useCheckIn, useStats } from '@/lib/queries';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { Daily } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { RedLetters, SaveButton, openChapter, sharePassage } from './scripture';

/** The day's saying on the dark gradient: the words of Jesus large and red, with save, share and context. */
export function DailyHero({ daily, showDate }: { daily: Daily; showDate?: boolean }) {
  const t = useTheme();
  const p = daily.passage;
  return (
    <View style={[{ borderRadius: radius.xl }, shadow(t, 3)]}>
      <LinearGradient colors={t.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        {/* Soft candle glow and a gold rim: purely decorative. */}
        <View style={[styles.glow, { right: -70, top: -60, backgroundColor: 'rgba(226,194,122,0.10)' }]} />
        <View style={[styles.glow, { left: -90, bottom: -110, backgroundColor: 'rgba(240,163,154,0.08)' }]} />
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius.xl, borderWidth: 1, borderColor: 'rgba(226,194,122,0.22)' }]} pointerEvents="none" />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <View style={{ width: 18, height: 1, backgroundColor: t.gold }} />
          <Text style={{ color: t.gold, fontSize: 11, fontWeight: '800', letterSpacing: 2 }}>
            {showDate ? longDate(daily.date).toUpperCase() : 'RED LETTER DAILY'}
          </Text>
        </View>
        <Text style={{ fontFamily: fonts.italic, fontSize: 22, color: t.heroText, opacity: 0.92 }}>{daily.title}</Text>
        <RedLetters verses={p.verses} size={p.text.length > 260 ? 22 : 26} onHero numbers={p.verses.length > 1} />
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 18, color: t.gold, letterSpacing: 0.4 }}>{p.reference}</Text>

        <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.xs }}>
          <HeroAction icon="share-outline" label="Share" onPress={() => sharePassage(p)} />
          <HeroAction icon="book-outline" label="Context" onPress={() => openChapter(p)} />
          <View style={[styles.action, { paddingHorizontal: 14 }]}>
            <SaveButton passage={p} tint={t.heroRed} size={19} />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

function HeroAction({ icon, label, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <PressableScale onPress={onPress} haptic style={styles.action} accessibilityRole="button">
      <Ionicons name={icon} size={16} color={t.heroText} />
      <Text style={{ color: t.heroText, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </PressableScale>
  );
}

/** The reflection and the one-line prayer, with "Amen" marking today as a day of prayer. */
export function Reflection({ daily, canCheckIn = true }: { daily: Daily; canCheckIn?: boolean }) {
  const t = useTheme();
  const { data: stats } = useStats();
  const checkIn = useCheckIn();
  const prayed = stats?.streak.prayedToday ?? false;
  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, shadow(t, 1)]}>
      <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 }}>REFLECTION</Text>
      <Text style={{ fontSize: 16, lineHeight: 25, color: t.text }}>{daily.reflection}</Text>
      <View style={{ height: 1, backgroundColor: t.border, marginVertical: space.xs }} />
      <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 }}>PRAY</Text>
      <Text style={{ fontFamily: fonts.italic, fontSize: 21, lineHeight: 28, color: t.text }}>{daily.prayer}</Text>
      {canCheckIn ? (
        <PressableScale
          disabled={prayed || checkIn.isPending}
          onPress={() => {
            tap('success');
            checkIn.mutate();
          }}
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            marginTop: space.xs,
            paddingVertical: 9,
            paddingHorizontal: 16,
            borderRadius: radius.pill,
            backgroundColor: prayed ? t.accentSoft : t.chip,
          }}>
          <Ionicons name={prayed ? 'checkmark-circle' : 'hand-left-outline'} size={17} color={prayed ? t.accent : t.primary} />
          <Text style={{ color: prayed ? t.accent : t.primary, fontWeight: '700' }}>{prayed ? 'Prayed today' : 'Amen'}</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: space.xl, gap: space.md, overflow: 'hidden' },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  card: { borderRadius: radius.lg, padding: space.xl, gap: space.md, borderWidth: StyleSheet.hairlineWidth },
});
