import * as AppleAuthentication from 'expo-apple-authentication';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, ErrorText, Field } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { config } from '@/lib/config';
import { appleAvailable, googleAvailable, signInWithApple, signInWithGoogle } from '@/lib/social';
import { fonts, radius, shadow, space, useTheme } from '@/lib/theme';

/** Sign in, as in Trope Shelf: Apple, Google, or email and password, under a night-to-wine hero with Matthew 11:28. */
export default function SignIn() {
  const { signIn, signInWithGoogleToken, signInWithAppleToken } = useAuth();
  const t = useTheme();
  const insets = useSafeAreaInsets();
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
          colors={t.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: insets.top + space.xxl * 1.5, paddingHorizontal: space.xl, paddingBottom: space.xxl * 2.2, gap: space.lg, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: -80, top: -40, width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(226,194,122,0.10)' }} />
          <View style={{ position: 'absolute', left: -60, bottom: -90, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(240,163,154,0.08)' }} />
          <Animated.View entering={FadeIn.duration(700)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <View style={{ width: 22, height: 1, backgroundColor: t.gold }} />
            <Text style={{ color: t.gold, fontSize: 12, fontWeight: '800', letterSpacing: 2.4 }}>THE WORDS OF JESUS</Text>
          </Animated.View>
          <Animated.Text entering={FadeInDown.delay(100).duration(700)} style={{ fontFamily: fonts.display, fontSize: 54, lineHeight: 56, color: t.heroText }}>
            Christ Says
          </Animated.Text>
          <Animated.View entering={FadeInDown.delay(250).duration(700)} style={{ gap: space.sm }}>
            <Text style={{ fontFamily: fonts.scriptureItalic, fontSize: 24, lineHeight: 32, color: t.heroRed }}>
              “Come to me, all you who labor and are heavily burdened, and I will give you rest.”
            </Text>
            <Text style={{ fontFamily: fonts.displaySemi, fontSize: 16, color: t.gold, letterSpacing: 0.4 }}>Matthew 11:28</Text>
          </Animated.View>
        </LinearGradient>

        <Animated.View
          entering={FadeInDown.delay(350).duration(700)}
          style={[
            { marginTop: -space.xxl * 1.4, marginHorizontal: space.lg, padding: space.xl, gap: space.md, borderRadius: radius.xl, backgroundColor: t.elevated, borderWidth: 1, borderColor: t.border },
            shadow(t, 3),
          ]}>
          {hasApple ? (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              buttonStyle={t.dark ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
              cornerRadius={25}
              style={{ height: 50 }}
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
              <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
              <Text style={{ color: t.textFaint, fontSize: 12, fontWeight: '700', letterSpacing: 1.2 }}>OR</Text>
              <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
            </View>
          ) : null}
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" />
          <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" />
          <ErrorText message={error} />
          <Button title="Sign in" loading={busy === 'email'} disabled={!email || !password} onPress={() => run('email', () => signIn(email.trim(), password))} />
          <Link href="/forgot-password" style={{ alignSelf: 'center', paddingVertical: space.xs }}>
            <Text style={{ color: t.textMuted, fontSize: 14 }}>Forgot your password?</Text>
          </Link>
        </Animated.View>

        <View style={{ alignItems: 'center', gap: space.md, marginTop: space.xl, paddingHorizontal: space.xl }}>
          <Link href="/sign-up">
            <Text style={{ color: t.primary, fontWeight: '700', fontSize: 15 }}>New here? Create a free account</Text>
          </Link>
          <Text style={{ color: t.textFaint, fontSize: 12, textAlign: 'center' }}>Free, with no ads. Scripture from the World English Bible.</Text>
          {__DEV__ ? <Text style={{ color: t.textFaint, fontSize: 11 }}>API: {config.apiUrl}</Text> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
