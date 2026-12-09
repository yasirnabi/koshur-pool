import { Stack, router } from 'expo-router';
import { Alert, StyleSheet } from 'react-native';

import { FormSection } from '@/components/form-section';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { VisibilityPicker } from '@/components/visibility-picker';
import { Spacing } from '@/constants/theme';
import { resetProfileDraft } from '@/data/profile-store';
import { useProfileView } from '@/data/profile-view';

// Mock: resets the local draft and returns to Profile.
function leave() {
  resetProfileDraft();
  router.dismissTo('/profile');
}

function confirmSignOut() {
  Alert.alert('Sign out?', 'You can sign back in any time.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Sign out', onPress: leave },
  ]);
}

// TODO(backend): real account deletion (Apple guideline 5.1.1(v)) must delete the profile row,
// storage files, group memberships, requests and messages, then the auth user, via a server-side function.
function confirmDelete() {
  Alert.alert(
    'Delete your account?',
    'Your profile, groups and messages will be permanently deleted. This cannot be undone.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete account', style: 'destructive', onPress: leave },
    ],
  );
}

export default function SettingsScreen() {
  const { profile } = useProfileView();
  return (
    <>
      <Stack.Screen options={{ title: 'Settings', headerLargeTitle: false }} />
      <Screen contentContainerStyle={styles.content}>
        <FormSection title="Visibility" footer="Only your city is shown, never your exact location.">
          <VisibilityPicker value={profile.visibility} />
        </FormSection>
        <FormSection title="General">
          <SettingsRow icon="bell.fill" title="Notifications" detail="Coming soon" />
          <SettingsRow icon="checkmark.shield.fill" title="Community guidelines" detail="Coming soon" />
        </FormSection>
        <FormSection title="Account">
          <SettingsRow icon="rectangle.portrait.and.arrow.right" title="Sign out" onPress={confirmSignOut} />
          <SettingsRow icon="trash.fill" title="Delete account" onPress={confirmDelete} destructive />
        </FormSection>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({ content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six } });
