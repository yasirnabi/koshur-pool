import { Stack, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ConnectionsCard } from '@/components/connections-card';
import { GlowBackground } from '@/components/glow-background';
import { QuickCard } from '@/components/quick-card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Glow, Spacing } from '@/constants/theme';
import { useUnreadCount } from '@/data/notifications-store';

// Home keeps the dark look in both schemes (dark is the app default), so text colours are fixed.
export default function HomeScreen() {
  const router = useRouter();
  const unread = useUnreadCount();
  return (
    <View style={[styles.root, { backgroundColor: Glow.base }]}>
      <GlowBackground opacity={0.2} />
      <Stack.Screen options={{ title: '', headerLargeTitle: false }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="magnifyingglass" accessibilityLabel="Search" onPress={() => router.navigate('/discover')} />
        <Stack.Toolbar.Button
          icon="bell"
          accessibilityLabel={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onPress={() => router.push('/notifications' as never)}>
          {unread > 0 ? <Stack.Toolbar.Badge>{String(unread)}</Stack.Toolbar.Badge> : null}
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Screen style={styles.scroll}>
        <View style={styles.hero}>
          <ThemedText accessibilityRole="header" style={styles.wordmark}>Koshur Pool</ThemedText>
          <ThemedText type="subtitle" style={styles.heading}>
            Salaam, find your <ThemedText type="subtitle" style={[styles.heading, { color: Glow.accent }]}>people</ThemedText>
          </ThemedText>
          <ThemedText style={styles.sub}>Find Kashmiris by place, skill or need, anywhere in the world.</ThemedText>
        </View>

        <View style={styles.grid}>
          <QuickCard highlight icon="mappin.and.ellipse" title="Near me" subtitle="Kashmiris in your city" onPress={() => router.push('/discover')} />
          <QuickCard icon="briefcase.fill" title="Jobs" subtitle="Hire & get referred" />
          <QuickCard icon="graduationcap.fill" title="Mentors" subtitle="Guidance from seniors" />
          <QuickCard icon="person.2.fill" title="Groups" subtitle="Join your community" onPress={() => router.push('/groups')} />
        </View>
        <ConnectionsCard onPress={() => router.push('/connections' as never)} />
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { backgroundColor: 'transparent' },
  hero: { gap: Spacing.two },
  wordmark: { fontFamily: Fonts.wordmark, fontStyle: 'italic', fontWeight: '400', fontSize: 38, lineHeight: 44, color: '#FFFFFF' },
  heading: { fontSize: 32, lineHeight: 38, fontWeight: '500', color: '#FFFFFF' },
  sub: { color: 'rgba(255,255,255,0.62)', fontSize: 15, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
