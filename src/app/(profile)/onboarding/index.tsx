import { OnboardingStep } from '@/components/onboarding-step';

export default function Welcome() {
  return (
    <OnboardingStep
      icon="person.2.fill"
      wordmark
      title="Welcome to Koshur Pool"
      subtitle="Find Kashmiris anywhere by place, skill or need. A few quick questions set up your profile. You choose what others see."
      continueLabel="Get started"
    />
  );
}
