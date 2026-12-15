import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

import { config, inExpoGo } from './config';

export type AppleResult = { idToken: string; nonce: string; fullName: string | null };

export async function appleAvailable(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

/** Native Sign in with Apple. Works in Expo Go too. Returns null if the user cancels. */
export async function signInWithApple(): Promise<AppleResult | null> {
  const nonce = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  try {
    const cred = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashed,
    });
    if (!cred.identityToken) throw new Error('Apple didn’t return a sign-in token.');
    const name = cred.fullName ? AppleAuthentication.formatFullName(cred.fullName) : '';
    return { idToken: cred.identityToken, nonce, fullName: name.trim() || null };
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null;
    throw e;
  }
}

type GoogleModule = typeof import('@react-native-google-signin/google-signin');
let google: GoogleModule | null | undefined;

// The Google library has native code that isn't in Expo Go, so it's loaded only when it's there.
function loadGoogle(): GoogleModule | null {
  if (google !== undefined) return google;
  if (inExpoGo) return (google = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    google = require('@react-native-google-signin/google-signin') as GoogleModule;
    google.GoogleSignin.configure({
      webClientId: config.googleWebClientId,
      iosClientId: config.googleIosClientId || undefined,
    });
  } catch {
    google = null;
  }
  return google;
}

export function googleAvailable(): boolean {
  return !!config.googleWebClientId && loadGoogle() !== null;
}

/** Native Google sign-in (development builds only). Returns the ID token, or null if cancelled. */
export async function signInWithGoogle(): Promise<string | null> {
  const g = loadGoogle();
  if (!g) throw new Error('Google sign-in needs a development build of the app.');
  await g.GoogleSignin.hasPlayServices();
  const res = await g.GoogleSignin.signIn();
  if (!g.isSuccessResponse(res)) return null;
  if (!res.data.idToken) throw new Error('Google didn’t return a sign-in token. Check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.');
  return res.data.idToken;
}

export async function signOutOfGoogle() {
  const g = google;
  if (g) await g.GoogleSignin.signOut().catch(() => undefined);
}
