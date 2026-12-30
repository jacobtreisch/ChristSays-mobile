# Christ Says app

The phone app for Christ Says: the words of Jesus, every day.
Expo SDK 58, Expo Router, TypeScript, TanStack Query. Talks to the Christ Says API (`christsays-api` repo) at `https://api.christsays.com`.

This is a first testable version for your own phone, not a store build. It's free, with no ads and no payments.

## What's in it

- **Sign in:** Sign in with Apple, Google, or email and password with a 6-digit reset code by email.
- **First run:** what the app does, and an optional daily reminder time.
- **Today:** the day's saying of Jesus in red letters under a sky that follows the time of day, a short reflection and a one-line prayer, an "Amen" that counts the day toward your prayer streak, your streak, and the rest of this week's sayings.
- **Ask:** type what's on your heart ("I'm worried about money") or pick one of 22 topics, and read what Jesus said. It's a Postgres full-text search of the red letters plus a hand-picked list per topic. No AI writes the answer.
- **Share card:** the Share button on the day's saying makes a 4 by 5 image of it (paper or candlelight) to post or text.
- **Prayer wall:** people ask for prayer with their first name or anonymously, and others tap "Praying". No comments. Every post has Report and Block, people you've blocked are listed on your page, and the first post shows the wall's rules.
- **Journal:** your prayer journal. Add a prayer with a category, tap the hand each day you pray for it, mark it answered with a note, and keep a streak.
- **Gospels:** Matthew, Mark, Luke and John up front, and the whole World English Bible below. Tap a verse to share it, save it or pray about it.
- **You** (the round button on Today): streak and stats, saved verses, people you've blocked, the daily reminder, About (Bible source and credits), your name, sign out, delete account.
- **Home-screen widget (iPhone):** "Red Letter Daily" in small, medium and large sizes. The app gives it today's and tomorrow's saying, so it turns over at midnight.
- **Reminders:** local notifications set on the phone. No push server, no extra accounts.

The tab bar is the phone's own (`expo-router/native-tabs`): Liquid Glass on iOS 26 and later, with Ask in its own round search button.

## Where the words come from

