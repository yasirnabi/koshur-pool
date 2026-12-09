import { Stack, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { StateView } from '@/components/state-view';
import { ThemedText } from '@/components/themed-text';
import { CardEdge, Radius, Spacing } from '@/constants/theme';
import {
  markAllRead, markRead, relativeTime, useNotifications, useUnreadCount, type AppNotification,
} from '@/data/notifications-store';
import { useTheme } from '@/hooks/use-theme';

export default function NotificationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const items = useNotifications();
  const unread = useUnreadCount();

  const open = (n: AppNotification) => {
    markRead(n.id);
    if (n.target === 'connections') router.push('/connections' as never);
    else if (n.target === 'groups') router.navigate('/groups');
  };

  return (
    <Screen>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button disabled={unread === 0} accessibilityLabel="Mark all as read" onPress={markAllRead}>
          Mark all as read
        </Stack.Toolbar.Button>
      </Stack.Toolbar>

      {items.length === 0 ? (
        <StateView icon="bell.slash" title="You're all caught up" body="New requests, replies and updates will show up here." />
      ) : (
        items.map((n) => (
          <Pressable
            key={n.id}
            accessibilityRole="button"
            accessibilityLabel={`${n.title}, ${relativeTime(n.at)} ago${n.read ? '' : ', unread'}`}
            onPress={() => open(n)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.7 : 1 },
            ]}>
            <View style={[styles.icon, { backgroundColor: n.read ? theme.backgroundSelected : theme.accent }]}>
              <SymbolView name={n.icon} size={20} tintColor={n.read ? theme.textSecondary : theme.onAccent} />
            </View>
            <View style={styles.body}>
              <ThemedText type={n.read ? 'small' : 'smallBold'} numberOfLines={3}>{n.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">{relativeTime(n.at)}</ThemedText>
            </View>
            {n.read ? null : <View style={[styles.dot, { backgroundColor: theme.danger }]} />}
          </Pressable>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, minHeight: 72,
    ...CardEdge, borderRadius: Radius.card, borderCurve: 'continuous',
  },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
