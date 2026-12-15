import { Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, italic, kerning, lineLimit, minimumScaleFactor, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type DailyWidgetProps = {
  /** The words of Jesus for the day (red letters only). */
  words: string;
  reference: string;
  title: string;
};

/**
 * The home-screen widget (iOS). It runs outside the app, so everything it uses is inside this function:
 * expo-widgets turns the function into its own small bundle.
 */
const DailySayingWidget = (props: DailyWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const small = env.widgetFamily === 'systemSmall';
  const large = env.widgetFamily === 'systemLarge';
  const words = props.words || 'Come to me, all you who labor and are heavily burdened, and I will give you rest.';
  const reference = props.reference || 'Matthew 11:28';
  // Like the app: ink on warm paper, red for His words; by candlelight in dark mode.
  const dark = env.colorScheme === 'dark';
  const paper = dark ? '#110F0C' : '#F4EFE5';
  const ink = dark ? '#EFE7D8' : '#1A1815';
  const red = dark ? '#E5726B' : '#AE1F2C';
  const gold = dark ? '#C9A86B' : '#A4834B';
  return (
    <VStack
      alignment="leading"
      spacing={small ? 6 : 10}
      modifiers={[
        padding({ all: small ? 2 : 6 }),
        containerBackground(paper, 'widget'),
        widgetURL('christsays://'),
      ]}>
      <Text modifiers={[font({ size: 10, weight: 'semibold' }), kerning(1.6), foregroundStyle(gold)]}>
        {small ? 'TODAY' : `RED LETTER DAILY · ${props.title.toUpperCase()}`}
      </Text>
      <Text
        modifiers={[
          font({ size: small ? 15 : large ? 22 : 17, design: 'serif', weight: 'medium' }), italic(),
          foregroundStyle(red),
          lineLimit(small ? 5 : large ? 12 : 4),
          minimumScaleFactor(0.7),
        ]}>
        {`“${words.replace(/^[“"]+|[”"]+$/g, '')}”`}
      </Text>
      <Spacer />
      <Text modifiers={[font({ size: 12, weight: 'semibold', design: 'serif' }), foregroundStyle(ink)]}>{reference}</Text>
    </VStack>
  );
};

export const dailyWidget = createWidget<DailyWidgetProps>('DailySaying', DailySayingWidget, {
  words: 'Come to me, all you who labor and are heavily burdened, and I will give you rest.',
  reference: 'Matthew 11:28',
  title: 'Rest for the weary',
});
