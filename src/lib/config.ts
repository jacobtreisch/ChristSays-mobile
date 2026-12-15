import Constants, { ExecutionEnvironment } from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';

type Extra = { apiUrl?: string; googleWebClientId?: string; googleIosClientId?: string };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

export const config = {
  apiUrl: (extra.apiUrl ?? 'http://localhost:5080').replace(/\/+$/, ''),
  googleWebClientId: extra.googleWebClientId ?? '',
  googleIosClientId: extra.googleIosClientId ?? '',
};

/** True in Expo Go, which only has the native modules Expo ships with it (no widgets, no Google sign-in). */
export const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/** Whether a native module is in this build, so code that needs it can be skipped instead of crashing. */
export function hasNativeModule(name: string): boolean {
  return !inExpoGo && requireOptionalNativeModule(name) != null;
}
