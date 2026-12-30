import * as Application from 'expo-application';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import { track } from './analytics';
import { config, hasNativeModule, inExpoGo } from './config';

/**
 * The update prompt. The API says which versions are current (AppVersion__* env vars in Coolify, see the API's
 * README), and the app compares them with its own store version, the "1.0.0" in app.config.ts:
 *
 * - below latestVersion: an "Update available" pop-up that can be closed;
 * - below minimumVersion: a full-screen "Please update" page with only a button to the store.
 *
 * With nothing set on the server, or no connection, nothing shows. Expo Go and the web are skipped.
 */

export type AppVersionInfo = {
  platform: string;
  latestVersion: string | null;
  minimumVersion: string | null;
  storeUrl: string | null;
};

export type UpdateState =
  | { kind: 'none' }
  | { kind: 'optional' | 'required'; current: string; latest: string; storeUrl: string | null };

const DISMISSED_KEY = 'update.dismissed';
/** How often coming back to the app checks again. Opening it fresh always checks. */
const RECHECK_MS = 30 * 60 * 1000;

/** Compares dotted versions number by number: 2.10 is newer than 2.9, and 2.1 is the same as 2.1.0. */
export function compareVersions(a: string, b: string): number {
  const x = a.split('.').map((n) => parseInt(n, 10) || 0);
  const y = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return Math.sign(d);
  }
  return 0;
}

const isVersion = (v: string | null | undefined): v is string => !!v && /^\d+(\.\d+)*$/.test(v);

/** What to show for this version, from what the API sent. Pure, so it's easy to reason about. */
export function decide(current: string | null, info: AppVersionInfo | null, dismissed: string | null): UpdateState {
  if (!isVersion(current) || !info) return { kind: 'none' };
  const latest = isVersion(info.latestVersion) ? info.latestVersion : null;
  const minimum = isVersion(info.minimumVersion) ? info.minimumVersion : null;
  const storeUrl = info.storeUrl || null;
  if (minimum && compareVersions(current, minimum) < 0) {
    return { kind: 'required', current, latest: latest && compareVersions(latest, minimum) > 0 ? latest : minimum, storeUrl };
  }
  // "Not now" hides the pop-up until a newer version than the one dismissed comes out.
  if (latest && compareVersions(current, latest) < 0 && latest !== dismissed) return { kind: 'optional', current, latest, storeUrl };
  return { kind: 'none' };
}

async function fetchInfo(): Promise<AppVersionInfo | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${config.apiUrl}/api/v1/app-version?platform=${Platform.OS}`, {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    });
    return res.ok ? ((await res.json()) as AppVersionInfo) : null;
  } catch {
    return null; // offline or the server is down: no prompt, try again next time
  } finally {
    clearTimeout(timer);
  }
}

/** Checks on launch and when the app comes back to the front, and says what to show. */
export function useAppUpdate() {
  const [state, setState] = useState<UpdateState>({ kind: 'none' });
  const lastCheck = useRef(0);
  /** The prompt last reported to analytics, so a re-check that finds the same thing doesn't count it twice. */
  const shown = useRef('');
  const enabled = (Platform.OS === 'ios' || Platform.OS === 'android') && !inExpoGo;

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const check = async () => {
      lastCheck.current = Date.now();
      const [info, dismissed] = await Promise.all([fetchInfo(), SecureStore.getItemAsync(DISMISSED_KEY).catch(() => null)]);
      // No answer keeps what's showing, so the "Please update" page doesn't vanish when the connection drops.
      if (!alive || !info) return;
      const next = decide(Application.nativeApplicationVersion, info, dismissed);
      const key = next.kind === 'none' ? '' : `${next.kind}:${next.latest}`;
      if (next.kind !== 'none' && key !== shown.current) {
        track('app_update_prompt_shown', { kind: next.kind, current: next.current, latest: next.latest });
      }
      shown.current = key;
      setState(next);
    };
    void check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && Date.now() - lastCheck.current > RECHECK_MS) void check();
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, [enabled]);

  const dismiss = () => {
    if (state.kind !== 'optional') return;
    track('app_update_dismissed', { latest: state.latest });
    void SecureStore.setItemAsync(DISMISSED_KEY, state.latest).catch(() => undefined);
    setState({ kind: 'none' });
  };

  return { state, dismiss };
}

/**
 * Sends people to the new version. On Android this uses Google Play's own in-app update screen when the build has
 * it and Play has the update (immediate for a required update, a download in the background otherwise), and
 * the Play Store page if not. On iPhone it opens the App Store link from the server.
 */
export async function openUpdate(state: Exclude<UpdateState, { kind: 'none' }>) {
  track('app_update_tapped', { kind: state.kind, latest: state.latest });
  if (Platform.OS === 'android' && hasNativeModule('ExpoInAppUpdates')) {
    try {
      const updates = await import('expo-in-app-updates');
      const info = await updates.checkForUpdate();
      if (info.updateAvailable) {
        const immediate = state.kind === 'required' && info.immediateAllowed !== false;
        if (await updates.startUpdate(immediate)) return;
      }
    } catch {
      // Not installed from Google Play (a test build), or Play couldn't start it: fall back to the store page.
    }
  }
  const fallback =
    Platform.OS === 'android'
      ? [`market://details?id=${Application.applicationId}`, `https://play.google.com/store/apps/details?id=${Application.applicationId}`]
      : ['itms-apps://apps.apple.com'];
  for (const url of [state.storeUrl, ...fallback]) {
    if (!url) continue;
    try {
      await Linking.openURL(url);
      return;
    } catch {
      // try the next one
    }
  }
}
