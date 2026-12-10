import * as SecureStore from 'expo-secure-store';

import type { AuthTokens } from './types';

// Tokens live in the device keychain / keystore, never in plain storage.
const KEY = 'christsays.tokens';
let cached: AuthTokens | null | undefined;

export async function loadTokens(): Promise<AuthTokens | null> {
  if (cached !== undefined) return cached;
  const raw = await SecureStore.getItemAsync(KEY);
  cached = raw ? (JSON.parse(raw) as AuthTokens) : null;
  return cached;
}

export async function saveTokens(tokens: AuthTokens | null): Promise<void> {
  cached = tokens;
  if (tokens) await SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
  else await SecureStore.deleteItemAsync(KEY);
}
