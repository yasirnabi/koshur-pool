import { StyleSheet, View } from 'react-native';

import { GlowBackground } from '@/components/glow-background';
import { Glow } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Home-style backdrop for tab roots: dark base with the 20% onboarding glow in dark mode,
 * plain theme background in light mode so themed text stays legible.
 */
export function GlowRoot({ children }: { children: React.ReactNode }) {
  const dark = useColorScheme() !== 'light';
  const theme = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: dark ? Glow.base : theme.background }]}>
      {dark ? <GlowBackground opacity={0.2} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
