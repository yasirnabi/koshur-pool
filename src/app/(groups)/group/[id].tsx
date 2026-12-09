import { Stack, router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { GroupIcon } from '@/components/group-card';
import { PersonCard } from '@/components/person-card';
import { PersonSkeletonList } from '@/components/person-skeleton';
import { PillButton } from '@/components/pill-button';
import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useBlockedIds } from '@/data/blocks-store';
import {
  getMembership, isMember, joinGroup, KIND_LABEL, leaveGroup, ME_ID, memberCount, relativeTime,
  useGroupsState, visibleMembers, visiblePosts, type Post,
} from '@/data/groups-store';
import { PEOPLE } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

const LOAD_MS = 350;
const PREVIEW = 4;

function PostCard({ post, groupId }: { post: Post; groupId: string }) {
  const theme = useTheme();
  const mine = post.authorId === ME_ID;
  const author = PEOPLE.find((p) => p.id === post.authorId);
  const name = mine ? 'You' : (author?.name ?? 'Member');
  return (
    <View style={[styles.post, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.postHead}>
        <Avatar name={mine ? 'Yasir Nabi' : name} size={36} />
        <View style={styles.flex}>
          <ThemedText type="smallBold">{name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {author && !mine ? `${author.city} · ` : ''}{relativeTime(post.at)}
          </ThemedText>
        </View>
        {!mine ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Report post by ${name}`}
            hitSlop={12}
            onPress={() => router.push({ pathname: '/report-post', params: { id: post.id, group: groupId } } as never)}>
            <SymbolView name="flag" size={18} tintColor={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {/* Untrusted user text: plain Text only, never parsed. */}
      <ThemedText style={styles.postText}>{post.text}</ThemedText>
    </View>
  );
}

export default function GroupScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useGroupsState();
  const blocked = useBlockedIds();
  const group = state.groups.find((g) => g.id === id);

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
        <PersonSkeletonList rows={3} />
      </Screen>
    );
  }
  if (!group) {
    return (
      <Screen>
        {header('Group')}
        <StateView
          icon="person.2.slash"
          title="Group not found"
          body="It may have been removed."
          action={{ label: 'Go back', onPress: () => router.back() }}
        />
      </Screen>
    );
  }

  const membership = getMembership(state, group.id);
  const member = isMember(membership);
  const count = memberCount(state, group);
  const members = visibleMembers(group, blocked);
  const posts = visiblePosts(state, group.id, blocked);
  const locked = group.privacy === 'private' && !member;

  const confirmLeave = () =>
    Alert.alert(`Leave ${group.name}?`, group.privacy === 'private' ? 'You will need to ask to join again.' : 'You can rejoin any time.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Leave', style: 'destructive', onPress: () => leaveGroup(group.id) },
    ]);

  let action: React.ReactNode;
  if (membership === 'owner') {
    action = <PillButton label="Owner" icon="crown" disabled accessibilityLabel="You own this group" />;
  } else if (membership === 'member') {
    action = (
      <PillButton label="Leave" icon="rectangle.portrait.and.arrow.right" accessibilityLabel={`Leave ${group.name}`} onPress={confirmLeave} />
    );
  } else if (membership === 'requested') {
    action = (
      <PillButton
        label="Requested"
        icon="clock"
        accessibilityLabel="Join request sent. Double tap to cancel"
        onPress={() =>
          Alert.alert('Cancel join request?', undefined, [
            { text: 'Keep', style: 'cancel' },
            { text: 'Cancel request', style: 'destructive', onPress: () => leaveGroup(group.id) },
          ])
        }
      />
    );
  } else {
    action = (
      <PillButton
        variant="primary"
        label={group.privacy === 'private' ? 'Request to join' : 'Join'}
        icon="person.badge.plus"
        accessibilityLabel={`${group.privacy === 'private' ? 'Request to join' : 'Join'} ${group.name}`}
        onPress={() => joinGroup(group.id)}
      />
    );
  }

  return (
    <Screen>
      {header('')}
      <View style={styles.head}>
        <GroupIcon kind={group.kind} size={72} />
        <ThemedText type="subtitle" style={styles.name} accessibilityRole="header">{group.name}</ThemedText>
        {group.description ? <ThemedText themeColor="textSecondary" style={styles.center}>{group.description}</ThemedText> : null}
        <ThemedText type="small" themeColor="textSecondary" style={styles.center} accessibilityLiveRegion="polite">
          {count} {count === 1 ? 'member' : 'members'} · {KIND_LABEL[group.kind]}
          {group.city ? ` · ${group.city}` : ''}
          {group.privacy === 'private' ? ' · Private' : ' · Public'}
        </ThemedText>
      </View>

      <View style={styles.actions}>{action}</View>

      {locked ? (
        <StateView
          icon="lock"
          title="Private group"
          body="Members and posts are visible once your request is accepted."
        />
      ) : (
        <>
          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">MEMBERS</ThemedText>
            {members.length ? (
              <>
                {members.slice(0, PREVIEW).map((p) => (
                  <PersonCard
                    key={p.id}
                    person={p}
                    onPress={() => router.push({ pathname: '/gmember/[id]', params: { id: p.id } } as never)}
                  />
                ))}
                {members.length > PREVIEW ? (
                  <ThemedText type="small" themeColor="textSecondary">+ {count - PREVIEW} more members</ThemedText>
                ) : null}
              </>
            ) : (
              <ThemedText type="small" themeColor="textSecondary">No members to show yet.</ThemedText>
            )}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">POSTS</ThemedText>
            {member ? (
              <View style={styles.actions}>
                <PillButton
                  variant="primary"
                  label="Write a post"
                  icon="square.and.pencil"
                  onPress={() => router.push({ pathname: '/new-post', params: { id: group.id } } as never)}
                />
              </View>
            ) : (
              <ThemedText type="small" themeColor="textSecondary">Join the group to write posts.</ThemedText>
            )}
            {posts.length ? (
              posts.map((p) => <PostCard key={p.id} post={p} groupId={group.id} />)
            ) : (
              <StateView
                icon="text.bubble"
                title="No posts yet"
                body={member ? 'Start the conversation with the first post.' : 'Nobody has posted here yet.'}
              />
            )}
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { alignItems: 'center', gap: 6, paddingTop: Spacing.three },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '500', textAlign: 'center', marginTop: 8 },
  center: { textAlign: 'center' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  section: { gap: Spacing.two },
  post: { gap: Spacing.two, padding: Spacing.three, borderRadius: Radius.card, borderCurve: 'continuous' },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  postText: { fontSize: 16, lineHeight: 22 },
});
