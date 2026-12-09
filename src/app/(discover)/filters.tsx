import { Stack, router } from 'expo-router';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import {
  clearFilters, countActiveFilters, searchablePeople, searchPeople, setDebugError, setFilters, useDiscoverState,
  type FacetKey,
} from '@/data/discover-store';
import { NEEDS, SKILLS } from '@/data/options';
import { useTheme } from '@/hooks/use-theme';

const unique = (xs: string[]) => Array.from(new Set(xs)).sort();

export default function FiltersSheet() {
  const theme = useTheme();
  const { filters, debugError } = useDiscoverState();
  const people = searchablePeople();
  const count = countActiveFilters(filters);
  const total = searchPeople('', filters).length;

  // Options come from people who can actually be found (hidden profiles never leak a city).
  const facets: { key: FacetKey; title: string; options: string[] }[] = [
    { key: 'countries', title: 'Country', options: unique(people.map((p) => p.country)) },
    { key: 'cities', title: 'City', options: unique(people.map((p) => p.city)) },
    { key: 'districts', title: 'Home district', options: unique(people.map((p) => p.district)) },
    { key: 'skills', title: 'Skill', options: SKILLS },
    { key: 'needs', title: 'Looking for', options: NEEDS },
  ];

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: 'Filters',
          headerLargeTitle: false,
          headerTransparent: false,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear all filters" disabled={count === 0} onPress={clearFilters}>
              <ThemedText themeColor={count ? 'accent' : 'textSecondary'}>Clear</ThemedText>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Done" onPress={() => router.back()}>
              <ThemedText type="smallBold" themeColor="accent" style={styles.done}>Done</ThemedText>
            </Pressable>
          ),
        }}
      />
      {facets.map((f) => (
        <FormSection key={f.key} title={f.title} footer={f.key === 'cities' ? 'City level only. Exact locations are never shown.' : undefined}>
          <ChipGroup options={f.options} selected={filters[f.key]} onChange={(next) => setFilters({ ...filters, [f.key]: next })} />
        </FormSection>
      ))}
      <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
        {total} {total === 1 ? 'person matches' : 'people match'}
      </ThemedText>

      {__DEV__ ? (
        <View style={[styles.debug, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="small" style={styles.flex}>Debug: simulate a failed search</ThemedText>
          <Switch accessibilityLabel="Simulate search error" value={debugError} onValueChange={setDebugError} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  done: { fontSize: 17 },
  debug: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.two, padding: Spacing.three,
    borderRadius: Radius.card, borderCurve: 'continuous',
  },
});
