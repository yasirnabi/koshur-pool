import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { Stack, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, FlatList, Pressable, StyleSheet, Switch, View } from 'react-native';

import { PersonCard } from '@/components/person-card';
import { PersonSkeletonList } from '@/components/person-skeleton';
import { PillButton } from '@/components/pill-button';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import {
  acceptRequest, declineRequest, getConnectionsDebugError, removeConnection, setConnectionsDebugError,
  useConnectionLists, useConnectionsDebugError, withdrawRequest,
} from '@/data/connections-store';
import type { Person } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

type Segment = 'requests' | 'sent' | 'connections';
type Outcome = { key: string; ok: boolean };

const LOAD_MS = 500;

export default function ConnectionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { incoming, outgoing, connected } = useConnectionLists();
  const debugError = useConnectionsDebugError();
  const [segment, setSegment] = useState<Segment>('requests');
  const [retry, setRetry] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mock backend: load briefly; the debug switch makes the next load fail.
  const key = `${retry}`;
  useEffect(() => {
    const t = setTimeout(() => setOutcome({ key, ok: !getConnectionsDebugError() }), LOAD_MS);
    return () => clearTimeout(t);
  }, [key]);
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);
  const loading = outcome?.key !== key;
  const failed = !loading && !outcome.ok;

  const notify = (msg: string) => {
    setToast(msg);
    AccessibilityInfo.announceForAccessibility(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const open = (p: Person) => router.push({ pathname: '/member/[id]', params: { id: p.id } } as never);
  const findPeople = () => router.push('/discover' as never);

  const confirmWithdraw = (p: Person) =>
    Alert.alert(`Withdraw request to ${p.name}?`, undefined, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Withdraw', style: 'destructive', onPress: () => { withdrawRequest(p.id); notify('Request withdrawn'); } },
    ]);

  const confirmRemove = (p: Person) =>
    Alert.alert('Remove connection?', `You will no longer be connected with ${p.name}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => { removeConnection(p.id); notify('Connection removed'); } },
    ]);

  const data = segment === 'requests' ? incoming : segment === 'sent' ? outgoing : connected;

  const renderItem = ({ item: p }: { item: Person }) => {
    if (segment === 'requests') {
      return (
        <View style={styles.item}>
          <PersonCard person={p} onPress={() => open(p)} />
          <View style={styles.actions}>
            <PillButton
              variant="primary"
              label="Accept"
              icon="checkmark"
              accessibilityLabel={`Accept connection request from ${p.name}`}
              onPress={() => { acceptRequest(p.id); notify(`You and ${p.name} are now connected`); }}
            />
            <PillButton
              label="Decline"
              icon="xmark"
              accessibilityLabel={`Decline connection request from ${p.name}`}
              onPress={() => { declineRequest(p.id); notify('Request declined'); }}
            />
          </View>
        </View>
      );
    }
    if (segment === 'sent') {
      return (
        <View style={styles.item}>
          <PersonCard person={p} onPress={() => open(p)} />
          <View style={styles.actions}>
            <PillButton label="Requested" icon="clock" disabled accessibilityLabel={`Connection requested with ${p.name}`} />
            <PillButton
              label="Withdraw"
              icon="arrow.uturn.backward"
              accessibilityLabel={`Withdraw connection request to ${p.name}`}
              onPress={() => confirmWithdraw(p)}
            />
          </View>
        </View>
      );
    }
    return (
      <PersonCard
        person={p}
        onPress={() => open(p)}
        trailing={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove connection with ${p.name}`}
            hitSlop={12}
            onPress={() => confirmRemove(p)}
            style={styles.more}>
            <SymbolView name="person.fill.xmark" size={20} tintColor={theme.textSecondary} />
          </Pressable>
        }
      />
    );
  };

  let empty: React.ReactNode = null;
  if (loading) {
    empty = <PersonSkeletonList rows={4} />;
  } else if (failed) {
    empty = (
      <StateView
        icon="exclamationmark.triangle"
        title="Couldn't load connections"
        body="Check your connection and try again."
        action={{ label: 'Retry', onPress: () => setRetry((r) => r + 1) }}
      />
    );
  } else if (data.length === 0) {
    empty =
      segment === 'requests' ? (
        <StateView
          icon="tray"
          title="No pending requests"
          body="When someone asks to connect, you'll see them here."
          action={{ label: 'Find people', onPress: findPeople }}
        />
      ) : segment === 'sent' ? (
        <StateView
          icon="paperplane"
          title="No sent requests"
          body="Requests you send stay here until they respond."
          action={{ label: 'Find people', onPress: findPeople }}
        />
      ) : (
        <StateView
          icon="person.2"
          title="No connections yet"
          body="Connect with Kashmiris by city, skill or need."
          action={{ label: 'Find people', onPress: findPeople }}
        />
      );
  }

  const header = (
    <View style={styles.header}>
      <Host matchContents={{ vertical: true }} style={styles.picker}>
        <Picker selection={segment} onSelectionChange={(s: Segment) => setSegment(s)} modifiers={[pickerStyle('segmented')]}>
          <Text modifiers={[tag('requests')]}>{incoming.length ? `Requests ${incoming.length}` : 'Requests'}</Text>
          <Text modifiers={[tag('sent')]}>Sent</Text>
          <Text modifiers={[tag('connections')]}>Connections</Text>
        </Picker>
      </Host>
      {toast ? (
        <View style={[styles.toast, { backgroundColor: theme.backgroundSelected }]} accessibilityLiveRegion="polite">
          <SymbolView name="checkmark.circle.fill" size={16} tintColor={theme.accent} />
          <ThemedText type="small" style={styles.toastText}>{toast}</ThemedText>
        </View>
      ) : null}
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Connections' }} />
      <FlatList
        style={{ backgroundColor: theme.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.list}
        data={loading || failed ? [] : data}
        keyExtractor={(p) => p.id}
        ListHeaderComponent={header}
        ListFooterComponent={
          <>
            {empty}
            {__DEV__ ? (
              <View style={styles.debug}>
                <ThemedText type="small" themeColor="textSecondary" style={styles.debugText}>Simulate load error (debug)</ThemedText>
                <Switch
                  value={debugError}
                  onValueChange={(v) => { setConnectionsDebugError(v); setRetry((r) => r + 1); }}
                  accessibilityLabel="Simulate load error"
                />
              </View>
            ) : null}
          </>
        }
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={renderItem}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: Spacing.three, paddingBottom: 120 },
  header: { gap: Spacing.two, paddingBottom: Spacing.three },
  picker: { width: '100%' },
  sep: { height: 12 },
  item: { gap: Spacing.two },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  more: { padding: 4 },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: Spacing.three, paddingVertical: 10,
    borderRadius: Radius.pill, borderCurve: 'continuous', alignSelf: 'center',
  },
  toastText: { flexShrink: 1 },
  debug: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.five, gap: Spacing.three },
  debugText: { flex: 1 },
});
