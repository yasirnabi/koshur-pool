import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { addPost, getGroupsState, isIn } from '@/data/groups-store';
import { useTheme } from '@/hooks/use-theme';

const MAX = 1000;

// "Write a post" sheet. Members only; adds to the in-memory store.
export default function NewPostSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const [text, setText] = useState('');
  const group = getGroupsState().groups.find((g) => g.id === id);
  const allowed = !!group && isIn(getGroupsState(), group.id);
  const canPost = allowed && text.trim().length > 0;
  const close = () => router.back();

  const submit = () => {
    if (!canPost || !group) return;
    addPost(group.id, text);
    close();
  };

  if (!allowed) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'New post', headerLargeTitle: false, headerTransparent: false }} />
        <StateView
          icon="lock"
          title="Members only"
          body="Join the group to write a post."
          action={{ label: 'Close', onPress: close }}
        />
      </Screen>
    );
  }

  return (
    <Screen keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: 'New post',
          headerLargeTitle: false,
          headerTransparent: false,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={close}>
              <ThemedText themeColor="accent" style={styles.headerText}>Cancel</ThemedText>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Post" accessibilityState={{ disabled: !canPost }} disabled={!canPost} onPress={submit}>
              <ThemedText type="smallBold" themeColor={canPost ? 'accent' : 'textSecondary'} style={styles.headerText}>Post</ThemedText>
            </Pressable>
          ),
        }}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Posting in {group.name}. Do not share phone numbers, emails or exact addresses.
      </ThemedText>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <TextInput
          accessibilityLabel="Post text"
          autoFocus
          value={text}
          onChangeText={setText}
          maxLength={MAX}
          multiline
          placeholder="Share something with the group"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text }]}
        />
      </View>
      <ThemedText type="small" themeColor="textSecondary" style={styles.count}>{text.length}/{MAX}</ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerText: { fontSize: 17 },
  card: { borderRadius: Radius.card, borderCurve: 'continuous', padding: Spacing.three },
  input: { minHeight: 140, fontSize: 16, textAlignVertical: 'top' },
  count: { textAlign: 'right' },
});
