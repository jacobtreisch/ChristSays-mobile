import * as AppleAuthentication from 'expo-apple-authentication';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cross, Ornament, SmallCaps } from '@/components/ornament';
import { useSky } from '@/components/page';
import { Button, ErrorText, Field } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { config } from '@/lib/config';
import { appleAvailable, googleAvailable, signInWithApple, signInWithGoogle } from '@/lib/social';
import { fonts, skyColors, space, useTheme } from '@/lib/theme';

/** Sign in with Apple, Google, or email and password, under the hour's sky with Matthew 11:28 in red. */
export default function SignIn() {
  const { signIn, signInWithGoogleToken, signInWithAppleToken } = useAuth();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const sky = useSky();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<null | 'email' | 'google' | 'apple'>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasApple, setHasApple] = useState(false);
  const hasGoogle = googleAvailable();

  useEffect(() => {
    appleAvailable().then(setHasApple);
  }, []);

  const run = async (kind: 'email' | 'google' | 'apple', fn: () => Promise<void>) => {
    setBusy(kind);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + space.xl }}>
        <LinearGradient
          colors={skyColors(t, sky)}
          locations={[0, 0.6, 1]}
          style={{ paddingTop: insets.top + space.xxl * 1.6, paddingHorizontal: space.page, paddingBottom: space.xxl, gap: space.lg, alignItems: 'center' }}>
          <Animated.View entering={FadeIn.duration(800)}>
            <Cross size={30} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(100).duration(700)} style={{ alignItems: 'center', gap: 6 }}>
            <SmallCaps center>The words of Jesus</SmallCaps>
            <Text style={{ fontFamily: fonts.display, fontSize: 56, lineHeight: 60, color: t.text, textAlign: 'center' }}>Christ Says</Text>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(250).duration(700)} style={{ alignItems: 'center', gap: space.sm, maxWidth: 330 }}>
            <Ornament width={110} />
            <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 24, lineHeight: 32, color: t.red, textAlign: 'center', marginTop: space.sm }}>
              “Come to me, all you who labor and are heavily burdened, and I will give you rest.”
            </Text>
            <SmallCaps center color={t.gold}>
              Matthew 11:28
            </SmallCaps>
          </Animated.View>
        </LinearGradient>

        <Animated.View entering={FadeInDown.delay(350).duration(700)} style={{ paddingHorizontal: space.page, paddingTop: space.md, gap: space.lg }}>
          {hasApple ? (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              buttonStyle={t.dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={26}
              style={{ height: 52 }}
              onPress={() =>
                run('apple', async () => {
                  const r = await signInWithApple();
                  if (r) await signInWithAppleToken(r.idToken, r.nonce, r.fullName);
                })
              }
            />
          ) : null}
          {hasGoogle ? (
            <Button
              title="Continue with Google"
              icon="logo-google"
              variant="secondary"
              loading={busy === 'google'}
              onPress={() =>
                run('google', async () => {
                  const token = await signInWithGoogle();
                  if (token) await signInWithGoogleToken(token);
                })
              }
            />
          ) : null}
          {hasApple || hasGoogle ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xs }}>
              <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: t.border }} />
              <Text style={{ color: t.textFaint, fontFamily: fonts.bodyItalic, fontSize: 16 }}>or with email</Text>
              <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: t.border }} />
            </View>
          ) : null}
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" />
          <ErrorText message={error} />
          <Button title="Sign in" loading={busy === 'email'} disabled={!email || !password} onPress={() => run('email', () => signIn(email.trim(), password))} />
          <Link href="/forgot-password" style={{ alignSelf: 'center', paddingVertical: space.xs }}>
            <Text style={{ color: t.textMuted, fontFamily: fonts.bodyItalic, fontSize: 16 }}>Forgot your password?</Text>
          </Link>
        </Animated.View>

        <View style={{ alignItems: 'center', gap: space.md, marginTop: space.xl, paddingHorizontal: space.xl }}>
          <Link href="/sign-up">
            <Text style={{ color: t.accent, fontFamily: fonts.bodyMedium, fontSize: 17 }}>New here? Create a free account</Text>
          </Link>
          <Text style={{ color: t.textFaint, fontSize: 12, textAlign: 'center' }}>Free, with no ads. Scripture from the World English Bible.</Text>
          {__DEV__ ? <Text style={{ color: t.textFaint, fontSize: 11 }}>API: {config.apiUrl}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
