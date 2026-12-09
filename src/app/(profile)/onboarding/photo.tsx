import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { OnboardingStep } from '@/components/onboarding-step';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useProfileDraft } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

export default function PhotoStep() {
  const { name } = useProfileDraft();
  const theme = useTheme();
  return (
    <OnboardingStep title="Add a photo" subtitle="Photos help people trust each other." skippable continueLabel="Continue">
      <View style={styles.center}>
        <Avatar name={name || 'Koshur Pool'} size={140} />
      </View>
      <View style={[styles.note, { backgroundColor: theme.backgroundElement }]}>
        <ThemedText type="small" themeColor="textSecondary">
          Photo upload is coming soon. For now your initials are used as your avatar.
        </ThemedText>
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: Spacing.three },
  note: { padding: Spacing.three, borderRadius: Radius.card, borderCurve: 'continuous' },
});
