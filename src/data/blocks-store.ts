import { useSyncExternalStore } from 'react';

// In-memory blocks and reports. Replaced by `blocks` / `reports` tables in Supabase (RLS: own rows only).
let blocked: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

function set(next: ReadonlySet<string>) {
  blocked = next;
  listeners.forEach((l) => l());
}

export function subscribeBlocks(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export const getBlockedIds = () => blocked;
export const isBlocked = (id: string) => blocked.has(id);
export const blockPerson = (id: string) => set(new Set(blocked).add(id));
export function unblockPerson(id: string) {
  const next = new Set(blocked);
  next.delete(id);
  set(next);
}

export function useIsBlocked(id: string) {
  return useSyncExternalStore(subscribeBlocks, () => isBlocked(id), () => isBlocked(id));
}

/** Reactive set of blocked ids. */
export const useBlockedIds = () => useSyncExternalStore(subscribeBlocks, getBlockedIds, getBlockedIds);

export const REPORT_REASONS = ['Spam', 'Harassment', 'Fake profile', 'Inappropriate content', 'Other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export type Report = { personId: string; reason: ReportReason; note: string; at: number };
const reports: Report[] = [];

// TODO(supabase): insert into `reports`; moderators review in the admin panel.
export function submitReport(personId: string, reason: ReportReason, note: string) {
  reports.push({ personId, reason, note: note.trim(), at: Date.now() });
}
