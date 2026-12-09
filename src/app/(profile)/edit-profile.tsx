import { SymbolView } from 'expo-symbols';
import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { LinkField } from '@/components/link-field';
import { Screen } from '@/components/screen';
import { TextFieldCard } from '@/components/text-field-card';
import { ThemedText } from '@/components/themed-text';
import { VisibilityPicker } from '@/components/visibility-picker';
import { Radius, Spacing } from '@/constants/theme';
import { COUNTRIES, DISTRICTS, LANGUAGES, NEEDS, OFFERS, PROFESSIONS, SKILLS } from '@/data/options';
import { updateProfileDraft } from '@/data/profile-store';
import { useProfileView } from '@/data/profile-view';
import { useTheme } from '@/hooks/use-theme';

export default function EditProfileScreen() {
  const theme = useTheme();
  // Draft is seeded from the mock before this screen opens. Text fields only seed from it once.
  const { profile: p } = useProfileView();
  // Bumped when a suggestion chip fills a text field, so the field remounts with the new value
  // (remounting on every keystroke would drop focus).
  const [cityKey, setCityKey] = useState(0);
  const [jobKey, setJobKey] = useState(0);
  const cities = COUNTRIES[p.country] ?? [];

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Edit profile',
          headerLargeTitle: false,
          headerRight: () => (
            <Pressable accessibilityRole="button" accessibilityLabel="Done" hitSlop={8} onPress={() => router.back()}>
              <ThemedText type="smallBold" style={{ color: theme.accent }}>Done</ThemedText>
            </Pressable>
          ),
        }}
      />
      <Screen keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.photo}>
          <Avatar name={p.name || 'Koshur Pool'} size={96} />
          <View
            accessible
            accessibilityLabel="Change photo, coming soon"
            style={[styles.photoNote, { backgroundColor: theme.backgroundElement }]}>
            <SymbolView name="camera.fill" size={16} tintColor={theme.textSecondary} />
            <ThemedText type="small" themeColor="textSecondary">Photo upload coming soon</ThemedText>
          </View>
        </View>

        <FormSection title="Name">
          <TextFieldCard label="Name" placeholder="Your name" value={p.name} onChange={(v) => updateProfileDraft({ name: v })} />
        </FormSection>

        <FormSection title="Country" footer="City level only. We never ask for or show your exact location.">
          <ChipGroup
            multiple={false}
            options={Object.keys(COUNTRIES)}
            selected={p.country ? [p.country] : []}
            onChange={(v) => { updateProfileDraft({ country: v[0] ?? '', city: '' }); setCityKey((k) => k + 1); }}
          />
        </FormSection>
        <FormSection title="City">
          <TextFieldCard key={`city-${cityKey}`} label="City" placeholder="City" value={p.city} onChange={(v) => updateProfileDraft({ city: v })} />
          {cities.length ? (
            <ChipGroup
              multiple={false}
              options={cities}
              selected={[p.city]}
              onChange={(v) => { updateProfileDraft({ city: v[0] ?? '' }); setCityKey((k) => k + 1); }}
            />
          ) : null}
        </FormSection>

        <FormSection title="Home district">
          <ChipGroup multiple={false} options={DISTRICTS} selected={p.district ? [p.district] : []} onChange={(v) => updateProfileDraft({ district: v[0] ?? '' })} />
        </FormSection>

        <FormSection title="Profession">
          <TextFieldCard key={`job-${jobKey}`} label="Profession" placeholder="Profession" value={p.profession} onChange={(v) => updateProfileDraft({ profession: v })} />
          <ChipGroup
            multiple={false}
            options={PROFESSIONS}
            selected={[p.profession]}
            onChange={(v) => { updateProfileDraft({ profession: v[0] ?? '' }); setJobKey((k) => k + 1); }}
          />
        </FormSection>

        <FormSection title="Skills">
          <ChipGroup options={SKILLS} selected={p.skills} onChange={(v) => updateProfileDraft({ skills: v })} />
        </FormSection>
        <FormSection title="I can help with">
          <ChipGroup options={OFFERS} selected={p.offers} onChange={(v) => updateProfileDraft({ offers: v })} />
        </FormSection>
        <FormSection title="I am looking for">
          <ChipGroup options={NEEDS} selected={p.needs} onChange={(v) => updateProfileDraft({ needs: v })} />
        </FormSection>
        <FormSection title="Languages">
          <ChipGroup options={LANGUAGES} selected={p.languages} onChange={(v) => updateProfileDraft({ languages: v })} />
        </FormSection>

        <FormSection title="Links" footer="Only members who can see your profile can see these links.">
          <LinkField linkKey="website" label="Website" placeholder="https://" value={p.website ?? ''} onCommit={(v) => updateProfileDraft({ website: v })} />
          <LinkField linkKey="linkedin" label="LinkedIn" placeholder="linkedin.com/in/your-name" value={p.linkedin ?? ''} onCommit={(v) => updateProfileDraft({ linkedin: v })} />
          <LinkField linkKey="facebook" label="Facebook" placeholder="facebook.com/your-name" value={p.facebook ?? ''} onCommit={(v) => updateProfileDraft({ facebook: v })} />
          <LinkField linkKey="instagram" label="Instagram" placeholder="@your-name" value={p.instagram ?? ''} onCommit={(v) => updateProfileDraft({ instagram: v })} />
          <LinkField
            linkKey="cv"
            label="CV link"
            placeholder="https://drive.google.com/..."
            value={p.cv ?? ''}
            helper="Paste a link to your CV on Google Drive, Dropbox or your own site. File upload is coming later."
            onCommit={(v) => updateProfileDraft({ cv: v })}
          />
        </FormSection>

        <FormSection title="Who can find you" footer="Only your city is shown, never your exact location.">
          <VisibilityPicker value={p.visibility} />
        </FormSection>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.three, gap: Spacing.four, paddingBottom: Spacing.six },
  photo: { alignItems: 'center', gap: Spacing.three },
  photoNote: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two,
    borderRadius: Radius.pill, borderCurve: 'continuous',
  },
});
