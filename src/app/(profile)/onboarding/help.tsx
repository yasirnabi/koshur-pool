import { ChipGroup } from '@/components/chip-group';
import { FormSection } from '@/components/form-section';
import { OnboardingStep } from '@/components/onboarding-step';
import { NEEDS, OFFERS } from '@/data/options';
import { updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function HelpStep() {
  const { offers, needs } = useProfileDraft();
  return (
    <OnboardingStep title="Give and get help" subtitle="Both are optional, but they make matches easier." skippable>
      <FormSection title="I can help with">
        <ChipGroup options={OFFERS} selected={offers} onChange={(v) => updateProfileDraft({ offers: v })} />
      </FormSection>
      <FormSection title="I'm looking for">
        <ChipGroup options={NEEDS} selected={needs} onChange={(v) => updateProfileDraft({ needs: v })} />
      </FormSection>
    </OnboardingStep>
  );
}
