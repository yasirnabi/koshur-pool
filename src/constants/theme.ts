/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    accent: '#0A84FF',
    onAccent: '#ffffff',
    border: 'rgba(0,0,0,0.08)',
    buttonPrimary: '#111113',
    buttonPrimaryText: '#ffffff',
    success: '#248A3D',
    danger: '#D70015',
  },
  dark: {
    text: '#ffffff',
    background: '#0E0E10',
    backgroundElement: '#1B1C1F',
    backgroundSelected: '#2A2B30',
    textSecondary: '#9A9CA4',
    // Soft blue-grey: restrained accent for the dark look.
    accent: '#B4C2DC',
    onAccent: '#0E0E10',
    border: 'rgba(255,255,255,0.09)',
    buttonPrimary: '#ffffff',
    buttonPrimaryText: '#0E0E10',
    success: '#32D74B',
    danger: '#FF453A',
  },
} as const;

/** Onboarding glow palette (always the dark look). `base` matches Colors.dark.background. */
export const Glow = {
  base: '#0E0E10',
  deep: '#1B3FD6',
  blue: '#2F55F0',
  mid: 'rgba(70,100,255,0.75)',
  light: '#E4E9FF',
  lightFade: 'rgba(150,170,255,0.55)',
  accent: '#4D78FF',
  /** Light edge of the highlighted Home tile. */
  edge: 'rgba(228,233,255,0.85)',
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
    /** Brand wordmark. Swap for 'GT Canon' via expo-font once the font files arrive (use with fontStyle italic). */
    wordmark: 'ui-serif',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
    wordmark: 'serif',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
    wordmark: 'var(--font-serif)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { card: 28, pill: 999 } as const;

/** Soft 1px edge plus faint shadow shared by cards. */
export const CardEdge = {
  borderWidth: 1,
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
