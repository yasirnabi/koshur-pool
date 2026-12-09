import { useState } from 'react';

import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { OnboardingStep } from '@/components/onboarding-step';
import { TextFieldCard } from '@/components/text-field-card';
import { PROFESSIONS } from '@/data/options';
import { getProfileDraft, updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function ProfessionStep() {
  const { profession } = useProfileDraft();
  // Bumped only when a suggestion chip fills the field; remounting per keystroke would drop focus.
  const [fieldKey, setFieldKey] = useState(0);
  return (
    <OnboardingStep title="What do you do?" subtitle="Your job or field of study." canContinue={profession.trim().length > 0}>
      <TextFieldCard key={fieldKey} label="Profession" placeholder="Profession" value={getProfileDraft().profession} onChange={(v) => updateProfileDraft({ profession: v })} />
      <FormSection title="Suggestions">
        <ChipGroup multiple={false} options={PROFESSIONS} selected={[profession]} onChange={(v) => { updateProfileDraft({ profession: v[0] ?? '' }); setFieldKey((k) => k + 1); }} />
      </FormSection>
    </OnboardingStep>
  );
}
