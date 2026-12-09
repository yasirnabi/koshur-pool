import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import type { Person } from '@/data/mock';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = { people: Person[]; selectedCities: string[]; onSelectCity: (city: string) => void };

// City-level "map" built from native views: countries with city rows and people counts.
// Never shows anything finer than a city. A real map (expo-maps) needs package approval and a dev build.
export function CityMap({ people, selectedCities, onSelectCity }: Props) {
  const theme = useTheme();
  const byCountry = new Map<string, Map<string, number>>();
  for (const p of people) {
    const cities = byCountry.get(p.country) ?? new Map<string, number>();
    cities.set(p.city, (cities.get(p.city) ?? 0) + 1);
    byCountry.set(p.country, cities);
  }
  const countries = Array.from(byCountry.entries()).sort(
    (a, b) => sum(b[1]) - sum(a[1]) || a[0].localeCompare(b[0]),
  );

  return (
    <View style={styles.wrap}>
      {countries.map(([country, cities]) => (
        <View key={country} style={styles.group}>
          <View style={styles.header}>
            <ThemedText type="smallBold" themeColor="textSecondary" accessibilityRole="header">{country.toUpperCase()}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">{sum(cities)}</ThemedText>
          </View>
          <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
            {Array.from(cities.entries())
              .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
              .map(([city, n], i) => (
                <Pressable
                  key={city}
                  accessibilityRole="button"
                  accessibilityLabel={`${city}, ${country}, ${n} ${n === 1 ? 'person' : 'people'}`}
                  accessibilityState={{ selected: selectedCities.includes(city) }}
                  onPress={() => onSelectCity(city)}
                  style={({ pressed }) => [
                    styles.row,
                    i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.backgroundSelected },
                    { opacity: pressed ? 0.6 : 1 },
                  ]}>
                  <SymbolView name="mappin.circle.fill" size={22} tintColor={theme.accent} />
                  <ThemedText style={styles.city}>{city}</ThemedText>
                  <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
                    <ThemedText type="smallBold">{n}</ThemedText>
                  </View>
                  <SymbolView name="chevron.right" size={14} tintColor={theme.textSecondary} />
                </Pressable>
              ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const sum = (m: Map<string, number>) => Array.from(m.values()).reduce((a, b) => a + b, 0);

const styles = StyleSheet.create({
  wrap: { gap: Spacing.three },
  group: { gap: Spacing.two },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.two },
  card: { borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three },
  city: { flex: 1 },
  badge: { minWidth: 28, paddingHorizontal: 8, paddingVertical: 2, alignItems: 'center', borderRadius: Radius.pill },
});
