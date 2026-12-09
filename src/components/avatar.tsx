import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export function Avatar({ name, size = 52 }: { name: string; size?: number }) {
  const theme = useTheme();
  const initials = name
    .replace(/^Dr\.\s*/, '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');
  return (
    <View
      style={[
        styles.base,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.border },
      ]}>
      <ThemedText style={{ fontSize: size * 0.38, fontWeight: '500', lineHeight: size * 0.5 }}>{initials}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({ base: { alignItems: 'center', justifyContent: 'center' } });
