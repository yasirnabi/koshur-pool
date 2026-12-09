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
import { PEOPLE } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

const NOTE_MAX = 500;

// Report sheet: pick a reason, add an optional note, then a confirmation state.
export default function ReportSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const person = PEOPLE.find((p) => p.id === id);
  const [reason, setReason] = useState<ReportReason[]>([]);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const close = () => router.back();
  const submit = () => {
    if (!person || reason.length === 0) return;
    submitReport(person.id, reason[0], note);
    setSent(true);
  };

  const cancel = (
    <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={close}>
      <ThemedText themeColor="accent" style={styles.headerText}>Cancel</ThemedText>
    </Pressable>
  );

  if (sent || !person) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Report', headerLargeTitle: false, headerTransparent: false, headerLeft: () => null, headerRight: () => null }} />
        {sent ? (
          <StateView
            icon="checkmark.circle"
            title="Thanks, we'll review it"
            body="Our team looks at every report. You can also block this person from their profile."
            action={{ label: 'Done', onPress: close }}
          />
        ) : (
          <StateView icon="person.crop.circle.badge.questionmark" title="Profile not found" body="Nothing to report." action={{ label: 'Close', onPress: close }} />
        )}
      </Screen>
    );
  }

  const canSend = reason.length > 0;
  return (
    <Screen keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: 'Report',
          headerLargeTitle: false,
          headerTransparent: false,
          headerLeft: () => cancel,
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Send report" accessibilityState={{ disabled: !canSend }} disabled={!canSend} onPress={submit}>
              <ThemedText type="smallBold" themeColor={canSend ? 'accent' : 'textSecondary'} style={styles.headerText}>Send</ThemedText>
            </Pressable>
          ),
        }}
      />
      <ThemedText type="small" themeColor="textSecondary">
        Tell us what is wrong with this profile. Reports are private; the person is not told who reported them.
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
