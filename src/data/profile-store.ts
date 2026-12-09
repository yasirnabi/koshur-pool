import { useSyncExternalStore } from 'react';

// In-memory profile draft. Shared by onboarding and a later Edit Profile screen.
// Holds city-level location only. Never phone, email or exact location.
import type { ProfileLinks } from '@/lib/links';

export type Visibility = 'members' | 'hidden';

export type ProfileDraft = ProfileLinks & {
  name: string;
  city: string;
  country: string;
  district: string;
  profession: string;
  skills: string[];
  offers: string[];
  needs: string[];
  languages: string[];
  photoUri: string | null;
  visibility: Visibility;
};

export const EMPTY_PROFILE: ProfileDraft = {
  name: '', city: '', country: '', district: '', profession: '',
  skills: [], offers: [], needs: [], languages: [], photoUri: null, visibility: 'members',
};

let draft: ProfileDraft = EMPTY_PROFILE;
const listeners = new Set<() => void>();

export function getProfileDraft() {
  return draft;
}

export function updateProfileDraft(patch: Partial<ProfileDraft>) {
  draft = { ...draft, ...patch };
  listeners.forEach((l) => l());
}

export function resetProfileDraft() {
  draft = EMPTY_PROFILE;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useProfileDraft() {
  return useSyncExternalStore(subscribe, getProfileDraft, getProfileDraft);
}
