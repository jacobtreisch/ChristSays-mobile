import { AccessoryWidgetBackground, HStack, Image, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, kerning, lineLimit, minimumScaleFactor, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type PrayerWidgetProps = {
  signedIn: boolean;
  /** Prayers still being prayed for. */
  praying: number;
  answered: number;
  /** Days in a row with a prayer. */
  streak: number;
  prayedToday: boolean;
};

/**
 * The prayer journal at a glance: the streak, how many prayers are open and how many were answered.
 * It only ever shows numbers, never what anyone prayed for, so it's safe on the Lock Screen.
 * Tapping it opens the journal. Like the daily widget, everything it uses is inside this function.
 */
const PrayerJournalWidget = (props: PrayerWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const family = env.widgetFamily ?? 'systemSmall';
  const url = widgetURL('christsays://prayers?from=widget&widget=prayers');
  const dark = env.colorScheme === 'dark';
  const paper = dark ? '#110F0C' : '#F4EFE5';
  const ink = dark ? '#EFE7D8' : '#1A1815';
  const muted = dark ? '#A79C8A' : '#6B6255';
  const gold = dark ? '#C9A86B' : '#A4834B';
  const days = props.streak === 1 ? 'day' : 'days';

  if (family === 'accessoryCircular') {
    return (
      <ZStack modifiers={[containerBackground(paper, 'widget'), url]}>
        <AccessoryWidgetBackground />
        <VStack spacing={0}>
          <Image systemName={props.prayedToday ? 'flame.fill' : 'flame'} size={14} />
          <Text modifiers={[font({ size: 20, weight: 'semibold', design: 'serif' }), minimumScaleFactor(0.6)]}>
            {props.signedIn ? String(props.streak) : '–'}
          </Text>
        </VStack>
      </ZStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[containerBackground(paper, 'widget'), url]}>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), lineLimit(1)]}>✝ Prayer journal</Text>
        {props.signedIn ? (
          <VStack alignment="leading" spacing={1}>
            <Text modifiers={[font({ size: 15, weight: 'semibold', design: 'serif' }), lineLimit(1)]}>{`${props.streak} ${days} in a row`}</Text>
            <Text modifiers={[font({ size: 12 }), lineLimit(1)]}>{`${props.praying} praying · ${props.answered} answered`}</Text>
          </VStack>
        ) : (
          <Text modifiers={[font({ size: 12 }), lineLimit(2)]}>Sign in to see your journal</Text>
        )}
      </VStack>
    );
  }

  const label = (
    <Text modifiers={[font({ size: 10, weight: 'semibold' }), kerning(1.6), foregroundStyle(gold), lineLimit(1)]}>PRAYER JOURNAL</Text>
  );

  if (!props.signedIn) {
    return (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 4 }), containerBackground(paper, 'widget'), url]}>
        {label}
        <Spacer />
        <Text modifiers={[font({ size: 15, design: 'serif' }), foregroundStyle(ink)]}>Sign in to Christ Says to see your prayers here.</Text>
      </VStack>
    );
  }

  const today = props.prayedToday ? 'You’ve prayed today' : 'Take a moment to pray today';

  if (family === 'systemMedium') {
    const column = (value: number, caption: string) => (
      <VStack alignment="leading" spacing={2}>
        <Text modifiers={[font({ size: 30, weight: 'medium', design: 'serif' }), foregroundStyle(ink), minimumScaleFactor(0.6)]}>{String(value)}</Text>
        <Text modifiers={[font({ size: 11 }), foregroundStyle(muted), lineLimit(1)]}>{caption}</Text>
      </VStack>
    );
    return (
      <VStack alignment="leading" spacing={8} modifiers={[padding({ all: 6 }), containerBackground(paper, 'widget'), url]}>
        {label}
        <Spacer />
        <HStack spacing={22} alignment="bottom">
          {column(props.streak, `${days} in a row`)}
          {column(props.praying, 'praying')}
          {column(props.answered, 'answered')}
          <Spacer />
        </HStack>
        <Text modifiers={[font({ size: 12, design: 'serif' }), foregroundStyle(gold), lineLimit(1)]}>{today}</Text>
      </VStack>
    );
  }

  // systemSmall
  return (
    <VStack alignment="leading" spacing={4} modifiers={[padding({ all: 2 }), containerBackground(paper, 'widget'), url]}>
      {label}
      <Spacer />
      <HStack spacing={4} alignment="firstTextBaseline">
        <Text modifiers={[font({ size: 38, weight: 'medium', design: 'serif' }), foregroundStyle(ink), minimumScaleFactor(0.6)]}>{String(props.streak)}</Text>
        <Text modifiers={[font({ size: 12 }), foregroundStyle(muted)]}>{`${days} in a row`}</Text>
      </HStack>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(muted), lineLimit(1)]}>{`${props.praying} praying · ${props.answered} answered`}</Text>
      <Text modifiers={[font({ size: 11, design: 'serif' }), foregroundStyle(gold), lineLimit(1), minimumScaleFactor(0.8)]}>{today}</Text>
    </VStack>
  );
};

export const prayerWidget = createWidget<PrayerWidgetProps>('PrayerJournal', PrayerJournalWidget, {
  signedIn: false,
  praying: 0,
  answered: 0,
  streak: 0,
  prayedToday: false,
});
