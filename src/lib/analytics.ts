import PostHog from 'posthog-react-native';

// Product analytics and error tracking through PostHog. One PostHog project is shared by several apps,
// so every event carries app = "christsays" to tell them apart.
//
// What is sent: screen views (route names only, never their values), app opened / backgrounded / installed /
// updated, uncaught errors and rejected promises, failed API calls (method, route, status), and device info
// PostHog adds itself (model, OS, app version, locale, time zone; PostHog also guesses country and city from the IP).
// Users are identified by their internal user id only.
//
// What is never sent: email, names, prayer text, prayer wall posts, journal content, what someone typed into Ask,
// console logs, taps (touch autocapture is off) and session replay (off).
//
// With no EXPO_PUBLIC_POSTHOG_KEY, nothing here runs: no client, no storage, no network calls.

const APP = 'christsays';
const key = process.env.EXPO_PUBLIC_POSTHOG_KEY?.trim() ?? '';
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST?.trim() || 'https://us.i.posthog.com';

function create(): PostHog | null {
  if (!key) return null;
  try {
    return new PostHog(key, {
      host,
      captureAppLifecycleEvents: true,
      enableSessionReplay: false,
      // Only count people once they sign in, so person profiles stay tied to real accounts.
      personProfiles: 'identified_only',
      errorTracking: {
        autocapture: { uncaughtExceptions: true, unhandledRejections: true, console: false },
      },
      before_send: (event) => ({ ...event, properties: { ...event.properties, app: APP } }),
    });
  } catch {
    // Analytics must never stop the app from starting.
    return null;
  }
}

export const posthog = create();
void posthog?.register({ app: APP }).catch(() => undefined);

/** Ties events to the signed-in account by its internal id. Nothing else about the person is sent. */
export function identifyUser(userId: string) {
  if (!posthog || posthog.getDistinctId() === userId) return;
  posthog.identify(userId);
}

/** Forgets the signed-in account on this device after sign-out or account deletion. */
export function resetUser() {
  if (!posthog) return;
  posthog.reset();
  void posthog.register({ app: APP }).catch(() => undefined);
}

/**
 * Records a screen view. `name` is the route pattern from expo-router (like "prayer/[id]"), never the filled-in
 * path, so ids, dates and search text stay on the phone.
 */
export function trackScreen(name: string) {
  void posthog?.screen(name).catch(() => undefined);
}

/** Records an API call that failed on the server or never reached it. Client errors (4xx) are normal and skipped. */
export function trackApiFailure(method: string, path: string, status: number, code: string) {
  if (!posthog || (status >= 400 && status < 500)) return;
  posthog.capture('api_request_failed', { method, route: routeOf(path), status, code });
}

/** "/prayers/42/answer?x=1" -> "/prayers/:id/answer". Drops the query (Ask puts what people typed there). */
export function routeOf(path: string): string {
  return path
    .split('?')[0]
    .split('/')
    .map((part) => (/^\d+$/.test(part) || /^[0-9a-f-]{16,}$/i.test(part) || /^\d{4}-\d{2}-\d{2}$/.test(part) ? ':id' : part))
    .join('/');
}

/** Records an error that was caught and handled, so it still shows in error tracking. */
export function trackError(error: unknown, where: string) {
  posthog?.captureException(error, { where });
}

/** Values an event may carry: flags, counts and fixed labels only. Never text that a person wrote or typed. */
export type EventProps = Record<string, string | number | boolean | null>;

/** An action event, like 'prayer_added'. Does nothing when PostHog is off. */
export function track(event: string, props?: EventProps) {
  posthog?.capture(event, props);
}

/** Records a tap on a widget that opened the app. Widget links carry ?from=widget plus the widget's name. */
export function trackWidgetOpen(url: string | null) {
  if (!url || !/[?&]from=widget\b/.test(url)) return;
  const widget = /[?&]widget=([a-z]+)/.exec(url)?.[1] ?? 'unknown';
  track('widget_opened_app', { widget });
}
