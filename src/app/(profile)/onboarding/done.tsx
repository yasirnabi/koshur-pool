import { StyleSheet, View } from 'react-native';

import { closeOnboarding, OnboardingStep } from '@/components/onboarding-step';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useProfileDraft } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

export default function DoneStep() {
  const p = useProfileDraft();
  const theme = useTheme();
  const rows: [string, string][] = [
    ['Name', p.name],
    ['Lives in', [p.city, p.country].filter(Boolean).join(', ')],
    ['From', p.district],
    ['Profession', p.profession],
    ['Skills', p.skills.join(', ')],
    ['Languages', p.languages.join(', ')],
    ['Visibility', p.visibility === 'members' ? 'Visible to members' : 'Hidden'],
  ];
  return (
    <OnboardingStep
      icon="checkmark.seal.fill"
      title="You're all set"
      subtitle="Here is your profile. Nothing is saved to a server yet."
      continueLabel="Finish"
      onContinue={closeOnboarding}>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        {rows.map(([k, v]) => (
          <View key={k} style={styles.row}>
            <ThemedText type="small" themeColor="textSecondary">{k}</ThemedText>
            <ThemedText type="smallBold" style={styles.value}>{v || '-'}</ThemedText>
          </View>
        ))}
      </View>
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.card, borderCurve: 'continuous', padding: Spacing.three, gap: Spacing.three },
  row: { gap: 2 },
  value: { fontSize: 16, lineHeight: 22 },
});
