import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import { Text, View } from 'react-native';

import { Body, Card, Heading, Screen } from '@/components/ui';
import { fonts, space, useTheme } from '@/lib/theme';

/** Where the words come from, who wrote what, and the promise that the app stays free. */
export default function About() {
  const t = useTheme();
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: space.xs, paddingVertical: space.lg }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 40, color: t.text }}>Christ Says</Text>
        <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 19, color: t.red, textAlign: 'center' }}>“Heaven and earth will pass away, but my words will not pass away.”</Text>
        <Text style={{ fontFamily: fonts.displaySemi, fontSize: 15, color: t.accent }}>Matthew 24:35</Text>
      </View>

      <Card>
        <Heading>The Bible text</Heading>
        <Body>
          Scripture in Christ Says is the World English Bible (WEB), a modern English translation that is in the public domain. The words of Jesus are
          shown in red, as marked in the WEB text from eBible.org.
        </Body>
        <Body muted style={{ fontSize: 14 }}>
          The name “World English Bible” is a trademark. The text is used here unchanged.
        </Body>
        <Text style={{ color: t.accent, fontFamily: fonts.bodyItalic }} onPress={() => void Linking.openURL('https://ebible.org/web/')}>
          ebible.org/web
        </Text>
      </Card>

      <Card>
        <Heading>The reflections and prayers</Heading>
        <Body>
          The short reflection and prayer under each daily saying were written for this app with the help of Claude, an AI from Anthropic. They are
          meant as a starting point for your own time with the words of Jesus, not as teaching to replace Scripture or your church.
        </Body>
      </Card>

      <Card>
        <Heading>Ask the Gospels</Heading>
        <Body>
          When you ask a question, Christ Says searches the words of Jesus in the four Gospels and shows the verses that fit. No AI writes the
          answer: everything you read there is Scripture.
        </Body>
      </Card>

      <Card>
        <Heading>Free, always</Heading>
        <Body>No ads, no subscriptions and no selling your data. Your prayers are private to your account, and you can delete them any time.</Body>
      </Card>

      <Body muted style={{ textAlign: 'center', fontSize: 12 }}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Body>
    </Screen>
  );
}
