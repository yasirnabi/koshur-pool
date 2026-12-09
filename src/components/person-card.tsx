import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import type { Person } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

import { Avatar } from './avatar';
import { ThemedText } from './themed-text';

export function PersonCard({ person, onPress, trailing }: { person: Person; onPress?: () => void; trailing?: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${person.name}, ${person.headline}, ${person.city}, ${person.country}`}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
      <Avatar name={person.name} />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <ThemedText type="smallBold" style={styles.name}>{person.name}</ThemedText>
          {person.verified && <SymbolView name="checkmark.seal.fill" size={16} tintColor={theme.success} />}
        </View>
        <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>{person.headline}</ThemedText>
        <View style={styles.nameRow}>
          <SymbolView name="mappin.circle.fill" size={14} tintColor={theme.textSecondary} />
          <ThemedText type="small" themeColor="textSecondary">{person.city}, {person.country}</ThemedText>
        </View>
      </View>
      {trailing ?? <SymbolView name="chevron.forward" size={14} tintColor={theme.textSecondary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    ...CardEdge,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
  },
  body: { flex: 1, gap: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 17, lineHeight: 22 },
});
