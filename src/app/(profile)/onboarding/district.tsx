import { ChipGroup } from '@/components/chip-group';
import { OnboardingStep } from '@/components/onboarding-step';
import { DISTRICTS } from '@/data/options';
import { updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function DistrictStep() {
  const { district } = useProfileDraft();
  return (
    <OnboardingStep
      title="Where is home in Kashmir?"
      subtitle="Your district of origin helps you find people from home."
      canContinue={district.length > 0}>
      <ChipGroup multiple={false} options={DISTRICTS} selected={district ? [district] : []} onChange={(v) => updateProfileDraft({ district: v[0] ?? '' })} />
    </OnboardingStep>
  );
}
