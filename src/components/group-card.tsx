import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import type { GroupItem, GroupKind } from '@/data/groups-store';
import { KIND_LABEL } from '@/data/groups-store';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export const KIND_ICON: Record<GroupKind, SFSymbol> = {
  city: 'building.2.fill',
  profession: 'briefcase.fill',
  interest: 'sparkles',
};

export function GroupIcon({ kind, size = 44 }: { kind: GroupKind; size?: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.icon, { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.accent }]}>
      <SymbolView name={KIND_ICON[kind]} size={size / 2} tintColor={theme.onAccent} />
    </View>
  );
}

type Props = { group: GroupItem; members: number; joined?: boolean; onPress: () => void };

// Group names and descriptions are untrusted text: plain Text only, clipped in the list.
export function GroupCard({ group, members, joined, onPress }: Props) {
  const theme = useTheme();
  const meta = `${members} ${members === 1 ? 'member' : 'members'} · ${KIND_LABEL[group.kind]}${group.privacy === 'private' ? ' · Private' : ''}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${group.name}, ${meta}${joined ? ', joined' : ''}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
      <GroupIcon kind={group.kind} />
      <View style={styles.body}>
        <ThemedText type="smallBold" style={styles.title}>{group.name}</ThemedText>
        {group.description ? (
          <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>{group.description}</ThemedText>
        ) : null}
        <ThemedText type="small" themeColor="textSecondary">{meta}</ThemedText>
      </View>
      <SymbolView name="chevron.forward" size={14} tintColor={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    ...CardEdge,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
  },
  icon: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 17, lineHeight: 22 },
});
