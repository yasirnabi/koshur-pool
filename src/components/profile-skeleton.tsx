import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Pulsing placeholder for the person screen while the profile loads.
export function ProfileSkeleton() {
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

  const block = { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 };
  return (
    <Animated.View
      style={[styles.wrap, { opacity: pulse }]}
      accessible
      accessibilityLabel="Loading profile"
      accessibilityRole="progressbar">
      <View style={[styles.avatar, block]} />
      <View style={[styles.line, block, { width: '55%', height: 24 }]} />
      <View style={[styles.line, block, { width: '75%' }]} />
      <View style={[styles.line, block, { width: '45%' }]} />
      <View style={styles.buttons}>
        <View style={[styles.button, block]} />
        <View style={[styles.button, block]} />
      </View>
      <View style={[styles.card, block]} />
      <View style={[styles.card, block]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.three },
  avatar: { width: 96, height: 96, borderRadius: Radius.pill },
  line: { height: 14, borderRadius: Radius.pill },
  buttons: { flexDirection: 'row', gap: Spacing.two, alignSelf: 'stretch' },
  button: { flex: 1, height: 48, borderRadius: Radius.pill },
  card: { alignSelf: 'stretch', height: 88, borderRadius: Radius.card, borderCurve: 'continuous' },
});
