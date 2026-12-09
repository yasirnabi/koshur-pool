import { ME } from '@/data/mock';
import { EMPTY_PROFILE, getProfileDraft, updateProfileDraft, useProfileDraft, type ProfileDraft } from '@/data/profile-store';

// The draft counts as empty until the user has a name (onboarding requires one).
export const isDraftEmpty = (d: ProfileDraft) => d.name.trim().length === 0;

// Mock fallback until the backend returns the real profile.
const ME_AS_DRAFT: ProfileDraft = {
  ...EMPTY_PROFILE,
  name: ME.name, city: ME.city, country: ME.country, district: ME.district, profession: ME.profession,
  skills: ME.skills, offers: ME.offers, needs: ME.needs,
  website: ME.website, linkedin: ME.linkedin, facebook: ME.facebook, instagram: ME.instagram, cv: ME.cv,
};

/** Profile to display: the draft, or the ME mock when the draft is empty. */
export function useProfileView() {
  const draft = useProfileDraft();
  const empty = isDraftEmpty(draft);
  return {
    // visibility stays live so Settings works before any edit
    profile: empty ? { ...ME_AS_DRAFT, visibility: draft.visibility } : draft,
    isMock: empty,
    verified: empty && ME.verified,
  };
}

/** Copies the mock into the draft so edits start from what the user sees. Call from an event handler. */
export function seedDraftFromMock() {
  if (isDraftEmpty(getProfileDraft())) updateProfileDraft(ME_AS_DRAFT);
}
