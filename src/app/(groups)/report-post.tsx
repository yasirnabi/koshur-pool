import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { REPORT_REASONS, submitReport, type ReportReason } from '@/data/blocks-store';
import { getGroupsState } from '@/data/groups-store';
import { useTheme } from '@/hooks/use-theme';

const NOTE_MAX = 500;

// Report a group post. Reuses the person report store: the author is the reported id and the post id
// goes in the note so moderators can find it. TODO(supabase): dedicated `post_id` column on `reports`.
export default function ReportPostSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const post = getGroupsState().posts.find((p) => p.id === id);
  const [reason, setReason] = useState<ReportReason[]>([]);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const close = () => router.back();
  const canSend = reason.length > 0 && !!post;

  const submit = () => {
    if (!post || !canSend) return;
    submitReport(post.authorId, reason[0], `[post ${post.id} in group ${post.groupId}] ${note}`);
    setSent(true);
  };

  if (sent || !post) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Report post', headerLargeTitle: false, headerTransparent: false, headerLeft: () => null, headerRight: () => null }} />
        {sent ? (
          <StateView
            icon="checkmark.circle"
            title="Thanks, we'll review it"
            body="Our team looks at every report. You can also block the author from their profile."
            action={{ label: 'Done', onPress: close }}
          />
        ) : (
          <StateView icon="text.bubble" title="Post not found" body="Nothing to report." action={{ label: 'Close', onPress: close }} />
        )}
      </Screen>
    );
  }

  return (
    <Screen keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: 'Report post',
          headerLargeTitle: false,
          headerTransparent: false,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={close}>
              <ThemedText themeColor="accent" style={styles.headerText}>Cancel</ThemedText>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Send report" accessibilityState={{ disabled: !canSend }} disabled={!canSend} onPress={submit}>
              <ThemedText type="smallBold" themeColor={canSend ? 'accent' : 'textSecondary'} style={styles.headerText}>Send</ThemedText>
            </Pressable>
          ),
        }}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Tell us what is wrong with this post. Reports are private; the author is not told who reported it.
      </ThemedText>
      <FormSection title="Reason">
        <ChipGroup options={[...REPORT_REASONS]} selected={reason} multiple={false} onChange={(v) => setReason(v as ReportReason[])} />
      </FormSection>
      <FormSection title="Note (optional)">
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <TextInput
            accessibilityLabel="Note for our reviewers, optional"
            value={note}
            onChangeText={setNote}
            maxLength={NOTE_MAX}
            multiline
            placeholder="Add details that help us review"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
          />
        </View>
      </FormSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerText: { fontSize: 17 },
  card: { borderRadius: Radius.card, borderCurve: 'continuous', padding: Spacing.three },
  input: { minHeight: 96, fontSize: 16, textAlignVertical: 'top' },
});
