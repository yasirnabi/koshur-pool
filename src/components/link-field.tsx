import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { CardEdge, Radius, Spacing } from '@/constants/theme';
import { normalizeLink, type LinkKey } from '@/lib/links';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  linkKey: LinkKey;
  label: string;
  placeholder: string;
  /** Saved value. Only seeds the field. */
  value: string;
  helper?: string;
  /** Called with a clean URL, or '' to clear. Never called with an invalid value. */
  onCommit: (v: string) => void;
};

// Link input: normalises on blur, shows an inline error and keeps invalid text out of the draft.
export function LinkField({ linkKey, label, placeholder, value, helper, onCommit }: Props) {
  const theme = useTheme();
  const [text, setText] = useState(value);
  const [error, setError] = useState(false);

  const commit = () => {
    const clean = normalizeLink(linkKey, text);
    if (clean === null) {
      setError(true);
      return;
    }
    setError(false);
    setText(clean);
    onCommit(clean);
  };

  const clear = () => {
    setText('');
    setError(false);
    onCommit('');
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: error ? theme.danger : theme.border }]}>
        <View style={styles.text}>
          <ThemedText type="small" themeColor="textSecondary">{label}</ThemedText>
          <TextInput
            value={text}
            onChangeText={(v) => { setText(v); if (error) setError(false); }}
            onBlur={commit}
            onSubmitEditing={commit}
            placeholder={placeholder}
            placeholderTextColor={theme.textSecondary}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="URL"
            returnKeyType="done"
            accessibilityLabel={label}
            style={[styles.input, { color: theme.text }]}
          />
        </View>
        {text ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label}`} hitSlop={10} onPress={clear}>
            <SymbolView name="xmark.circle.fill" size={20} tintColor={theme.textSecondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <ThemedText type="small" style={{ color: theme.danger }} accessibilityLiveRegion="polite">
          Enter a valid link starting with https://
        </ThemedText>
      ) : null}
      {helper ? <ThemedText type="small" themeColor="textSecondary">{helper}</ThemedText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.one },
  card: {
    ...CardEdge,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: Radius.card,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  text: { flex: 1, gap: 2 },
  input: { fontSize: 17, minHeight: 28, paddingVertical: 2, textAlign: 'auto' },
});
