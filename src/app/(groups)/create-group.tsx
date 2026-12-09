import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { PlatformColor, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { Screen } from '@/components/screen';
import { TextFieldCard } from '@/components/text-field-card';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { createGroup, KIND_LABEL, nameTaken, type GroupKind, type GroupPrivacy } from '@/data/groups-store';
import { useTheme } from '@/hooks/use-theme';

const NAME_MIN = 3;
const NAME_MAX = 50;
const DESC_MIN = 10;
const DESC_MAX = 200;
const CITY_MAX = 40;

const KINDS = ['city', 'profession', 'interest'] as const satisfies readonly GroupKind[];
const KIND_OPTIONS = KINDS.map((k) => KIND_LABEL[k]);
const PRIVACY_OPTIONS = ['Public', 'Private'];

// Create group sheet. The new group goes to My groups with you as owner.
export default function CreateGroupSheet() {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState<string[]>([]);
  const [city, setCity] = useState('');
  const [privacy, setPrivacy] = useState<string[]>(['Public']);
  const [tried, setTried] = useState(false);

  const trimmed = name.trim();
  const nameError =
    trimmed.length < NAME_MIN ? `Name needs at least ${NAME_MIN} characters.`
    : trimmed.length > NAME_MAX ? `Name can be at most ${NAME_MAX} characters.`
    : nameTaken(trimmed) ? 'A group with this name already exists.'
    : null;
  const descLen = description.trim().length;
  const descError =
    descLen < DESC_MIN ? `Description needs at least ${DESC_MIN} characters.`
    : descLen > DESC_MAX ? `Description can be at most ${DESC_MAX} characters.`
    : null;
  const kindError = kind.length === 0 ? 'Pick a type.' : null;
  const cityError = city.trim().length > CITY_MAX ? `City can be at most ${CITY_MAX} characters.` : null;
  const valid = !nameError && !descError && !kindError && !cityError;
  const close = () => router.back();

  const submit = () => {
    setTried(true);
    if (!valid) return;
    const g = createGroup({
      name: trimmed,
      description,
      kind: KINDS[KIND_OPTIONS.indexOf(kind[0])],
      city,
      privacy: privacy[0] === 'Private' ? ('private' as GroupPrivacy) : 'public',
    });
    // Replace the sheet with the new group's page.
    router.dismiss();
    router.push({ pathname: '/group/[id]', params: { id: g.id } } as never);
  };

  const err = (msg: string | null) =>
    tried && msg ? <ThemedText type="small" style={styles.error} accessibilityLiveRegion="polite">{msg}</ThemedText> : null;

  return (
    <Screen keyboardShouldPersistTaps="handled">
      <Stack.Screen
        options={{
          title: 'New group',
          headerLargeTitle: false,
          headerTransparent: false,
          headerLeft: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Cancel" onPress={close}>
              <ThemedText themeColor="accent" style={styles.headerText}>Cancel</ThemedText>
            </Pressable>
          ),
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Create group" onPress={submit}>
              <ThemedText type="smallBold" themeColor="accent" style={styles.headerText}>Create</ThemedText>
            </Pressable>
          ),
        }}
      />
      <FormSection title="Name">
        <TextFieldCard value={name} onChange={setName} placeholder="e.g. Kashmiris in Berlin" label="Group name" />
        {err(nameError)}
      </FormSection>
      <FormSection title="Description" footer={`${descLen}/${DESC_MAX}`}>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
          <TextInput
            accessibilityLabel="Group description"
            value={description}
            onChangeText={setDescription}
            multiline
            placeholder="What is this group for?"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
          />
        </View>
        {err(descError)}
      </FormSection>
      <FormSection title="Type">
        <ChipGroup options={KIND_OPTIONS} selected={kind} multiple={false} onChange={setKind} />
        {err(kindError)}
      </FormSection>
      <FormSection title="City (optional)" footer="City level only. Never an exact address.">
        <TextFieldCard value={city} onChange={setCity} placeholder="e.g. Riyadh" label="City, optional" />
        {err(cityError)}
      </FormSection>
      <FormSection
        title="Who can join"
        footer={privacy[0] === 'Private' ? 'People ask to join and see members and posts after you accept.' : 'Anyone in Koshur Pool can join and see posts.'}>
        <ChipGroup options={PRIVACY_OPTIONS} selected={privacy} multiple={false} onChange={(v) => setPrivacy(v.length ? v : privacy)} />
      </FormSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerText: { fontSize: 17 },
  card: { borderRadius: Radius.card, borderCurve: 'continuous', padding: Spacing.three },
  input: { minHeight: 96, fontSize: 16, textAlignVertical: 'top' },
  error: { color: PlatformColor('systemRed') },
});
