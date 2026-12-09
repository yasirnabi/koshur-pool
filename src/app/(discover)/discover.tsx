import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { SearchBarCommands } from 'react-native-screens';

import { CityMap } from '@/components/city-map';
import { FilterChip } from '@/components/filter-chip';
import { PersonCard } from '@/components/person-card';
import { PersonSkeletonList } from '@/components/person-skeleton';
import { SkillTabs } from '@/components/skill-tabs';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { GlowRoot } from '@/components/glow-root';
import { Spacing } from '@/constants/theme';
import {
  clearFilters, countActiveFilters, getDiscoverState, removeFilter, searchablePeople, searchPeople, setFilters,
  useDiscoverState, type FacetKey,
} from '@/data/discover-store';
import { useUnreadCount } from '@/data/notifications-store';
import { SKILLS } from '@/data/options';
import { useProfileView } from '@/data/profile-view';

type Mode = 'list' | 'map';
type Outcome = { key: string; ok: boolean };

const FACET_ORDER: FacetKey[] = ['countries', 'cities', 'districts', 'skills', 'needs'];
const LOAD_MS = 600;

export default function DiscoverScreen() {
  const router = useRouter();
  const unread = useUnreadCount();
  const { filters } = useDiscoverState();
  const { profile } = useProfileView();
  const searchRef = useRef<SearchBarCommands>(null);
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('list');
  const [retry, setRetry] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  // Mock backend: every query/filter change "loads" briefly. The debug switch in the filter
  // sheet makes the next load fail so the error state can be tested.
  const key = JSON.stringify([query.trim(), filters, retry]);
  useEffect(() => {
    const t = setTimeout(() => setOutcome({ key, ok: !getDiscoverState().debugError }), LOAD_MS);
    return () => clearTimeout(t);
  }, [key]);
  const loading = outcome?.key !== key;
  const failed = !loading && !outcome.ok;

  const results = searchPeople(query, filters);
  const mapPeople = searchPeople(query, filters, 'cities');
  const activeCount = countActiveFilters(filters);

  const resetAll = () => {
    clearFilters();
    searchRef.current?.clearText();
    setQuery('');
  };

  // The skill tab row mirrors filters.skills: exactly one skill = that tab, none = All, several = no tab.
  // Tabs come from people who can be found, so a tab never leads to an empty list on its own.
  const activeSkill = filters.skills.length === 1 ? filters.skills[0] : null;
  const found = new Set(searchablePeople().flatMap((p) => p.skills));
  const tabSkills = [...new Set([...profile.skills, ...SKILLS])].filter((s) => found.has(s) || s === activeSkill);

  // A single active skill is shown by its tab, so it gets no removable chip.
  const chips = FACET_ORDER.flatMap((k) => filters[k].map((v) => ({ k, v })))
    .filter(({ k }) => !(k === 'skills' && activeSkill));
  const countText = `${results.length} ${results.length === 1 ? 'person' : 'people'}`;

  const header = (
    <View style={styles.header}>
      <Host matchContents={{ vertical: true }} style={styles.picker}>
        <Picker selection={mode} onSelectionChange={(m: Mode) => setMode(m)} modifiers={[pickerStyle('segmented')]}>
          <Text modifiers={[tag('list')]}>List</Text>
          <Text modifiers={[tag('map')]}>Map</Text>
        </Picker>
      </Host>
      <SkillTabs
        skills={tabSkills}
        selected={activeSkill}
        allSelected={filters.skills.length === 0}
        onSelect={(s) => setFilters({ ...filters, skills: s ? [s] : [] })}
      />
      {chips.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {chips.map(({ k, v }) => (
            <FilterChip key={`${k}:${v}`} label={v} onRemove={() => removeFilter(k, v)} />
          ))}
        </ScrollView>
      ) : null}
      {!loading && !failed ? (
        <ThemedText type="small" themeColor="textSecondary" accessibilityLiveRegion="polite">
          {countText}
          {mode === 'map' ? ' · city level only' : ''}
        </ThemedText>
      ) : null}
    </View>
  );

  let body: React.ReactNode;
  if (loading) {
    body = <PersonSkeletonList />;
  } else if (failed) {
    body = (
      <StateView
        icon="exclamationmark.triangle"
        title="Couldn't load people"
        body="Check your connection and try again."
        action={{ label: 'Retry', onPress: () => setRetry((r) => r + 1) }}
      />
    );
  } else if (results.length === 0) {
    body = (
      <StateView
        icon="person.crop.circle.badge.questionmark"
        title="No Kashmiris found"
        body="Try a different spelling, a nearby city, or fewer filters."
        action={activeCount || query.trim() ? { label: 'Clear filters', onPress: resetAll } : undefined}>
        <View style={styles.suggestions}>
          {['Riyadh', 'Dubai', 'Toronto'].map((c) => (
            <Pressable
              key={c}
              accessibilityRole="button"
              accessibilityLabel={`Show people in ${c}`}
              onPress={() => { searchRef.current?.clearText(); setQuery(''); setFilters({ ...filters, cities: [c] }); }}>
              <ThemedText type="smallBold" themeColor="accent">Try {c}</ThemedText>
            </Pressable>
          ))}
        </View>
      </StateView>
    );
  } else if (mode === 'map') {
    body = (
      <CityMap
        people={mapPeople}
        selectedCities={filters.cities}
        onSelectCity={(city) => {
          setFilters({ ...filters, cities: [city] });
          setMode('list');
        }}
      />
    );
  } else {
    body = null;
  }

  const showList = !loading && !failed && mode === 'list' && results.length > 0;

  return (
    <GlowRoot>
      <Stack.Screen
        options={{
          title: 'Discover',
          headerSearchBarOptions: {
            ref: searchRef,
            placeholder: 'Name, place, skill or need',
            autoCapitalize: 'none',
            onChangeText: (e) => setQuery(e.nativeEvent.text),
            onCancelButtonPress: () => setQuery(''),
          },
        }}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="bell"
          accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/discover-notifications' as never)}>
          {unread > 0 ? <Stack.Toolbar.Badge>{String(unread)}</Stack.Toolbar.Badge> : null}
        </Stack.Toolbar.Button>
        <Stack.Toolbar.Button
          icon={activeCount ? 'line.3.horizontal.decrease.circle.fill' : 'line.3.horizontal.decrease.circle'}
          accessibilityLabel={activeCount ? `Filters, ${activeCount} active` : 'Filters'}
          onPress={() => router.push('/filters')}
        />
      </Stack.Toolbar>
      <FlatList
        style={styles.transparent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}
        data={showList ? results : []}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={header}
        ListFooterComponent={<>{body}</>}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <PersonCard
            person={item}
            onPress={() => router.push({ pathname: '/person/[id]', params: { id: item.id } })}
          />
        )}
      />
    </GlowRoot>
  );
}

const styles = StyleSheet.create({
  transparent: { backgroundColor: 'transparent' },
  list: { padding: Spacing.three, paddingBottom: 120 },
  header: { gap: Spacing.two, paddingBottom: Spacing.three },
  picker: { width: '100%' },
  chips: { gap: Spacing.two },
  sep: { height: 12 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.three },
});
