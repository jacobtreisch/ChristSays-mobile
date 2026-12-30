import { useState } from 'react';
import { Modal, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { openUpdate, useAppUpdate } from '@/lib/app-update';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';

import { Cross, Ornament, SmallCaps } from './ornament';
import { Button } from './ui';

const store = Platform.OS === 'android' ? 'Google Play' : 'the App Store';

/**
 * Asks people on an old version to update. A newer version gets a small leaf over the page that can be put
 * away; a version too old to work gets a full page with only the way to the store, and no way past it.
 */
export function UpdatePrompt() {
  const t = useTheme();
  const { state, dismiss } = useAppUpdate();
  const [opening, setOpening] = useState(false);
  if (state.kind === 'none') return null;

  const update = async () => {
    setOpening(true);
    try {
      await openUpdate(state);
    } finally {
      setOpening(false);
    }
  };

  if (state.kind === 'required') {
    return (
      // onRequestClose does nothing, so Android's back button can't get past it either.
      <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={() => undefined} statusBarTranslucent>
        <SafeAreaView style={{ flex: 1, backgroundColor: t.background }}>
          <Animated.View entering={FadeIn.duration(400)} style={styles.page}>
            <Cross size={30} />
            <View style={{ gap: space.md, alignItems: 'center' }}>
              <SmallCaps center color={t.accent}>
                A new edition
              </SmallCaps>
              <Text style={[styles.title, { color: t.text }]}>Please update Christ Says</Text>
              <Text style={[styles.body, { color: t.textMuted }]}>
                This version ({state.current}) no longer works. Update to {state.latest} in {store} to keep reading, praying
                and keeping your journal. Your prayers and saved verses will be waiting.
              </Text>
            </View>
            <Ornament width={140} />
            <Button title={`Update in ${store}`} icon="arrow-down-circle-outline" onPress={update} loading={opening} style={{ alignSelf: 'stretch' }} />
          </Animated.View>
        </SafeAreaView>
      </Modal>
    );
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss} statusBarTranslucent>
      <View style={[styles.scrim, { backgroundColor: t.overlay }]}>
        <Animated.View
          entering={FadeInDown.duration(320)}
          accessibilityViewIsModal
          style={[styles.leaf, { backgroundColor: t.elevated, borderColor: t.border }, shadow(t, 3)]}>
          <Cross size={20} />
          <SmallCaps center color={t.accent}>
            Update available
          </SmallCaps>
          <Text style={[styles.heading, { color: t.text }]}>Christ Says {state.latest} is ready</Text>
          <Text style={[styles.body, { color: t.textMuted }]}>
            You have {state.current}. The new version is waiting in {store}.
          </Text>
          <View style={{ alignSelf: 'stretch', gap: space.sm, marginTop: space.sm }}>
            <Button title="Update" onPress={update} loading={opening} />
            <Button title="Not now" variant="ghost" onPress={dismiss} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl, paddingHorizontal: space.page + space.md },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, textAlign: 'center' },
  heading: { fontFamily: fonts.displaySemi, fontSize: 26, lineHeight: 31, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, textAlign: 'center' },
  scrim: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.page },
  leaf: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
    paddingBottom: space.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
