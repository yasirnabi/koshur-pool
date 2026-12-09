import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { OnboardingStep } from '@/components/onboarding-step';
import { TextFieldCard } from '@/components/text-field-card';
import { COUNTRIES } from '@/data/options';
import { getProfileDraft, updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function LocationStep() {
  const { city, country } = useProfileDraft();
  const cities = COUNTRIES[country] ?? [];
  // Bumped only when a chip fills the field; remounting per keystroke would drop focus.
  const [cityKey, setCityKey] = useState(0);
  return (
    <OnboardingStep
      title="Where do you live?"
      subtitle="City level only. We never ask for or show your exact location."
      canContinue={city.trim().length > 0 && country.length > 0}>
      <FormSection title="Country">
        <ChipGroup
          multiple={false}
          options={Object.keys(COUNTRIES)}
          selected={country ? [country] : []}
          onChange={(v) => { updateProfileDraft({ country: v[0] ?? '', city: '' }); setCityKey((k) => k + 1); }}
        />
      </FormSection>
      {country ? (
        <FormSection title="City">
          {/* key remounts the field only when a suggestion fills it */}
          <TextFieldCard key={cityKey} label="City" placeholder="City" value={getProfileDraft().city} onChange={(v) => updateProfileDraft({ city: v })} />
          <ChipGroup multiple={false} options={cities} selected={[city]} onChange={(v) => { updateProfileDraft({ city: v[0] ?? '' }); setCityKey((k) => k + 1); }} />
        </FormSection>
      ) : null}
    </OnboardingStep>
  );
}
