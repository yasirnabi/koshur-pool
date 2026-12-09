import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { LINK_KEYS, openLink, type LinkKey, type ProfileLinks } from '@/lib/links';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const META: Record<LinkKey, { label: string; icon: SFSymbol; a11y: string }> = {
  website: { label: 'Website', icon: 'globe', a11y: 'website' },
  linkedin: { label: 'LinkedIn', icon: 'link', a11y: 'LinkedIn profile' },
  facebook: { label: 'Facebook', icon: 'person.crop.square', a11y: 'Facebook profile' },
  instagram: { label: 'Instagram', icon: 'camera', a11y: 'Instagram profile' },
  cv: { label: 'CV', icon: 'doc.text', a11y: 'CV' },
};

/** "Links" section. Renders nothing when the person has no links. Shows labels only, never the URL text. */
export function LinkPills({ links, name }: { links: ProfileLinks; name: string }) {
  const theme = useTheme();
  const keys = LINK_KEYS.filter((k) => !!links[k]);
  if (keys.length === 0) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">LINKS</ThemedText>
      <View style={styles.row}>
        {keys.map((k) => (
          <Pressable
            key={k}
            accessibilityRole="link"
            accessibilityLabel={`Open ${META[k].a11y} of ${name}`}
            onPress={() => openLink(links[k])}
            style={({ pressed }) => [styles.pill, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
            <SymbolView name={META[k].icon} size={16} tintColor={theme.text} />
            <ThemedText type="smallBold">{META[k].label}</ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, paddingVertical: 8,
    borderWidth: 1, borderRadius: Radius.pill, borderCurve: 'continuous',
  },
});