- **Scripture:** the World English Bible (WEB), which is in the public domain. The API downloads it from eBible.org the first time it starts. The red letters come from the `\wj` marks in that text.
- **Reflections and prayers** under each daily saying were written for this app by Claude (Anthropic's AI). The About screen says so.

## Run it on your phone with Expo Go

1. Install Node 20 or newer, then in this folder:
   ```bash
   npm install
   cp .env.example .env
   ```
2. `.env` points at `https://api.christsays.com` by default. To use an API on your computer, set
   `EXPO_PUBLIC_API_URL` to your computer's LAN IP (not `localhost`) and port `5080`.
3. Start it:
   ```bash
   npx expo start
   ```
4. Install **Expo Go** and scan the QR code.

What works in Expo Go: email and password, Apple sign-in (on an iPhone), reminders, and every screen.
What needs a development build: Google sign-in and the home-screen widget.

## Development build (Google sign-in and the widget)

```bash
npx eas-cli@latest login
npx eas-cli@latest init          # links the project to your Expo account
npx eas-cli@latest build --profile development --platform ios   # or android
```

Install it, then run `npx expo start --dev-client`.
iOS builds need an Apple Developer account and your device registered (`npx eas-cli@latest device:create`).

### The widget needs an App Group

The widget and the app share today's saying through the App Group `group.com.christsays`. EAS sets it up when it
creates the iOS credentials. If you manage certificates yourself, add the App Group capability to both
`com.christsays` and the widget target `com.christsays.ExpoWidgetsTarget` in the Apple Developer site.

## Google sign-in setup

You create these in Google Cloud Console (APIs & Services, Credentials). The API README has the consent-screen steps.

1. Create three OAuth client ids: **Web application**, **iOS** (bundle id `com.christsays`) and
   **Android** (package `com.christsays`, plus the SHA-1 that `npx eas-cli@latest credentials` shows).
2. In `.env` set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` and
   `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` (the iOS client's "iOS URL scheme").
3. Put the same three client ids in the API's `Google__ClientIds` setting, separated by commas.

## Apple sign-in setup

In the Apple Developer site, turn on **Sign in with Apple** for the App ID `com.christsays`.
The API checks Apple’s tokens against `Apple__ClientIds`, which defaults to `com.christsays` plus Expo Go’s id for testing.

## Checks

```bash
npx tsc --noEmit
npx expo lint
```

## TestFlight (App Store Connect)

The `production` profile in `eas.json` builds for the App Store, bumps the build number by itself and points the
app at `https://api.christsays.com`. Only your Apple and Expo sign-ins are needed; nothing secret lives in this repo.

1. `npx eas-cli@latest login`, then `npx eas-cli@latest init`. Paste the project id it prints into `easProjectId`
   at the top of `app.config.ts` and commit it.
2. `npx eas-cli@latest build -p ios --profile production`. Sign in to Apple when it asks and let EAS create the
   certificates, register `com.christsays` and `com.christsays.ExpoWidgetsTarget`, and add the App Group.
3. In App Store Connect, add a new app (bundle id `com.christsays`, SKU `christsays`) if EAS didn't make it.
4. `npx eas-cli@latest submit -p ios --latest` uploads the build.
5. In App Store Connect, TestFlight, add yourself to an internal testing group, then install with the TestFlight app.

## Build pipelines (EAS Workflows)

Two workflows live in `.eas/workflows`:

- `testflight.yml` builds the iOS app in the cloud and sends it to TestFlight. It only runs when you start it, so
  it never uses up the free plan's builds on its own:
  `npx eas-cli@latest workflow:run .eas/workflows/testflight.yml`
- `update-on-merge.yml` runs on every push to `main` and publishes the JavaScript as an over-the-air update to the
  `production` channel. TestFlight builds pick it up on their next launch. Changes to native code (a new
  package with native code, permissions, the widget) still need a new build.

One-time setup:

1. Do steps 1 to 3 of the TestFlight list above (the project id makes both workflows and updates work).
2. `npx eas-cli@latest credentials -p ios`, pick **production**, and let it set up the build credentials and an
   **App Store Connect API key** for submissions. The key stays in EAS; it never goes in this repo.
3. In App Store Connect, App Information, copy the app's **Apple ID** (a number) into `eas.json` as
   `"ascAppId"` under `submit.production.ios`.
4. On expo.dev, open the project, then GitHub, and connect `jacobtreisch/ChristSays-mobile` so merges to `main`
   start the update workflow.

Don't run `eas update` from your own machine with a `.env` that points at localhost; the update would send every
TestFlight copy to your laptop.

`.env` isn't uploaded to EAS, so Google sign-in stays hidden in these builds until its `EXPO_PUBLIC_GOOGLE_*`
values are added as EAS environment variables.

## Analytics and error tracking (PostHog)

PostHog shows how many people use the app, which screens they open and what breaks. It's off until you set
`EXPO_PUBLIC_POSTHOG_KEY`; with no key the app sends nothing anywhere.

What it sends (all in `src/lib/analytics.ts`), every event tagged `app = christsays`:

- Screen views on every route change, by route name only (`prayer/[id]`, never the id or a search).
- App installed, updated, opened and backgrounded.
- Uncaught errors and unhandled promise rejections, with stack traces.
- `api_request_failed` for 5xx responses and network failures: method, route (ids and the query removed), status.
- Device details PostHog adds itself: model, OS, app version, locale, time zone, and a country and city guess from the IP.
- The internal user id once someone signs in (`identify`); `reset` on sign-out.
- These action events, with only flags, counts and fixed labels as properties:

| Event | When | Properties |
| --- | --- | --- |
| `signed_up` / `signed_in` | an account is made / someone signs in | `method`: email, google, apple, password_reset |
| `daily_saying_viewed` | Today shows the day's saying (once a day) | |
| `daily_amen_tapped` | Amen on Today (marks a day of prayer) | |
| `ask_searched` | Ask the Gospels runs a search | `had_results`, `result_count`, `typed`, `topic` (the picked topic's slug, or null) |
| `prayer_added` | a prayer goes in the journal | `category`, `has_verse` |
| `prayer_prayed` | "I prayed" on a journal prayer | |
| `prayer_answered` | a prayer is marked answered | `has_note` |
| `verse_saved` | a verse is bookmarked | |
| `wall_post_created` | a prayer wall post goes up | `anonymous` |
| `wall_praying_tapped` | Praying on someone's wall post | |
| `wall_post_reported` / `wall_author_blocked` | Report / Block on the wall | `reason` on reports (the fixed reason picked from the list) |
| `share_card_shared` | the share card image is shared | `style`: paper or candle |
| `passage_shared` | a passage is shared as text | `as`: text |
| `widget_opened_app` | a widget tap opened the app | `widget`: saying or prayers |

What it never sends: email, names, prayer text, prayer wall posts, journal content, answer notes, what people type into Ask,
console logs, taps or session replay.

Setup:

1. Create a PostHog project and copy its **project token** (starts with `phc_`) from Settings > Project.
2. Locally, put it in `.env` as `EXPO_PUBLIC_POSTHOG_KEY`, and set `EXPO_PUBLIC_POSTHOG_HOST` to
   `https://us.i.posthog.com` (US project) or `https://eu.i.posthog.com` (EU project).
3. For TestFlight builds and the update workflow, add both on expo.dev > the project > Environment variables, in
   the **production** environment (and preview/development if you use those), visibility **Plain text**. The token
   isn't secret: it ships inside the app either way.
4. In PostHog, turn on Error tracking > exception autocapture, or errors won't be recorded.

`expo-application`, `expo-device`, `expo-file-system` and `expo-localization` came with this, so make a new build
(TestFlight or development) to get them in; Expo Go already has all four.

## Asking people to update

When a new version is in the store, the app can ask people on older versions to update. The API decides which
versions are current from env vars in Coolify (`AppVersion__Ios__Latest`, `AppVersion__Ios__Minimum`,
`AppVersion__Ios__StoreUrl` and the same three for `Android`; see the API's README). On launch, and when it comes
back to the front after 30 minutes or more, the app compares them with its own `version` from `app.config.ts`:

- Below **Latest**: an "Update available" pop-up with Update and Not now. Not now hides it until an even newer
  version comes out.
- Below **Minimum**: a full-screen "Please update" page with only the button to the store. Nothing gets past it,
  Android's back button included.

Nothing set on the server, no connection, Expo Go and the web: no prompt. On Android the Update button uses
Google Play's own in-app update screen (`expo-in-app-updates`) when the app was installed from Play and Play has the
update, and opens the Play Store page otherwise. On iPhone it opens `AppVersion__Ios__StoreUrl`, or the App Store
app if that isn't set. `expo-in-app-updates` is linked on Android only (`expo.autolinking.ios.exclude` in
`package.json`), so it adds nothing to the iPhone app.

To release a version:

1. Raise `version` in `app.config.ts` (for example `1.0.0` to `1.1.0`). The build number goes up by itself.
2. Build and submit as usual, and wait until the new version is live in the store.
3. Then set `AppVersion__Ios__Latest=1.1.0` in Coolify and restart the API. Set `AppVersion__Ios__Minimum` too
   only when older versions really must stop (for example after an API change they can't handle).

Changes that are only JavaScript still go out by EAS Update as before and don't need any of this. The prompt is
for new store versions. Analytics events: `app_update_prompt_shown` (`kind`: optional or required, `current`,
`latest`), `app_update_tapped` and `app_update_dismissed`.

This adds a native module, so it needs a new build (TestFlight or development); EAS Update can't bring it to an
older build.

## Before a store release

- Use your own icon and splash if you want something other than the gold cross in `assets/images`.
- Add a privacy policy page (the stores ask for one): what's stored is the account email, name, prayers, saved verses, prayer days and prayer wall posts. With PostHog on, it also needs to say that usage and crash data (screens viewed, errors, device model, OS, app version, approximate location from the IP) goes to PostHog, linked to the account's internal id. The App Store privacy labels then need Identifiers (User ID), Usage Data (Product Interaction), Diagnostics (Crash Data, Other Diagnostic Data) and Location (Coarse Location), all linked to the user and used for Analytics/App Functionality, not tracking.
- Add terms of use that forbid objectionable posts on the prayer wall (Apple's rule for apps with user posts), and link both pages from the About screen.
- Read over the reflections in the API's `daily-sayings.json`.
- Set `App__ModerationEmail` on the API and check reported prayer wall posts within a day (Apple asks for this). The API README says how.
- The share card uses `react-native-view-shot` and `expo-sharing`, so make a new development build after pulling this (both work in Expo Go already).
