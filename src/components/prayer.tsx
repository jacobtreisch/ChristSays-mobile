import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { localDate, relative } from '@/lib/dates';
import { usePrayed } from '@/lib/queries';
import { categoryStyle, fonts, radius, shadow, space, useTheme } from '@/lib/theme';
import type { Prayer, PrayerCategory } from '@/lib/types';

import { PressableScale, tap } from './motion';
import type { IconName } from './ui';

/** "Today" reads as "today" inside a sentence. */
export function when(iso: string): string {
  const r = relative(iso);
  return r === 'Today' || r === 'Yesterday' ? r.toLowerCase() : /^\d/.test(r) ? r : `on ${r}`;
}

export const CATEGORIES = Object.keys(categoryStyle) as PrayerCategory[];

export function CategoryIcon({ category, size = 38 }: { category: string; size?: number }) {
  const c = categoryStyle[category] ?? categoryStyle.other;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: `${c.color}22` }}>
      <Ionicons name={c.icon as IconName} size={size * 0.5} color={c.color} />
    </View>
  );
}

/** True when the person has already marked this prayer prayed today (on this phone's calendar). */
export function prayedToday(p: Prayer): boolean {
  return !!p.lastPrayedAt && localDate(new Date(p.lastPrayedAt)) === localDate();
}

/** A prayer in the journal list. Tap to open; the button on the right marks it prayed today. */
export function PrayerCard({ prayer }: { prayer: Prayer }) {
  const t = useTheme();
  const prayed = usePrayed();
  const c = categoryStyle[prayer.category] ?? categoryStyle.other;
  const answered = !!prayer.answeredAt;
  const done = prayedToday(prayer) || (prayed.isSuccess && prayed.variables === prayer.prayerId);
  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.prayerId } })}
      style={[{ flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }, shadow(t, 1)]}>
      <CategoryIcon category={prayer.category} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 21, lineHeight: 24, color: t.text }} numberOfLines={2}>
          {prayer.title}
        </Text>
        {answered && prayer.answerNote ? (
          <Text style={{ fontFamily: fonts.italic, fontSize: 16, color: t.textMuted }} numberOfLines={2}>
            {prayer.answerNote}
          </Text>
        ) : prayer.details ? (
          <Text style={{ color: t.textMuted, fontSize: 14 }} numberOfLines={2}>
            {prayer.details}
          </Text>
        ) : null}
        <Text style={{ color: answered ? t.success : t.textFaint, fontSize: 12, fontWeight: '600', marginTop: 2 }}>
          {answered
            ? `Answered ${when(prayer.answeredAt!)}`
            : `${c.label} · ${prayer.prayedCount === 0 ? `added ${when(prayer.createdAt)}` : `prayed ${prayer.prayedCount} ${prayer.prayedCount === 1 ? 'time' : 'times'}`}`}
        </Text>
      </View>
      {!answered ? (
        <PressableScale
          disabled={done || prayed.isPending}
          scaleTo={0.88}
          accessibilityRole="button"
          accessibilityLabel={done ? 'Prayed today' : 'Mark prayed today'}
          onPress={() => {
            tap('success');
            prayed.mutate(prayer.prayerId);
          }}
          style={{
            alignSelf: 'center',
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? t.accentSoft : t.chip,
          }}>
          <Ionicons name={done ? 'checkmark' : 'hand-left-outline'} size={20} color={done ? t.accent : t.primary} />
        </PressableScale>
      ) : (
        <Ionicons name="sparkles" size={20} color={t.accent} style={{ alignSelf: 'center' }} />
      )}
    </PressableScale>
  );
}
