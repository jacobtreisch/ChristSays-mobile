import { Platform, useColorScheme, type ViewStyle } from 'react-native';

/**
 * Christ Says is set like a well-made Bible: ink on warm paper, olive for the few things you tap, a little gold for
 * ornaments, and red kept for one thing only, the words of Jesus. Dark mode is the same book read by candlelight.
 */
const light = {
  dark: false,
  /** The page. */
  background: '#F4EFE5',
  /** A slightly lighter leaf, for panels set on the page. */
  surface: '#FAF7F0',
  surfaceAlt: '#EAE3D5',
  elevated: '#FFFDF8',
  text: '#1A1815',
  textMuted: '#6A6257',
  textFaint: '#A0978A',
  /** Hairline rules between things. */
  border: '#DCD3C3',
  /** Ink: solid buttons are ink on paper, never a colour. */
  primary: '#1A1815',
  primaryText: '#FAF7F0',
  /** The words of Jesus, and nothing else. */
  red: '#AE1F2C',
  /** Olive, for links, small labels and things that are on. */
  accent: '#56653F',
  accentSoft: '#E4E7D7',
  /** Gold leaf, for ornaments and verse numbers. */
  gold: '#A4834B',
  chip: '#ECE5D7',
  chipText: '#3B372F',
  danger: '#A33A22',
  success: '#56653F',
  overlay: 'rgba(244,239,229,0.82)',
  shadow: '#2B2216',
};

const dark: typeof light = {
  dark: true,
  background: '#110F0C',
  surface: '#1A1713',
  surfaceAlt: '#25211B',
  elevated: '#1F1B16',
  text: '#EFE7D8',
  textMuted: '#A99F8D',
  textFaint: '#6F675B',
  border: '#2F2A22',
  primary: '#EFE7D8',
  primaryText: '#110F0C',
  red: '#E5726B',
  accent: '#A8B78C',
  accentSoft: '#262B1F',
  gold: '#C9A86B',
  chip: '#221E18',
  chipText: '#E2D9C8',
  danger: '#E79A84',
  success: '#A8B78C',
  overlay: 'rgba(17,15,12,0.82)',
  shadow: '#000000',
};

export type Theme = typeof light;

/** Both palettes, for things drawn the same whatever the phone's mode (the share card). */
export const palettes = { light, dark };

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export type SkyName = 'dawn' | 'day' | 'dusk' | 'night';

/** Which light it is outside: the top of Today takes on the colour of the hour. */
export function skyFor(hour: number): SkyName {
  if (hour >= 5 && hour < 10) return 'dawn';
  if (hour >= 10 && hour < 16) return 'day';
  if (hour >= 16 && hour < 20) return 'dusk';
  return 'night';
}

const skies: Record<SkyName, { light: [string, string]; dark: [string, string] }> = {
  dawn: { light: ['#EED3C4', '#F3E3D6'], dark: ['#2B1F1D', '#1D1714'] },
  day: { light: ['#ECDDB6', '#F2E8D2'], dark: ['#29231A', '#1C1813'] },
  dusk: { light: ['#DCCAD3', '#EBDFDA'], dark: ['#241E2A', '#191519'] },
  night: { light: ['#E3D6BD', '#EEE5D3'], dark: ['#171B27', '#131417'] },
};

/** A gradient from the hour's sky down into the page, so the top of the screen melts into the paper. */
export function skyColors(t: Theme, name: SkyName): readonly [string, string, string] {
  const [a, b] = t.dark ? skies[name].dark : skies[name].light;
  return [a, b, t.background];
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, page: 22 };
/** Squarer than most apps: pages and plates, not bubbles. Buttons stay round. */
export const radius = { sm: 4, md: 8, lg: 12, xl: 18, pill: 999 };

/**
 * Cormorant Garamond for titles and the large words of Jesus; EB Garamond, a book face, for reading;
 * the system font only for small labels and controls. All loaded in the root layout.
 */
export const fonts = {
  display: 'CormorantGaramond_700Bold',
  displaySemi: 'CormorantGaramond_600SemiBold',
  scripture: 'CormorantGaramond_500Medium',
  scriptureItalic: 'CormorantGaramond_500Medium_Italic',
  italic: 'CormorantGaramond_400Regular_Italic',
  body: 'EBGaramond_400Regular',
  bodyItalic: 'EBGaramond_400Regular_Italic',
  bodyMedium: 'EBGaramond_500Medium',
};

/** A very soft lift, only for things that float over the page (the glass bar, a raised button). */
export function shadow(t: Theme, level: 1 | 2 | 3 = 1): ViewStyle {
  const s = { 1: [1, 4, 0.05], 2: [4, 14, 0.08], 3: [10, 28, 0.12] }[level];
  return Platform.select<ViewStyle>({
    ios: { shadowColor: t.shadow, shadowOffset: { width: 0, height: s[0] }, shadowRadius: s[1], shadowOpacity: t.dark ? s[2] * 2.5 : s[2] },
    default: { elevation: level * 2, shadowColor: t.shadow },
  })!;
}

/** Earthy colours for prayer categories, shown as a small dot beside the label. */
export const categoryStyle: Record<string, { label: string; icon: string; color: string }> = {
  family: { label: 'Family', icon: 'home-outline', color: '#9A5B4B' },
  friends: { label: 'Friends', icon: 'people-outline', color: '#4F6F7A' },
  health: { label: 'Health', icon: 'medkit-outline', color: '#5D7A55' },
  work: { label: 'Work', icon: 'briefcase-outline', color: '#8A6E45' },
  guidance: { label: 'Guidance', icon: 'compass-outline', color: '#6A5C84' },
  gratitude: { label: 'Gratitude', icon: 'sunny-outline', color: '#B08A3E' },
  faith: { label: 'Faith', icon: 'flame-outline', color: '#7A4E3A' },
  world: { label: 'The world', icon: 'earth-outline', color: '#3F7270' },
  other: { label: 'Other', icon: 'ellipse-outline', color: '#857C6E' },
};
