import type { ConfigContext, ExpoConfig } from 'expo/config';

// Everything that changes between your machine, the test server and a release comes from env vars.
// Copy .env.example to .env and fill it in. Only EXPO_PUBLIC_* values end up inside the app.
const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.christsays.com';
const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME;

// Plain http (localhost or a bare server IP) is blocked by iOS and Android unless we opt out.
// This is for testing only: a store release talks to https://api.christsays.com.
const allowHttp = apiUrl.startsWith('http://');

// Your EAS project id. `npx eas-cli@latest init` prints it but can't write into a .ts file, so paste it here once.
const easProjectId = '';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Christ Says',
  slug: 'christsays',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'christsays',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.christsays',
    supportsTablet: false,
    usesAppleSignIn: true,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      // The share sheet offers "Save Image" for share cards; iOS closes the app without this line.
      NSPhotoLibraryAddUsageDescription: 'Christ Says saves the share card image to your photos when you ask it to.',
      ...(allowHttp ? { NSAppTransportSecurity: { NSAllowsArbitraryLoads: true } } : {}),
    },
    // Apple asks every app to say why it uses these system APIs (React Native and Expo use them).
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyAccessedAPITypes: [
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults', NSPrivacyAccessedAPITypeReasons: ['CA92.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp', NSPrivacyAccessedAPITypeReasons: ['C617.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime', NSPrivacyAccessedAPITypeReasons: ['35F9.1'] },
        { NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace', NSPrivacyAccessedAPITypeReasons: ['E174.1'] },
      ],
    },
  },
  android: {
    package: 'com.christsays',
    adaptiveIcon: {
      backgroundColor: '#2B1419',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  web: { favicon: './assets/images/favicon.png' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-apple-authentication',
    ['expo-splash-screen', { backgroundColor: '#F4EFE5', image: './assets/images/splash-icon.png', imageWidth: 96, dark: { backgroundColor: '#110F0C' } }],
    ['expo-notifications', { color: '#AE1F2C' }],
    [
      'expo-widgets',
      {
        // The widget and the app share today's saying through the App Group group.com.christsays.
        // EAS registers both ids and the App Group when it makes the iOS credentials.
        bundleIdentifier: 'com.christsays.ExpoWidgetsTarget',
        groupIdentifier: 'group.com.christsays',
        widgets: [
          {
            name: 'DailySaying',
            displayName: 'Red Letter Daily',
            description: 'Today’s saying of Jesus, in red letters. The large size adds the day’s reflection.',
            supportedFamilies: ['systemSmall', 'systemMedium', 'systemLarge', 'accessoryInline', 'accessoryRectangular'],
          },
          {
            name: 'PrayerJournal',
            displayName: 'Prayer Journal',
            description: 'Your prayer streak, and how many prayers are open and answered.',
            supportedFamilies: ['systemSmall', 'systemMedium', 'accessoryCircular', 'accessoryRectangular'],
          },
        ],
      },
    ],
    ['expo-build-properties', { android: { usesCleartextTraffic: allowHttp } }],
    // Google sign-in needs its iOS URL scheme at build time, so it's only added once you've set one up.
    ...(googleIosUrlScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme: googleIosUrlScheme }] as [string, unknown]] : []),
  ],
  // Over-the-air updates (EAS Update). A JS-only change reaches TestFlight and store builds without a new build;
  // anything that changes native code gets a new runtime version and needs a new build.
  runtimeVersion: { policy: 'fingerprint' },
  ...(easProjectId ? { updates: { url: `https://u.expo.dev/${easProjectId}` } } : {}),
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: {
    ...(easProjectId ? { eas: { projectId: easProjectId } } : {}),
    apiUrl,
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
  },
});
