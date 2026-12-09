import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { OnboardingStep } from '@/components/onboarding-step';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { updateProfileDraft, useProfileDraft, type Visibility } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

const CHOICES: { value: Visibility; icon: SFSymbol; title: string; body: string }[] = [
  { value: 'members', icon: 'person.2.fill', title: 'Visible to members', body: 'Verified members can find you by city, skill and need.' },
  { value: 'hidden', icon: 'eye.slash.fill', title: 'Hidden', body: 'You will not appear in search. You can still join groups and message people you connect with.' },
];

export default function PrivacyStep() {
  const { visibility } = useProfileDraft();
  const theme = useTheme();
  return (
    <OnboardingStep title="Who can find you?" subtitle="Only your city is shown, never your exact location. Change this any time." continueLabel="Review">
      {CHOICES.map((c) => {
        const on = visibility === c.value;
        return (
          <Pressable
            key={c.value}
            accessibilityRole="radio"
            accessibilityLabel={c.title}
            accessibilityHint={c.body}
            accessibilityState={{ selected: on }}
            onPress={() => updateProfileDraft({ visibility: c.value })}
            style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: on ? theme.text : theme.border }]}>
            <SymbolView name={c.icon} size={26} tintColor={on ? theme.accent : theme.textSecondary} />
            <View style={styles.text}>
              <ThemedText type="smallBold" style={styles.cardTitle}>{c.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{c.body}</ThemedText>
            </View>
            <SymbolView name={on ? 'checkmark.circle.fill' : 'circle'} size={24} tintColor={on ? theme.accent : theme.textSecondary} />
          </Pressable>
        );
      })}
    </OnboardingStep>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three,
    borderRadius: Radius.card, borderCurve: 'continuous', borderWidth: 1,
  },
  text: { flex: 1, gap: 2 },
  cardTitle: { fontSize: 17, lineHeight: 22 },
});
