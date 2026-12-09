import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';

type Props = { title?: string; footer?: string; children: React.ReactNode };

export function FormSection({ title, footer, children }: Props) {
  return (
    <View style={styles.section}>
      {title ? <ThemedText type="smallBold" themeColor="textSecondary">{title.toUpperCase()}</ThemedText> : null}
      {children}
      {footer ? <ThemedText type="small" themeColor="textSecondary">{footer}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: Spacing.two } });
