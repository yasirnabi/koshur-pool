import { ChipGroup } from '@/components/chip-group';
import { OnboardingStep } from '@/components/onboarding-step';
import { SKILLS } from '@/data/options';
import { updateProfileDraft, useProfileDraft } from '@/data/profile-store';

export default function SkillsStep() {
  const { skills } = useProfileDraft();
  return (
    <OnboardingStep title="Your skills" subtitle="Pick all that apply." canContinue={skills.length > 0}>
      <ChipGroup options={SKILLS} selected={skills} onChange={(v) => updateProfileDraft({ skills: v })} />
    </OnboardingStep>
  );
}
