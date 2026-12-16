import { Platform } from 'react-native';

import { hasNativeModule } from '@/lib/config';
import type { Daily, Stats } from '@/lib/types';

import type { DailyWidgetProps } from './daily-widget';
import type { PrayerWidgetProps } from './prayer-widget';

function toProps(d: Daily): DailyWidgetProps {
  const red = d.passage.verses
    .flatMap((v) => v.segments.filter((s) => s.j).map((s) => s.t.trim()))
    .filter(Boolean)
    .join(' ');
  return { words: red || d.passage.text, reference: d.passage.reference, title: d.title, reflection: d.reflection };
}

function midnightAfter(date: string): Date {
  const [y, m, day] = date.split('-').map(Number);
  return new Date(y, m - 1, day + 1, 0, 0, 5);
}

function nextMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
}

/** Widgets exist only in an iOS build that has the widget module (not Android, web or Expo Go). */
function widgetsAvailable() {
  return Platform.OS === 'ios' && hasNativeModule('ExpoWidgets');
}

/**
 * Puts today's saying on the home-screen widget, and tomorrow's ready to switch over at midnight.
 * Only iOS has the widget for now. The widget code is loaded only when the build has the widget module,
 * so Android, web and Expo Go never touch it (loading it there throws "Cannot find native module").
 */
export async function syncWidget(today: Daily, tomorrow?: Daily) {
  if (!widgetsAvailable()) return;
  try {
    const { dailyWidget } = await import('./daily-widget');
    const entries = [{ date: new Date(), props: toProps(today) }];
    if (tomorrow) entries.push({ date: midnightAfter(today.date), props: toProps(tomorrow) });
    dailyWidget.updateTimeline(entries);
  } catch {
    // A widget update failing should never affect the app.
  }
}

/**
 * Puts the prayer journal's numbers on its widget. Pass null when signed out, so it stops showing them.
 * At midnight "prayed today" resets, and a streak that wasn't kept today drops to zero.
 */
export async function syncPrayerWidget(stats: Stats | null) {
  if (!widgetsAvailable()) return;
  try {
    const { prayerWidget } = await import('./prayer-widget');
    if (!stats) {
      prayerWidget.updateSnapshot({ signedIn: false, praying: 0, answered: 0, streak: 0, prayedToday: false });
      return;
    }
    const now: PrayerWidgetProps = {
      signedIn: true,
      praying: stats.praying,
      answered: stats.answered,
      streak: stats.streak.current,
      prayedToday: stats.streak.prayedToday,
    };
    const tomorrow: PrayerWidgetProps = { ...now, prayedToday: false, streak: now.prayedToday ? now.streak : 0 };
    prayerWidget.updateTimeline([
      { date: new Date(), props: now },
      { date: nextMidnight(), props: tomorrow },
    ]);
  } catch {
    // A widget update failing should never affect the app.
  }
}
