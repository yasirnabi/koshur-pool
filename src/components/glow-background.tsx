import { StyleSheet, View } from 'react-native';

import { Glow } from '@/constants/theme';

/**
 * Soft blue-and-white cloud glow over the top of the screen that fades into the dark base.
 * Built from overlapping radial gradients (no blur/gradient packages). Fixed behind content. `opacity` tones it down (Home uses 0.2).
 */
export function GlowBackground({ opacity = 1 }: { opacity?: number }) {
  return (
    <View pointerEvents="none" style={[styles.root, { opacity }]}>
      <View style={[styles.layer, { experimental_backgroundImage: `linear-gradient(to bottom, ${Glow.deep} 0%, ${Glow.blue} 55%, transparent 100%)` }]} />
      <View style={[styles.layer, { experimental_backgroundImage: `radial-gradient(ellipse 70% 55% at 80% 18%, ${Glow.light} 0%, ${Glow.lightFade} 55%, transparent 100%)` }]} />
      <View style={[styles.layer, { experimental_backgroundImage: `radial-gradient(ellipse 60% 40% at 15% 40%, ${Glow.mid} 0%, transparent 100%)` }]} />
      <View style={[styles.layer, { experimental_backgroundImage: `radial-gradient(ellipse 55% 30% at 50% 5%, ${Glow.light} 0%, transparent 100%)` }]} />
      {/* Fade into the base colour, kept dark so text below stays high contrast. */}
      <View style={[styles.layer, { experimental_backgroundImage: `linear-gradient(to bottom, transparent 0%, transparent 25%, ${Glow.base} 100%)` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, height: '58%' },
  layer: StyleSheet.absoluteFill,
});
