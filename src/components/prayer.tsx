import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { localDate, relative } from '@/lib/dates';
import { usePrayed } from '@/lib/queries';
import { categoryStyle, fonts, space, useTheme } from '@/lib/theme';
import type { Prayer, PrayerCategory } from '@/lib/types';

import { PressableScale, tap } from './motion';
import { SmallCaps } from './ornament';
import type { IconName } from './ui';

/** "Today" reads as "today" inside a sentence. */
export function when(iso: string): string {
  const r = relative(iso);
  return r === 'Today' || r === 'Yesterday' ? r.toLowerCase() : /^\d/.test(r) ? r : `on ${r}`;
}

export const CATEGORIES = Object.keys(categoryStyle) as PrayerCategory[];

/** A small coloured dot and the category name in small capitals. */
export function CategoryLabel({ category }: { category: string }) {
  const c = categoryStyle[category] ?? categoryStyle.other;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c.color }} />
      <SmallCaps size={10}>{c.label}</SmallCaps>
    </View>
  );
}

export function CategoryIcon({ category, size = 38 }: { category: string; size?: number }) {
  const c = categoryStyle[category] ?? categoryStyle.other;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: `${c.color}66` }}>
      <Ionicons name={c.icon as IconName} size={size * 0.48} color={c.color} />
    </View>
  );
}

/** True when the person has already marked this prayer prayed today (on this phone's calendar). */
export function prayedToday(p: Prayer): boolean {
  return !!p.lastPrayedAt && localDate(new Date(p.lastPrayedAt)) === localDate();
}

/**
 * A prayer as a line in a journal: the day it was written in the margin, the prayer in the book face, and a
 * round button on the right to say you prayed for it today.
 */
export function PrayerCard({ prayer }: { prayer: Prayer }) {
  const t = useTheme();
  const prayed = usePrayed();
  const answered = !!prayer.answeredAt;
  const done = prayedToday(prayer) || (prayed.isSuccess && prayed.variables === prayer.prayerId);
  const d = new Date(answered ? prayer.answeredAt! : prayer.createdAt);
  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/prayer/[id]', params: { id: prayer.prayerId } })}
      scaleTo={0.985}
      style={{ flexDirection: 'row', gap: space.lg, paddingVertical: space.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.border }}>
      <View style={{ width: 38, alignItems: 'center', paddingTop: 3 }}>
        <SmallCaps size={10} color={t.gold}>
          {d.toLocaleDateString(undefined, { month: 'short' })}
        </SmallCaps>
        <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 26, color: t.textMuted }}>{d.getDate()}</Text>
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 22, lineHeight: 26, color: t.text }} numberOfLines={2}>
          {prayer.title}
        </Text>
        {answered && prayer.answerNote ? (
          <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 16, lineHeight: 22, color: t.accent }} numberOfLines={2}>
            {prayer.answerNote}
          </Text>
        ) : prayer.details ? (
          <Text style={{ fontFamily: fonts.body, color: t.textMuted, fontSize: 16, lineHeight: 22 }} numberOfLines={2}>
            {prayer.details}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: 2 }}>
          <CategoryLabel category={prayer.category} />
          <Text style={{ color: t.textFaint, fontSize: 12 }}>
            {answered
              ? `· answered ${when(prayer.answeredAt!)}`
              : prayer.prayedCount === 0
                ? ''
                : `· prayed ${prayer.prayedCount} ${prayer.prayedCount === 1 ? 'time' : 'times'}`}
          </Text>
        </View>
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
            width: 42,
            height: 42,
            borderRadius: 21,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: done ? 0 : StyleSheet.hairlineWidth * 2,
            borderColor: t.border,
            backgroundColor: done ? t.accentSoft : 'transparent',
          }}>
          <Ionicons name={done ? 'checkmark' : 'hand-left-outline'} size={19} color={done ? t.accent : t.text} />
        </PressableScale>
      ) : (
        <Ionicons name="sparkles-outline" size={19} color={t.gold} style={{ alignSelf: 'center' }} />
      )}
    </PressableScale>
  );
}
