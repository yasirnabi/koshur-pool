import { Stack, router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Chip } from '@/components/chip';
import { LinkPills } from '@/components/link-pills';
import { PillButton } from '@/components/pill-button';
import { ProfileSkeleton } from '@/components/profile-skeleton';
import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { blockPerson, unblockPerson, useIsBlocked } from '@/data/blocks-store';
import { acceptRequest, declineRequest, removeConnection, requestConnection, useConnectionStatus } from '@/data/connections-store';
import { PEOPLE, type Person } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

const LOAD_MS = 350;

function Section({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">{title}</ThemedText>
      <View style={styles.chips}>{items.map((i) => <Chip key={i} label={i} />)}</View>
    </View>
  );
}

function VerificationBadge({ person }: { person: Person }) {
  const theme = useTheme();
  if (person.verified) {
    return <SymbolView name="checkmark.seal.fill" size={22} tintColor={theme.success} accessibilityLabel="Verified" />;
  }
  if (person.verification === 'pending') {
    return (
      <View style={styles.pending} accessible accessibilityLabel="Pending verification">
        <SymbolView name="clock" size={14} tintColor={theme.textSecondary} />
        <ThemedText type="small" themeColor="textSecondary">Pending verification</ThemedText>
      </View>
    );
  }
  return null;
}

function ConnectButton({ person }: { person: Person }) {
  const status = useConnectionStatus(person.id);
  const first = person.name;

  if (status === 'connected') {
    return (
      <PillButton
        label="Connected"
        icon="checkmark"
        accessibilityLabel={`Connected with ${first}. Double tap to remove connection`}
        onPress={() =>
          Alert.alert('Remove connection?', `You will no longer be connected with ${person.name}.`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => removeConnection(person.id) },
          ])
        }
      />
    );
  }
  if (status === 'incoming') {
    return (
      <>
        <PillButton
          variant="primary"
          label="Accept"
          icon="checkmark"
          accessibilityLabel={`Accept connection request from ${first}`}
          onPress={() => acceptRequest(person.id)}
        />
        <PillButton
          label="Decline"
          icon="xmark"
          accessibilityLabel={`Decline connection request from ${first}`}
          onPress={() => declineRequest(person.id)}
        />
      </>
    );
  }
  if (status === 'requested') {
    return (
      <PillButton
        label="Requested"
        icon="clock"
        accessibilityLabel={`Connection requested with ${first}. Double tap to withdraw`}
        onPress={() =>
          Alert.alert('Withdraw request?', undefined, [
            { text: 'Keep', style: 'cancel' },
            { text: 'Withdraw', style: 'destructive', onPress: () => removeConnection(person.id) },
          ])
        }
      />
    );
  }
  return (
    <PillButton
      variant="primary"
      label="Connect"
      icon="person.badge.plus"
      accessibilityLabel={`Connect with ${first}`}
      onPress={() => requestConnection(person.id)}
    />
  );
}

export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const person = PEOPLE.find((p) => p.id === id);
  const blocked = useIsBlocked(id ?? '');

  // Mock backend: "load" briefly so the skeleton is exercised. TanStack Query replaces this.
  const [loadedId, setLoadedId] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setLoadedId(id ?? ''), LOAD_MS);
    return () => clearTimeout(t);
  }, [id]);
  const loading = loadedId !== (id ?? '');

  const header = (title: string) => <Stack.Screen options={{ title, headerLargeTitle: false }} />;

  if (loading) {
    return (
      <Screen>
        {header('')}
        <ProfileSkeleton />
      </Screen>
    );
  }

  if (!person) {
    return (
      <Screen>
        {header('Profile')}
        <StateView
          icon="person.crop.circle.badge.questionmark"
          title="Profile not found"
          body="This link may be out of date."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  // Hidden profiles stay neutral: no name, no hint that the person exists.
  if (person.visibility === 'hidden') {
    return (
      <Screen>
        {header('Profile')}
        <StateView
          icon="eye.slash"
          title="This profile isn't available"
          body="It may have been removed or made private."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  if (blocked) {
    return (
      <Screen>
        {header('Profile')}
        <StateView
          icon="hand.raised.slash"
          title="You blocked this person"
          body="Their profile is hidden and they don't appear in Discover. Unblock them to see their profile again.">
          <View style={styles.unblock}>
            <PillButton
              variant="primary"
              label="Unblock"
              accessibilityHint="Shows their profile and Discover results again"
              onPress={() => unblockPerson(person.id)}
            />
          </View>
        </StateView>
      </Screen>
    );
  }

  const confirmBlock = () =>
    Alert.alert(
      `Block ${person.name}?`,
      "They won't appear in Discover and you won't see their profile. You can unblock them any time.",
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: () => {
            removeConnection(person.id);
            blockPerson(person.id);
          },
        },
      ],
    );

  return (
    <Screen>
      <Stack.Screen options={{ title: '', headerLargeTitle: false }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis" accessibilityLabel="More actions">
          <Stack.Toolbar.MenuAction icon="flag" onPress={() => router.push({ pathname: '/report', params: { id: person.id } })}>
            Report
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction icon="hand.raised" destructive onPress={confirmBlock}>
            Block
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>

      <View style={styles.header}>
        <Avatar name={person.name} size={96} />
        <View style={styles.nameRow} accessible accessibilityRole="header" accessibilityLabel={person.verified ? `${person.name}, verified` : person.name}>
          <ThemedText type="subtitle" style={styles.name}>{person.name}</ThemedText>
          {person.verified ? <VerificationBadge person={person} /> : null}
        </View>
        {!person.verified ? <VerificationBadge person={person} /> : null}
        <ThemedText themeColor="textSecondary" style={styles.center}>{person.headline}</ThemedText>
        <ThemedText type="smallBold" style={styles.center}>{person.profession}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
          {person.city}, {person.country} · From {person.district}
        </ThemedText>
      </View>

      <View style={styles.actions}>
        <ConnectButton person={person} />
        <PillButton
          label="Message"
          icon="bubble.left"
          accessibilityLabel={`Message ${person.name}`}
          onPress={() => Alert.alert('Chat is coming soon', 'Messaging arrives in a later update.')}
        />
      </View>

      <Section title="SKILLS" items={person.skills} />
      <Section title="CAN HELP WITH" items={person.offers} />
      <Section title="LOOKING FOR" items={person.needs} />
      <Section title="LANGUAGES" items={person.languages} />
      <LinkPills links={person} name={person.name} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 6, paddingTop: Spacing.three },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 8 },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '500', textAlign: 'center' },
  center: { textAlign: 'center' },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  unblock: { alignSelf: 'stretch', marginTop: Spacing.two },
  section: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
