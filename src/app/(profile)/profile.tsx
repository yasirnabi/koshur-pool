import { SymbolView } from 'expo-symbols';
import { Stack, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Chip } from '@/components/chip';
import { LinkPills } from '@/components/link-pills';
import { ConnectionsCard } from '@/components/connections-card';
import { GlowRoot } from '@/components/glow-root';
import { Screen } from '@/components/screen';
import { SettingsRow } from '@/components/settings-row';
import { ThemedText } from '@/components/themed-text';
import { CardEdge, Radius, Spacing } from '@/constants/theme';
import { useUnreadCount } from '@/data/notifications-store';
import { isDraftEmpty, seedDraftFromMock, useProfileView } from '@/data/profile-view';
import { useProfileDraft } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary">{title}</ThemedText>
      <View style={styles.chips}>{items.map((i) => <Chip key={i} label={i} />)}</View>
    </View>
  );
}

export default function ProfileScreen() {
  const theme = useTheme();
  const unread = useUnreadCount();
  const { profile: p, verified } = useProfileView();
  const draftEmpty = isDraftEmpty(useProfileDraft());
  const place = [p.city, p.country].filter(Boolean).join(', ');
  const origin = p.district ? `From ${p.district}` : '';

  const openEdit = () => {
    seedDraftFromMock();
    router.push('/edit-profile' as never);
  };

  return (
    <GlowRoot>
      <Stack.Screen
        options={{
          title: 'Profile',
        }}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="magnifyingglass" accessibilityLabel="Search" onPress={() => router.navigate('/discover')} />
        <Stack.Toolbar.Button
          icon="bell"
          accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/profile-notifications' as never)}>
          {unread > 0 ? <Stack.Toolbar.Badge>{String(unread)}</Stack.Toolbar.Badge> : null}
        </Stack.Toolbar.Button>
        <Stack.Toolbar.Button icon="gearshape.fill" accessibilityLabel="Settings" onPress={() => router.push('/settings' as never)} />
      </Stack.Toolbar>
      <Screen style={styles.transparent}>
        <View style={styles.header}>
          <Avatar name={p.name} size={96} />
          <View style={styles.nameRow}>
            <ThemedText type="subtitle" style={styles.name}>{p.name}</ThemedText>
            {verified && <SymbolView name="checkmark.seal.fill" size={22} tintColor={theme.success} />}
          </View>
          {p.profession ? <ThemedText themeColor="textSecondary">{p.profession}</ThemedText> : null}
          <ThemedText type="small" themeColor="textSecondary">{[place, origin].filter(Boolean).join(' · ')}</ThemedText>
          {p.visibility === 'hidden' ? (
            <View style={[styles.badge, { backgroundColor: theme.backgroundElement }]} accessibilityLabel="Your profile is hidden from search">
              <SymbolView name="eye.slash.fill" size={14} tintColor={theme.textSecondary} />
              <ThemedText type="small" themeColor="textSecondary">Hidden from search</ThemedText>
            </View>
          ) : null}
        </View>
        <SettingsRow icon="pencil" title="Edit profile" onPress={openEdit} />
        <ConnectionsCard onPress={() => router.push('/connections' as never)} />
        {draftEmpty ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Complete your profile"
            onPress={() => router.push('/onboarding' as never)}
            style={({ pressed }) => [styles.cta, { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
            <View style={[styles.ctaIcon, { backgroundColor: theme.accent }]}>
              <SymbolView name="person.crop.circle.badge.plus" size={22} tintColor={theme.onAccent} />
            </View>
            <View style={styles.ctaText}>
              <ThemedText type="smallBold" style={styles.ctaTitle}>Complete your profile</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">Add your city, skills and what you need.</ThemedText>
            </View>
            <SymbolView name="chevron.forward" size={16} tintColor={theme.textSecondary} />
          </Pressable>
        ) : null}
        <Section title="SKILLS" items={p.skills} />
        <Section title="CAN HELP WITH" items={p.offers} />
        <Section title="LOOKING FOR" items={p.needs} />
        <Section title="LANGUAGES" items={p.languages} />
        <LinkPills links={p} name={p.name} />
        <SettingsRow icon="gearshape.fill" title="Settings" onPress={() => router.push('/settings' as never)} />
      </Screen>
    </GlowRoot>
  );
}

const styles = StyleSheet.create({
  transparent: { backgroundColor: 'transparent' },
  cta: { ...CardEdge, flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: Radius.card, borderCurve: 'continuous' },
  ctaIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  ctaText: { flex: 1, gap: 2 },
  ctaTitle: { fontSize: 17, lineHeight: 22 },
  header: { alignItems: 'center', gap: 6, paddingTop: Spacing.three },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  name: { fontSize: 28, lineHeight: 34, fontWeight: '500' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.pill, borderCurve: 'continuous' },
  section: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
