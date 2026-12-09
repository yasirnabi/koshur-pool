import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { Chip } from './chip';

type Props = {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  /** Single select replaces the value; multi select toggles. */
  multiple?: boolean;
};

export function ChipGroup({ options, selected, onChange, multiple = true }: Props) {
  const toggle = (o: string) => {
    if (!multiple) return onChange(selected.includes(o) ? [] : [o]);
    onChange(selected.includes(o) ? selected.filter((s) => s !== o) : [...selected, o]);
  };
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Chip
          key={o}
          label={o}
          selected={selected.includes(o)}
          onPress={() => toggle(o)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
});
