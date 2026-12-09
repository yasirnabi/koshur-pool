import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  skills: string[];
  /** Selected skill, or null for All. Null with a multi-skill filter means no tab is highlighted. */
  selected: string | null;
  allSelected: boolean;
  onSelect: (skill: string | null) => void;
};

const ALL = 'All';

// Single-select skill pills (scrolls horizontally, RTL-safe). Pills grow with Dynamic Type.
export function SkillTabs({ skills, selected, allSelected, onSelect }: Props) {
  const theme = useTheme();
  const scrollRef = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const offsets = useRef(new Map<string, number>());

  // Bring the selected tab into view when it changes (e.g. picked in the filter sheet).
  useEffect(() => {
    if (!selected) return;
    const x = offsets.current.get(selected);
    if (x !== undefined) scrollRef.current?.scrollTo({ x: Math.max(0, x - Spacing.five), animated: true });
  }, [selected]);

  const tab = (label: string, on: boolean, value: string | null) => (
    <Pressable
      key={label}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={`${label}, filter by skill`}
      onPress={() => onSelect(value)}
      onLayout={(e) => offsets.current.set(label, e.nativeEvent.layout.x)}
      style={[
        styles.tab,
        { backgroundColor: on ? theme.buttonPrimary : theme.backgroundElement, borderColor: on ? theme.buttonPrimary : theme.border },
      ]}>
      <ThemedText type="smallBold" style={{ color: on ? theme.buttonPrimaryText : theme.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );

  return (
    <ScrollView
      ref={(r) => {
        scrollRef.current = r;
      }}
      horizontal
      accessibilityRole="tablist"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {tab(ALL, allSelected, null)}
      {skills.map((s) => tab(s, s === selected, s))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.two },
  tab: {
    paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderRadius: Radius.pill, borderCurve: 'continuous',
  },
});
