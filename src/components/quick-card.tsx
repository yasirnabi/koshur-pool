import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardEdge, Glow, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  icon: SFSymbol;
  title: string;
  subtitle: string;
  onPress?: () => void;
  /** Wide bright-blue tile with a "Start here" pill. */
  highlight?: boolean;
};

export function QuickCard({ icon, title, subtitle, onPress, highlight }: Props) {
  const theme = useTheme();
  const label = highlight ? `${title}, ${subtitle}, start here` : `${title}, ${subtitle}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        highlight
          ? styles.hero
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        { opacity: pressed ? 0.7 : 1 },
      ]}>
      <View style={[styles.iconWrap, highlight ? styles.heroIcon : { backgroundColor: theme.accent }]}>
        <SymbolView name={icon} size={highlight ? 24 : 22} tintColor={highlight ? Glow.deep : theme.onAccent} />
      </View>
      <View style={styles.text}>
        <ThemedText type="smallBold" style={[styles.title, highlight && styles.onBlue]}>{title}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={highlight && styles.onBlueSoft}>{subtitle}</ThemedText>
      </View>
      {highlight ? (
        <View style={styles.pill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <ThemedText type="smallBold" style={styles.pillText}>Start here</ThemedText>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '47.5%',
    flexGrow: 0,
    ...CardEdge,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    padding: Spacing.three,
    gap: Spacing.three,
    minHeight: 140,
    justifyContent: 'space-between',
  },
  hero: {
    flexBasis: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    gap: Spacing.three,
    minHeight: 112,
    borderWidth: 1.5,
    borderColor: Glow.edge,
    backgroundColor: Glow.deep,
    experimental_backgroundImage: `linear-gradient(135deg, ${Glow.blue} 0%, ${Glow.deep} 70%)`,
    shadowColor: Glow.accent,
    shadowOpacity: 0.55,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 0 },
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFFFFF' },
  text: { gap: 2, flexShrink: 1 },
  title: { fontSize: 18, lineHeight: 24, fontWeight: '500' },
  onBlue: { color: '#FFFFFF', fontSize: 20, lineHeight: 26 },
  onBlueSoft: { color: 'rgba(255,255,255,0.8)' },
  pill: {
    position: 'absolute',
    top: 12,
    end: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
  },
  pillText: { fontSize: 12, lineHeight: 16, color: Glow.deep },
});
