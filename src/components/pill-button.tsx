import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  label: string;
  icon?: SFSymbol;
  /** 'primary' is a solid white pill; 'secondary' is a dark pill with a soft border. */
  variant?: 'primary' | 'secondary';
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function PillButton({ label, icon, variant = 'secondary', onPress, disabled, accessibilityLabel, accessibilityHint }: Props) {
  const theme = useTheme();
  const primary = variant === 'primary';
  const color = primary ? theme.buttonPrimaryText : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        primary
          ? { backgroundColor: theme.buttonPrimary }
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 },
        { opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon ? <SymbolView name={icon} size={18} tintColor={color} /> : null}
      <ThemedText type="smallBold" style={[styles.label, { color }]}>{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexGrow: 1, flexBasis: 140, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: 12,
    borderRadius: Radius.pill, borderCurve: 'continuous',
  },
  label: { fontSize: 16 },
});
