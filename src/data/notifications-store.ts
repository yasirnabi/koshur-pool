import type { SFSymbol } from 'expo-symbols';
import { useSyncExternalStore } from 'react';

// In-memory mock notifications. Replaced by a Supabase `notifications` table (RLS: own rows only).
// Titles are untrusted user content: render as plain text only.
export type NotificationTarget = 'connections' | 'groups' | null;

export type AppNotification = {
  id: string;
  icon: SFSymbol;
  title: string;
  at: number;
  read: boolean;
  target: NotificationTarget;
};

const MIN = 60_000;
const ago = (minutes: number) => Date.now() - minutes * MIN;

let items: readonly AppNotification[] = [
  { id: 'n1', icon: 'person.badge.plus', title: 'Bilal Khan sent you a connection request', at: ago(25), read: false, target: 'connections' },
  { id: 'n2', icon: 'person.crop.circle.badge.checkmark', title: 'Dr. Sana Mir accepted your request', at: ago(120), read: false, target: 'connections' },
  { id: 'n3', icon: 'bubble.left.and.bubble.right.fill', title: 'New post in Kashmiri in Riyadh', at: ago(60 * 5), read: false, target: 'groups' },
  { id: 'n4', icon: 'briefcase.fill', title: 'A new job matches your skills', at: ago(60 * 26), read: true, target: null },
  { id: 'n5', icon: 'checkmark.seal.fill', title: 'Your profile was verified', at: ago(60 * 24 * 3), read: true, target: null },
];
const listeners = new Set<() => void>();

function set(next: readonly AppNotification[]) {
  items = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const getItems = () => items;
const getUnread = () => items.reduce((n, i) => n + (i.read ? 0 : 1), 0);

export const useNotifications = () => useSyncExternalStore(subscribe, getItems, getItems);
export const useUnreadCount = () => useSyncExternalStore(subscribe, getUnread, getUnread);

export const markRead = (id: string) =>
  set(items.map((i) => (i.id === id && !i.read ? { ...i, read: true } : i)));
export const markAllRead = () => set(items.map((i) => (i.read ? i : { ...i, read: true })));

/** Compact relative time: now, 5m, 2h, 3d. */
export function relativeTime(at: number, now = Date.now()) {
  const m = Math.max(0, Math.floor((now - at) / MIN));
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}
