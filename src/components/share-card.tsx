import type { ComponentRef, Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { longDate } from '@/lib/dates';
import { fonts, palettes } from '@/lib/theme';
import type { Daily } from '@/lib/types';

import { Cross, Ornament } from './ornament';
import { redWords } from './scripture';

export type CardStyle = 'paper' | 'candle';

/** Bigger words when the saying is short, smaller when it's long, so every card fills the same frame. */
function sizeFor(words: string): number {
  const n = words.length;
  if (n < 90) return 30;
  if (n < 160) return 26;
  if (n < 260) return 22;
  if (n < 380) return 19;
  return 16;
}

/**
 * The day's saying as an image to share, 4 by 5 like an Instagram post: warm paper (or candlelight), a thin
 * gold frame, the words of Jesus in red, the reference, and the app's name at the foot. Drawn with fixed
 * colours so it looks the same whatever mode the phone is in.
 */
export type CardRef = ComponentRef<typeof View>;

export function ShareCard({ daily, style, width, ref }: { daily: Daily; style: CardStyle; width: number; ref?: Ref<CardRef> }) {
  const c = style === 'candle' ? palettes.dark : palettes.light;
  const words = redWords(daily.passage).replace(/^[“"‘']+|[”"’']+$/g, '');
  const scale = width / 340;
  const size = sizeFor(words) * scale;
  const caps = { color: c.gold, fontSize: 10 * scale, fontWeight: '600' as const, letterSpacing: 2 * scale, textTransform: 'uppercase' as const, textAlign: 'center' as const };

  return (
    <View ref={ref} collapsable={false} style={{ width, height: width * 1.25, backgroundColor: c.background, padding: 12 * scale }}>
      <View
        style={{
          flex: 1,
          borderWidth: Math.max(StyleSheet.hairlineWidth * 2, 1 * scale),
          borderColor: c.gold,
          paddingHorizontal: 24 * scale,
          paddingVertical: 22 * scale,
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View style={{ alignItems: 'center', gap: 8 * scale }}>
          <Cross size={18 * scale} color={c.gold} />
          <Text style={caps}>{longDate(daily.date)}</Text>
        </View>

        <View style={{ alignItems: 'center', gap: 14 * scale, flexShrink: 1 }}>
          <Text style={{ fontFamily: fonts.italic, fontSize: 15 * scale, color: c.textMuted, textAlign: 'center' }}>{daily.title}</Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            numberOfLines={14}
            style={{ fontFamily: fonts.scriptureItalic, fontSize: size, lineHeight: size * 1.3, color: c.red, textAlign: 'center' }}>
            “{words}”
          </Text>
          <Ornament width={80 * scale} color={c.gold} />
          <Text style={[caps, { color: c.text, fontSize: 11 * scale }]}>{daily.passage.reference}</Text>
        </View>

        <View style={{ alignItems: 'center', gap: 2 * scale }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 20 * scale, color: c.text }}>Christ Says</Text>
          <Text style={{ fontFamily: fonts.bodyItalic, fontSize: 11 * scale, color: c.textMuted }}>A saying of Jesus every day · christsays.com</Text>
        </View>
      </View>
    </View>
  );
}
