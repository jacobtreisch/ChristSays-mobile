import { Platform, useColorScheme, type ViewStyle } from 'react-native';

// Parchment, ink, red letters and gold leaf. The hero gradient runs from night to the colour of a candlelit wine.
const light = {
  dark: false,
  background: '#F7F2E9',
  surface: '#FFFCF6',
  surfaceAlt: '#EFE6D6',
  elevated: '#FFFFFF',
  text: '#1B1712',
  textMuted: '#6E6253',
  textFaint: '#A39684',
  border: '#E6DBC8',
  primary: '#8C1C2B',
  primaryText: '#FFFFFF',
  /** The words of Jesus. */
  red: '#A3192B',
  accent: '#A8812F',
  accentSoft: '#F3E8CF',
  chip: '#F0E5D3',
  chipText: '#5E2A22',
  danger: '#B3261E',
  success: '#2F6B45',
  overlay: 'rgba(247,242,233,0.74)',
  hero: ['#0E0A0C', '#2B1419', '#6E1F2A'] as readonly [string, string, string],
  heroText: '#FBF4E6',
  heroMuted: 'rgba(251,244,230,0.68)',
  heroRed: '#F0A39A',
  gold: '#E2C27A',
  shadow: '#3D2414',
};

const dark: typeof light = {
  dark: true,
  background: '#0D0A09',
  surface: '#171310',
  surfaceAlt: '#221C17',
  elevated: '#1D1814',
  text: '#F4EDE1',
  textMuted: '#B6A894',
  textFaint: '#7D7162',
  border: '#2E2620',
  primary: '#E07A7F',
  primaryText: '#1A0D0E',
  red: '#EE8A88',
  accent: '#DDB866',
  accentSoft: '#2E2516',
  chip: '#261F19',
  chipText: '#F1D9C9',
  danger: '#F2B8B5',
  success: '#86C99C',
  overlay: 'rgba(13,10,9,0.74)',
  hero: ['#070506', '#1E0E12', '#4E1620'],
  heroText: '#FBF4E6',
  heroMuted: 'rgba(251,244,230,0.66)',
  heroRed: '#F2A7A0',
  gold: '#E2C27A',
  shadow: '#000000',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };

/** Cormorant Garamond, loaded in the root layout, for titles and Scripture. Body text stays in the system font. */
export const fonts = {
  display: 'CormorantGaramond_700Bold',
  displaySemi: 'CormorantGaramond_600SemiBold',
  scripture: 'CormorantGaramond_500Medium',
  scriptureItalic: 'CormorantGaramond_500Medium_Italic',
  italic: 'CormorantGaramond_400Regular_Italic',
};

/** A soft lift for cards. */
export function shadow(t: Theme, level: 1 | 2 | 3 = 1): ViewStyle {
  const s = { 1: [2, 8, 0.07], 2: [6, 18, 0.11], 3: [14, 32, 0.18] }[level];
  return Platform.select<ViewStyle>({
    ios: { shadowColor: t.shadow, shadowOffset: { width: 0, height: s[0] }, shadowRadius: s[1], shadowOpacity: t.dark ? s[2] * 2.2 : s[2] },
    default: { elevation: level * 3, shadowColor: t.shadow },
  })!;
}

/** A colour for each prayer category, used for the small dot and icon on a prayer. */
export const categoryStyle: Record<string, { label: string; icon: string; color: string }> = {
  family: { label: 'Family', icon: 'home-outline', color: '#B0485B' },
  friends: { label: 'Friends', icon: 'people-outline', color: '#3E6F8A' },
  health: { label: 'Health', icon: 'medkit-outline', color: '#4F8A5F' },
  work: { label: 'Work', icon: 'briefcase-outline', color: '#8C6A33' },
  guidance: { label: 'Guidance', icon: 'compass-outline', color: '#6B4C9A' },
  gratitude: { label: 'Gratitude', icon: 'sunny-outline', color: '#C08A1E' },
  faith: { label: 'Faith', icon: 'flame-outline', color: '#A3192B' },
  world: { label: 'The world', icon: 'earth-outline', color: '#2F7A80' },
  other: { label: 'Other', icon: 'ellipse-outline', color: '#7D7162' },
};
