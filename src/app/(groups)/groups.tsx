import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { GroupCard } from '@/components/group-card';
import { GlowRoot } from '@/components/glow-root';
import { PersonSkeletonList } from '@/components/person-skeleton';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  getGroupsState, isIn, KIND_LABEL, memberCount, setGroupsDebugError, useGroupsState,
  type GroupItem, type GroupKind,
} from '@/data/groups-store';
import { useUnreadCount } from '@/data/notifications-store';

type Kind = 'all' | GroupKind;
type Outcome = { key: string; ok: boolean };

const LOAD_MS = 500;
const KINDS: GroupKind[] = ['city', 'profession', 'interest'];

const matches = (g: GroupItem, q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [g.name, g.description, g.city ?? '', KIND_LABEL[g.kind]].some((f) => f.toLowerCase().includes(s));
};

export default function GroupsScreen() {
  const router = useRouter();
  const unread = useUnreadCount();
  const state = useGroupsState();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Kind>('all');
  const [retry, setRetry] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  // Mock backend: load briefly; the debug switch makes the next load fail.
  const key = `${retry}`;
  useEffect(() => {
    const t = setTimeout(() => setOutcome({ key, ok: !getGroupsState().debugError }), LOAD_MS);
    return () => clearTimeout(t);
  }, [key]);
  const loading = outcome?.key !== key;
  const failed = !loading && !outcome.ok;

  const filtered = state.groups.filter((g) => (kind === 'all' || g.kind === kind) && matches(g, query));
  const mine = filtered.filter((g) => isIn(state, g.id) || state.membership[g.id] === 'requested');
  const discover = filtered.filter((g) => !mine.includes(g));
  const open = (g: GroupItem) => router.push({ pathname: '/group/[id]', params: { id: g.id } } as never);
  const reset = () => { setQuery(''); setKind('all'); };

  const renderGroups = (list: GroupItem[]) => (
    <View style={styles.group}>
      {list.map((g) => (
        <GroupCard key={g.id} group={g} members={memberCount(state, g)} joined={isIn(state, g.id)} onPress={() => open(g)} />
      ))}
    </View>
  );

  const section = (title: string, list: GroupItem[]) =>
    list.length ? (
      <View style={styles.section}>
        <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">{title.toUpperCase()}</ThemedText>
        {renderGroups(list)}
      </View>
    ) : null;

  let body: React.ReactNode;
  if (loading) {
    body = <PersonSkeletonList rows={4} />;
  } else if (failed) {
    body = (
      <StateView
        icon="exclamationmark.triangle"
        title="Couldn't load groups"
        body="Check your connection and try again."
        action={{ label: 'Retry', onPress: () => setRetry((r) => r + 1) }}
      />
    );
  } else if (filtered.length === 0) {
    body = (
      <StateView
        icon="person.2.slash"
        title="No groups found"
        body="Try a different search, or start the group yourself."
        action={{ label: 'Create a group', onPress: () => router.push('/create-group' as never) }}>
        {query.trim() || kind !== 'all' ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search and filter" onPress={reset}>
            <ThemedText type="smallBold" themeColor="accent">Clear search and filter</ThemedText>
          </Pressable>
        ) : null}
      </StateView>
    );
  } else {
    body = (
      <>
        {section('My groups', mine)}
        {section('Discover', discover)}
      </>
    );
  }

  return (
    <GlowRoot>
      <Stack.Screen
        options={{
          title: 'Groups',
          headerSearchBarOptions: {
            placeholder: 'Group, city or topic',
            autoCapitalize: 'none',
            onChangeText: (e) => setQuery(e.nativeEvent.text),
            onCancelButtonPress: () => setQuery(''),
          },
        }}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="magnifyingglass" accessibilityLabel="Search" onPress={() => router.navigate('/discover')} />
        <Stack.Toolbar.Button
          icon="bell"
          accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/groups-notifications' as never)}>
          {unread > 0 ? <Stack.Toolbar.Badge>{String(unread)}</Stack.Toolbar.Badge> : null}
        </Stack.Toolbar.Button>
        <Stack.Toolbar.Button icon="plus.circle" accessibilityLabel="Create group" onPress={() => router.push('/create-group' as never)} />
      </Stack.Toolbar>
      <ScrollView
        style={styles.transparent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}>
        <Host matchContents={{ vertical: true }} style={styles.picker}>
          <Picker selection={kind} onSelectionChange={(k: Kind) => setKind(k)} modifiers={[pickerStyle('segmented')]}>
            <Text modifiers={[tag('all')]}>All</Text>
            {KINDS.map((k) => (
              <Text key={k} modifiers={[tag(k)]}>{KIND_LABEL[k]}</Text>
            ))}
          </Picker>
        </Host>
        {body}
        {__DEV__ ? (
          <View style={styles.debug}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.debugText}>Simulate load error (debug)</ThemedText>
            <Switch
              value={state.debugError}
              onValueChange={(v) => { setGroupsDebugError(v); setRetry((r) => r + 1); }}
              accessibilityLabel="Simulate load error"
            />
          </View>
        ) : null}
      </ScrollView>
    </GlowRoot>
  );
}

const styles = StyleSheet.create({
  transparent: { backgroundColor: 'transparent' },
  list: { padding: Spacing.three, paddingBottom: 120, gap: Spacing.three },
  picker: { width: '100%' },
  section: { gap: Spacing.two },
  group: { gap: 12 },
  debug: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.four, gap: Spacing.three },
  debugText: { flex: 1 },
});
