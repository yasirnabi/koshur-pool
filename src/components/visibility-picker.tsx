import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { updateProfileDraft, type Visibility } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const CHOICES: { value: Visibility; icon: SFSymbol; title: string; body: string }[] = [
  { value: 'members', icon: 'person.2.fill', title: 'Visible to members', body: 'Verified members can find you by city, skill and need.' },
  { value: 'hidden', icon: 'eye.slash.fill', title: 'Hidden', body: 'You will not appear in search.' },
];

export function VisibilityPicker({ value }: { value: Visibility }) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      {CHOICES.map((c) => {
        const on = value === c.value;
        return (
          <Pressable
            key={c.value}
            accessibilityRole="radio"
            accessibilityLabel={c.title}
            accessibilityHint={c.body}
            accessibilityState={{ selected: on }}
            onPress={() => updateProfileDraft({ visibility: c.value })}
            style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: on ? theme.text : theme.border }]}>
            <SymbolView name={c.icon} size={24} tintColor={on ? theme.accent : theme.textSecondary} />
            <View style={styles.text}>
              <ThemedText type="smallBold" style={styles.title}>{c.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{c.body}</ThemedText>
            </View>
            <SymbolView name={on ? 'checkmark.circle.fill' : 'circle'} size={24} tintColor={on ? theme.accent : theme.textSecondary} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three,
    borderRadius: Radius.card, borderCurve: 'continuous', borderWidth: 1,
  },
  text: { flex: 1, gap: 2 },
  title: { fontSize: 17, lineHeight: 22 },
});
