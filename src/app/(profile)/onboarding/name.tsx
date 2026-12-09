import { OnboardingStep } from '@/components/onboarding-step';
import { TextFieldCard } from '@/components/text-field-card';
import { getProfileDraft, updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function NameStep() {
  const { name } = useProfileDraft();
  return (
    <OnboardingStep title="What's your name?" subtitle="Use the name people know you by." canContinue={name.trim().length > 1}>
      <TextFieldCard label="Full name" placeholder="Full name" value={getProfileDraft().name} onChange={(v) => updateProfileDraft({ name: v })} />
    </OnboardingStep>
  );
}
