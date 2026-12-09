import { SymbolView, type SFSymbol } from 'expo-symbols';
import { Stack, router, usePathname } from 'expo-router';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Fonts, Glow, Radius, Spacing } from '@/constants/theme';
import { resetProfileDraft } from '@/data/profile-store';
import { useTheme } from '@/hooks/use-theme';

import { GlowBackground } from './glow-background';
import { ThemedText } from './themed-text';

export const STEPS = [
  'index', 'name', 'location', 'district', 'profession', 'skills',
  'help', 'languages', 'photo', 'privacy', 'done',
] as const;

type Props = {
  title: string;
  subtitle?: string;
  icon?: SFSymbol;
  children?: React.ReactNode;
  /** Disables Continue until the step is valid. */
  canContinue?: boolean;
  continueLabel?: string;
  /** Replaces the default "go to next step" behaviour. */
  onContinue?: () => void;
  /** Shows a quiet Skip link for optional steps. */
  skippable?: boolean;
  /** Shows the italic serif Koshur Pool wordmark (welcome screen). */
  wordmark?: boolean;
};

export function closeOnboarding() {
  router.dismissTo('/profile');
}

export function OnboardingStep({
  title, subtitle, icon, children, canContinue = true, continueLabel = 'Continue', onContinue, skippable, wordmark,
}: Props) {
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const topInset = useSafeAreaInsets().top + 44; // status bar + transparent header
  const [viewH, setViewH] = useState(0);
  const [bodyH, setBodyH] = useState(0);
  // Short steps sit low (like the reference); long steps keep a smaller gap so the glow still shows.
  const minGap = height * 0.17;
  const spacer = viewH && bodyH ? Math.min(height * 0.36, Math.max(minGap, viewH - topInset - bodyH - (Spacing.three + Spacing.four + Spacing.five))) : minGap;
  const path = usePathname();
  const last = path.split('/').pop() ?? 'index';
  const idx = Math.max(0, STEPS.indexOf((last === 'onboarding' ? 'index' : last) as (typeof STEPS)[number]));
  const next = STEPS[idx + 1];
  const goNext = () => (next ? router.push(`/onboarding/${next}` as never) : closeOnboarding());

  const cut = title.lastIndexOf(' ');
  const head = cut > 0 ? title.slice(0, cut) : '';
  const tail = cut > 0 ? title.slice(cut + 1) : title;

  return (
    <View style={[styles.root, { backgroundColor: Glow.base }]}>
      <GlowBackground />
      <Stack.Screen
        options={{
          title: '',
          headerRight: skippable
            ? () => (
                <Pressable accessibilityRole="button" accessibilityLabel="Skip this step" onPress={goNext} hitSlop={12} style={styles.skip}>
                  <ThemedText type="smallBold">Skip</ThemedText>
                  <SymbolView name="chevron.forward" size={12} tintColor={theme.text} weight="semibold" />
                </Pressable>
              )
            : undefined,
          headerLargeTitle: false,
          headerTransparent: true,
          headerLeft:
            idx === 0
              ? () => (
                  <Pressable
                    accessibilityLabel="Close"
                    accessibilityRole="button"
                    hitSlop={12}
                    onPress={() => { resetProfileDraft(); closeOnboarding(); }}>
                    <SymbolView name="xmark.circle.fill" size={28} tintColor={theme.textSecondary} />
                  </Pressable>
                )
              : undefined,
        }}
      />
      <ScrollView
        style={styles.scroll}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        onLayout={(e) => setViewH(e.nativeEvent.layout.height)}
        contentContainerStyle={styles.content}>
        <View style={{ height: spacer }} />
        <View style={styles.body} onLayout={(e) => setBodyH(e.nativeEvent.layout.height)}>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${idx + 1} of ${STEPS.length}`}
          style={styles.dots}>
          {STEPS.map((s, i) => (
            <View
              key={s}
              style={[
                styles.dot,
                i === idx ? styles.dotActive : null,
                { backgroundColor: i === idx ? theme.text : theme.backgroundSelected },
              ]}
            />
          ))}
        </View>
        {icon ? (
          <View style={[styles.icon, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <SymbolView name={icon} size={30} tintColor={theme.text} />
          </View>
        ) : null}
        {wordmark ? <ThemedText style={styles.wordmark}>Koshur Pool</ThemedText> : null}
        <View style={styles.heading}>
          <ThemedText type="subtitle" style={styles.title} accessibilityRole="header">
            {head}
            {head ? ' ' : ''}
            <ThemedText type="subtitle" style={[styles.title, { color: Glow.accent }]}>{tail}</ThemedText>
          </ThemedText>
          {subtitle ? <ThemedText themeColor="textSecondary">{subtitle}</ThemedText> : null}
        </View>
        {children}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={continueLabel}
          accessibilityState={{ disabled: !canContinue }}
          disabled={!canContinue}
          onPress={onContinue ?? goNext}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: theme.buttonPrimary, opacity: !canContinue ? 0.4 : pressed ? 0.8 : 1 },
          ]}>
          <ThemedText type="smallBold" style={[styles.ctaText, { color: theme.buttonPrimaryText }]}>{continueLabel}</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  body: { gap: Spacing.four },
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.five },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 8 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { width: 18 },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  wordmark: { fontFamily: Fonts.serif, fontStyle: 'italic', fontSize: 28, lineHeight: 34, fontWeight: '400' },
  icon: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { gap: Spacing.two },
  title: { fontSize: 32, lineHeight: 40, fontWeight: '500' },
  footer: { padding: Spacing.three, gap: Spacing.three, alignItems: 'center' },
  cta: {
    alignSelf: 'stretch',
    minHeight: 54,
    borderRadius: Radius.pill,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { fontSize: 17, lineHeight: 22 },
});
