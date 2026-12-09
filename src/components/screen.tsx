import { ScrollView, type ScrollViewProps } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function Screen({ children, contentContainerStyle, ...rest }: ScrollViewProps) {
  const theme = useTheme();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[{ padding: Spacing.three, gap: Spacing.three }, contentContainerStyle]}
      {...rest}>
      {children}
    </ScrollView>
  );
}
