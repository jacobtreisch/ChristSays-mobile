import { Platform } from 'react-native';

import { hasNativeModule } from '@/lib/config';
import type { Daily } from '@/lib/types';

import type { DailyWidgetProps } from './daily-widget';

function toProps(d: Daily): DailyWidgetProps {
  const red = d.passage.verses
    .flatMap((v) => v.segments.filter((s) => s.j).map((s) => s.t.trim()))
    .filter(Boolean)
    .join(' ');
  return { words: red || d.passage.text, reference: d.passage.reference, title: d.title };
}

function midnightAfter(date: string): Date {
  const [y, m, day] = date.split('-').map(Number);
  return new Date(y, m - 1, day + 1, 0, 0, 5);
}

/**
 * Puts today's saying on the home-screen widget, and tomorrow's ready to switch over at midnight.
 * Only iOS has the widget for now. The widget code is loaded only when the build has the widget module,
 * so Android, web and Expo Go never touch it (loading it there throws "Cannot find native module").
 */
export async function syncWidget(today: Daily, tomorrow?: Daily) {
  if (Platform.OS !== 'ios' || !hasNativeModule('ExpoWidgets')) return;
  try {
    const { dailyWidget } = await import('./daily-widget');
    const entries = [{ date: new Date(), props: toProps(today) }];
    if (tomorrow) entries.push({ date: midnightAfter(today.date), props: toProps(tomorrow) });
    dailyWidget.updateTimeline(entries);
  } catch {
    // A widget update failing should never affect the app.
  }
}
