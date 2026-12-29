import { Divider, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, italic, kerning, lineLimit, minimumScaleFactor, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type DailyWidgetProps = {
  /** The words of Jesus for the day (red letters only). */
  words: string;
  reference: string;
  title: string;
  /** The day's reflection; only the large widget shows it. */
  reflection?: string;
};

/**
 * Red Letter Daily, on the Home Screen (small, medium, large) and the Lock Screen (inline, rectangular).
 * It runs outside the app, so everything it uses is inside this function: expo-widgets turns the function
 * into its own small bundle.
 */
const DailySayingWidget = (props: DailyWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const family = env.widgetFamily ?? 'systemMedium';
  const words = (props.words || 'Come to me, all you who labor and are heavily burdened, and I will give you rest.').replace(/^[“"]+|[”"]+$/g, '');
  const reference = props.reference || 'Matthew 11:28';
  // Like the app: ink on warm paper, red for His words; by candlelight in dark mode.
  const dark = env.colorScheme === 'dark';
  const paper = dark ? '#110F0C' : '#F4EFE5';
  const ink = dark ? '#EFE7D8' : '#1A1815';
  const muted = dark ? '#A79C8A' : '#6B6255';
  const red = dark ? '#E5726B' : '#AE1F2C';
  const gold = dark ? '#C9A86B' : '#A4834B';

  // Lock Screen, one line beside the clock: the system draws it in its own color.
  if (family === 'accessoryInline') {
    return (
      <Text modifiers={[lineLimit(1), widgetURL('christsays://?from=widget&widget=saying')]}>{`✝ “${words}”`}</Text>
    );
  }

  // Lock Screen, the wide slot under the clock. The system tints it, so no colors here.
  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[containerBackground(paper, 'widget'), widgetURL('christsays://?from=widget&widget=saying')]}>
        <Text modifiers={[font({ size: 11, weight: 'semibold' }), lineLimit(1)]}>{`✝ ${reference}`}</Text>
        <Text modifiers={[font({ size: 13, design: 'serif' }), italic(), lineLimit(3), minimumScaleFactor(0.8)]}>{`“${words}”`}</Text>
      </VStack>
    );
  }

  const small = family === 'systemSmall';
  const large = family === 'systemLarge';
  const reflection = (props.reflection ?? '').trim();
  return (
    <VStack
      alignment="leading"
      spacing={small ? 6 : 10}
      modifiers={[padding({ all: small ? 2 : 6 }), containerBackground(paper, 'widget'), widgetURL('christsays://?from=widget&widget=saying')]}>
      <Text modifiers={[font({ size: 10, weight: 'semibold' }), kerning(1.6), foregroundStyle(gold), lineLimit(1)]}>
        {small ? 'TODAY' : `RED LETTER DAILY · ${props.title.toUpperCase()}`}
      </Text>
      <Text
        modifiers={[
          font({ size: small ? 15 : large ? 21 : 17, design: 'serif', weight: 'medium' }),
          italic(),
          foregroundStyle(red),
          lineLimit(small ? 5 : large ? 7 : 4),
          minimumScaleFactor(0.7),
        ]}>
        {`“${words}”`}
      </Text>
      <Text modifiers={[font({ size: 12, weight: 'semibold', design: 'serif' }), foregroundStyle(ink)]}>{reference}</Text>
      {large && reflection ? (
        <VStack alignment="leading" spacing={8}>
          <Divider modifiers={[foregroundStyle(gold)]} />
          <Text modifiers={[font({ size: 14, design: 'serif' }), foregroundStyle(muted), lineLimit(5)]}>{reflection}</Text>
        </VStack>
      ) : null}
      <Spacer />
    </VStack>
  );
};

export const dailyWidget = createWidget<DailyWidgetProps>('DailySaying', DailySayingWidget, {
  words: 'Come to me, all you who labor and are heavily burdened, and I will give you rest.',
  reference: 'Matthew 11:28',
  title: 'Rest for the weary',
  reflection:
    'Jesus doesn’t ask the tired to try harder first. He asks them to come. The yoke he offers still pulls, but he pulls beside you, and that changes the weight of everything.',
});
