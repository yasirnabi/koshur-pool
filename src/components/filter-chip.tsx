import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

// Active filter shown as a removable pill.
export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Remove filter ${label}`}
      onPress={onRemove}
      style={[styles.chip, { backgroundColor: theme.buttonPrimary }]}>
      <ThemedText type="smallBold" style={{ color: theme.buttonPrimaryText }}>{label}</ThemedText>
      <SymbolView name="xmark" size={11} tintColor={theme.buttonPrimaryText} weight="bold" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: Radius.pill, borderCurve: 'continuous',
  },
});
