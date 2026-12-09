import { Host, TextField, useNativeState } from '@expo/ui/swift-ui';
import { StyleSheet, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { value: string; onChange: (v: string) => void; placeholder: string; label: string };

// Native SwiftUI text field inside a rounded card. `value` only seeds the field.
export function TextFieldCard({ value, onChange, placeholder, label }: Props) {
  const theme = useTheme();
  const text = useNativeState(value);
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Host matchContents={{ vertical: true }} style={styles.host}>
        <TextField text={text} placeholder={placeholder} onTextChange={onChange} />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...CardEdge,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
  },
  host: { width: '100%' },
});
