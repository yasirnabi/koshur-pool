import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Pulsing placeholder rows shown while results load.
export function PersonSkeletonList({ rows = 5 }: { rows?: number }) {
  const theme = useTheme();
  const [pulse] = useState(() => new Animated.Value(0.5));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const block = { backgroundColor: theme.backgroundSelected };
  return (
    <View style={styles.list} accessible accessibilityLabel="Loading results" accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, i) => (
        <Animated.View key={i} style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1, opacity: pulse }]}>
          <View style={[styles.avatar, block]} />
          <View style={styles.body}>
            <View style={[styles.line, block, { width: '55%' }]} />
            <View style={[styles.line, block, { width: '80%' }]} />
            <View style={[styles.line, block, { width: '40%' }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three,
    borderRadius: Radius.card, borderCurve: 'continuous',
  },
  avatar: { width: 48, height: 48, borderRadius: Radius.pill },
  body: { flex: 1, gap: 8 },
  line: { height: 12, borderRadius: Radius.pill },
});
