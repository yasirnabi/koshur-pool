import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import { usePendingCount } from '@/data/connections-store';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// Entry card for the Connections screen, with a badge of pending incoming requests.
export function ConnectionsCard({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const count = usePendingCount();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count ? `Connections, ${count} pending ${count === 1 ? 'request' : 'requests'}` : 'Connections'}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
      <SymbolView name="person.2.fill" size={22} tintColor={theme.accent} />
      <ThemedText type="smallBold" style={styles.title}>Connections</ThemedText>
      {count > 0 ? (
        <View style={[styles.badge, { backgroundColor: theme.accent }]}>
          <ThemedText type="smallBold" style={[styles.badgeText, { color: theme.onAccent }]}>{count}</ThemedText>
        </View>
      ) : null}
      <SymbolView name="chevron.forward" size={14} tintColor={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, minHeight: 56,
    ...CardEdge,
    ...CardEdge, borderRadius: Radius.card, borderCurve: 'continuous',
  },
  title: { flex: 1, fontSize: 17, lineHeight: 22 },
  badge: { minWidth: 26, height: 26, paddingHorizontal: 8, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 14, lineHeight: 18 },
});
