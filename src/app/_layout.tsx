import {
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
  CormorantGaramond_500Medium_Italic,
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
  useFonts,
} from '@expo-google-fonts/cormorant-garamond';
import { EBGaramond_400Regular, EBGaramond_400Regular_Italic, EBGaramond_500Medium } from '@expo-google-fonts/eb-garamond';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname, useSegments } from 'expo-router';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

import { UpdatePrompt } from '@/components/update-prompt';
import { identifyUser, trackScreen, trackWidgetOpen } from '@/lib/analytics';
import { ApiError } from '@/lib/api';
import { AuthProvider, useAuth } from '@/lib/auth';
import { fonts, useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

/** Sends a screen view for each route change, by route pattern only (e.g. "prayer/[id]"), and ties events to the signed-in user id. */
function Analytics({ userId }: { userId: string | null }) {
  const segments = useSegments();
  const pathname = usePathname();
  // The name is the route pattern (prayer/[id]), so no ids reach PostHog. It fires on every change of
  // path, so moving from one prayer or chapter to the next counts as a new screen too.
  const screen = segments.filter((s) => !s.startsWith('(')).join('/') || 'index';
  useEffect(() => {
    trackScreen(screen);
  }, [pathname, screen]);
  useEffect(() => {
    if (userId) identifyUser(userId);
  }, [userId]);
  useEffect(() => {
    void Linking.getInitialURL()
      .then(trackWidgetOpen)
      .catch(() => undefined);
    const sub = Linking.addEventListener('url', (e) => trackWidgetOpen(e.url));
    return () => sub.remove();
  }, []);
  return null;
}

function Navigator() {
  const { ready, user } = useAuth();
  const t = useTheme();
  // Cormorant for titles and Scripture, EB Garamond for reading. If they can't load, carry on with the system font rather than hang on the splash.
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    EBGaramond_400Regular,
    EBGaramond_400Regular_Italic,
    EBGaramond_500Medium,
  });
  const show = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (show) SplashScreen.hideAsync();
  }, [show]);
  if (!show) return null;

  const signedIn = !!user;
  return (
    <>
    <Analytics userId={user?.userId ?? null} />
    <Stack
      screenOptions={{
        headerTintColor: t.text,
        headerStyle: { backgroundColor: t.background },
        headerTitleStyle: { color: t.text, fontFamily: fonts.displaySemi, fontSize: 20 },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: t.background },
      }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !user?.onboarded}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !!user?.onboarded}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="read/[book]/[chapter]" options={{ title: '' }} />
        <Stack.Screen name="read/[book]/index" options={{ title: '' }} />
        <Stack.Screen name="you" options={{ title: '' }} />
        <Stack.Screen name="prayer/[id]" options={{ title: '' }} />
        <Stack.Screen name="prayer/new" options={{ title: 'New prayer', presentation: 'modal' }} />
        <Stack.Screen name="day/[date]" options={{ title: '' }} />
        <Stack.Screen name="saved" options={{ title: 'Saved verses' }} />
        <Stack.Screen name="reminders" options={{ title: 'Daily reminder' }} />
        <Stack.Screen name="about" options={{ title: 'About' }} />
        <Stack.Screen name="edit-profile" options={{ title: 'Your name', presentation: 'modal' }} />
        <Stack.Screen name="wall/new" options={{ title: 'Ask for prayer', presentation: 'modal' }} />
        <Stack.Screen name="wall/report" options={{ title: 'Report', presentation: 'formSheet', sheetAllowedDetents: [0.62, 1], sheetGrabberVisible: true }} />
        <Stack.Screen name="blocked" options={{ title: 'Blocked' }} />
        <Stack.Screen name="share" options={{ title: 'Share', presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
    {/* Over everything, signed in or not, so a version too old to work can't be used past it. */}
    <UpdatePrompt />
    </>
  );
}

/** The navigation theme, set to the app's paper and ink so no white flashes between screens. */
function navTheme(dark: boolean) {
  const base = dark ? DarkTheme : DefaultTheme;
  return dark
    ? { ...base, colors: { ...base.colors, background: '#110F0C', card: '#110F0C', text: '#EFE7D8', border: '#2F2A22', primary: '#A8B78C' } }
    : { ...base, colors: { ...base.colors, background: '#F4EFE5', card: '#F4EFE5', text: '#1A1815', border: '#DCD3C3', primary: '#56653F' } };
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, e) => !(e instanceof ApiError && e.status >= 400 && e.status < 500) && count < 2,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider value={navTheme(scheme === 'dark')}>
          <StatusBar style="auto" />
          <Navigator />
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
