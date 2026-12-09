import { ChipGroup } from '@/components/chip-group';
import { OnboardingStep } from '@/components/onboarding-step';
import { LANGUAGES } from '@/data/options';
import { updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function LanguagesStep() {
  const { languages } = useProfileDraft();
  return (
    <OnboardingStep title="Languages you speak" canContinue={languages.length > 0}>
      <ChipGroup options={LANGUAGES} selected={languages} onChange={(v) => updateProfileDraft({ languages: v })} />
    </OnboardingStep>
  );
}
