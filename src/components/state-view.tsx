import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  icon: SFSymbol;
  title: string;
  body: string;
  /** Primary pill button. */
  action?: { label: string; onPress: () => void };
  children?: React.ReactNode;
};

// Shared empty / error block: icon, title, explanation, optional action.
export function StateView({ icon, title, body, action, children }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <SymbolView name={icon} size={44} tintColor={theme.textSecondary} />
      <ThemedText type="smallBold" style={styles.title} accessibilityRole="header">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.center}>{body}</ThemedText>
      {children}
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          style={({ pressed }) => [styles.button, { backgroundColor: theme.buttonPrimary, opacity: pressed ? 0.7 : 1 }]}>
          <ThemedText type="smallBold" style={[styles.buttonText, { color: theme.buttonPrimaryText }]}>{action.label}</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.five, paddingHorizontal: Spacing.three },
  title: { fontSize: 20, lineHeight: 26, textAlign: 'center' },
  center: { textAlign: 'center' },
  button: {
    marginTop: Spacing.two, paddingHorizontal: Spacing.four, paddingVertical: 12,
    borderRadius: Radius.pill, borderCurve: 'continuous',
  },
  buttonText: { fontSize: 16 },
});
