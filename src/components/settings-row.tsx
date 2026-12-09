import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  icon: SFSymbol;
  title: string;
  /** Secondary text, e.g. "Coming soon". */
  detail?: string;
  onPress?: () => void;
  destructive?: boolean;
};

// Rounded card row. Rows without onPress read as disabled "coming soon" items.
export function SettingsRow({ icon, title, detail, onPress, destructive }: Props) {
  const theme = useTheme();
  const color = destructive ? theme.danger : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
      <SymbolView name={icon} size={22} tintColor={destructive ? color : theme.accent} />
      <View style={styles.text}>
        <ThemedText type="smallBold" style={[styles.title, { color }]}>{title}</ThemedText>
      </View>
      {detail ? <ThemedText type="small" themeColor="textSecondary">{detail}</ThemedText> : null}
      {onPress && !destructive ? <SymbolView name="chevron.forward" size={14} tintColor={theme.textSecondary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, minHeight: 56,
    ...CardEdge,
    ...CardEdge, borderRadius: Radius.card, borderCurve: 'continuous',
  },
  text: { flex: 1 },
  title: { fontSize: 17, lineHeight: 22 },
});
