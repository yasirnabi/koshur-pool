import { useSyncExternalStore } from 'react';

import { PEOPLE, GROUPS, type Group, type Person } from './mock';

// In-memory groups, memberships and posts. Replaced by `groups`, `group_members` and `group_posts`
// in Supabase (RLS: private group posts/members readable by members only; owner can edit/delete).
// All names, descriptions and post text are untrusted user content: render as plain text only.
export const ME_ID = 'me';

export type GroupKind = Group['kind'];
export type GroupPrivacy = 'public' | 'private';
export type Membership = 'none' | 'requested' | 'member' | 'owner';

export type GroupItem = Group & {
  privacy: GroupPrivacy;
  city?: string;
  ownerId: string;
  /** Members other than me (ids from PEOPLE). Count shown = memberIds-independent base + me. */
  baseMembers: number;
  memberIds: string[];
};

export type Post = { id: string; groupId: string; authorId: string; text: string; at: number };

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const now = Date.now();

// Seed extras per mock group. Hidden/blocked people are filtered when read, not here.
const SEED: Record<string, Pick<GroupItem, 'privacy' | 'city' | 'ownerId' | 'memberIds'>> = {
  g1: { privacy: 'public', city: 'Riyadh', ownerId: '5', memberIds: ['1', '5', '9'] },
  g2: { privacy: 'public', ownerId: '1', memberIds: ['1', '7', '10'] },
  g3: { privacy: 'public', city: 'Dubai', ownerId: '8', memberIds: ['3', '8'] },
  g4: { privacy: 'private', ownerId: '2', memberIds: ['2', '10'] },
  g5: { privacy: 'public', ownerId: '4', memberIds: ['4', '7'] },
  g6: { privacy: 'public', city: 'Toronto', ownerId: '2', memberIds: ['2', '10'] },
};

const seedGroups: GroupItem[] = GROUPS.map((g) => {
  const s = SEED[g.id] ?? { privacy: 'public' as const, ownerId: '1', memberIds: [] };
  return { ...g, ...s, baseMembers: g.members };
});

const seedPosts: Post[] = [
  { id: 'p1', groupId: 'g1', authorId: '5', text: 'Friday meetup at the park after Asr. Families welcome, bring tea!', at: now - 2 * HOUR },
  { id: 'p2', groupId: 'g1', authorId: '1', text: 'Anyone know a good Kashmiri tailor near Olaya? Jazakallah.', at: now - 9 * HOUR },
  { id: 'p3', groupId: 'g1', authorId: '9', text: 'Posted by a hidden profile, should never show.', at: now - 10 * HOUR },
  { id: 'p4', groupId: 'g1', authorId: '1', text: 'Looking for a flatmate in Al Malaz from next month.', at: now - 2 * DAY },
  { id: 'p5', groupId: 'g2', authorId: '7', text: 'Sharing my Dal Lake series for feedback. Honest critique please.', at: now - 5 * HOUR },
  { id: 'p6', groupId: 'g3', authorId: '8', text: 'We are hiring a junior marketer in Dubai. DM me.', at: now - 1 * DAY },
  { id: 'p7', groupId: 'g4', authorId: '2', text: 'NEET PG prep thread: share resources here.', at: now - 3 * DAY },
];

type State = {
  groups: GroupItem[];
  /** Group id -> my status. Seeded: Kashmiris in Riyadh joined. */
  membership: Record<string, Exclude<Membership, 'none'>>;
  posts: Post[];
  debugError: boolean;
};

let state: State = { groups: seedGroups, membership: { g1: 'member' }, posts: seedPosts, debugError: false };
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribeGroups(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export const getGroupsState = () => state;
export const useGroupsState = () => useSyncExternalStore(subscribeGroups, getGroupsState, getGroupsState);

export const getMembership = (s: State, id: string): Membership => s.membership[id] ?? 'none';
export const isMember = (m: Membership) => m === 'member' || m === 'owner';
export const memberCount = (s: State, g: GroupItem) => g.baseMembers + (isMember(getMembership(s, g.id)) ? 1 : 0);

export const isIn = (s: State, id: string) => isMember(getMembership(s, id));

/** Join a public group, or send a request to a private one. */
export function joinGroup(id: string) {
  const g = state.groups.find((x) => x.id === id);
  if (!g || getMembership(state, id) !== 'none') return;
  set({ membership: { ...state.membership, [id]: g.privacy === 'private' ? 'requested' : 'member' } });
}

/** Leave a group, or cancel a pending request. The owner cannot leave (mock rule). */
export function leaveGroup(id: string) {
  if (getMembership(state, id) === 'owner') return;
  const { [id]: _removed, ...rest } = state.membership;
  set({ membership: rest });
}

export type NewGroup = { name: string; description: string; kind: GroupKind; city: string; privacy: GroupPrivacy };

export const nameTaken = (name: string) =>
  state.groups.some((g) => g.name.trim().toLowerCase() === name.trim().toLowerCase());

export function createGroup(input: NewGroup): GroupItem {
  const g: GroupItem = {
    id: `g${Date.now()}`,
    name: input.name.trim(),
    description: input.description.trim(),
    kind: input.kind,
    members: 0,
    privacy: input.privacy,
    city: input.city.trim() || undefined,
    ownerId: ME_ID,
    baseMembers: 0,
    memberIds: [],
  };
  set({ groups: [g, ...state.groups], membership: { ...state.membership, [g.id]: 'owner' } });
  return g;
}

export function addPost(groupId: string, text: string) {
  const t = text.trim();
  if (!t || !isIn(state, groupId)) return;
  const post: Post = { id: `p${Date.now()}`, groupId, authorId: ME_ID, text: t, at: Date.now() };
  set({ posts: [post, ...state.posts] });
}

export function setGroupsDebugError(v: boolean) {
  set({ debugError: v });
}

export const KIND_LABEL: Record<GroupKind, string> = { city: 'City', profession: 'Profession', interest: 'Interest' };

/** Visible members preview: never me, hidden or blocked people. City level only is rendered by the UI. */
export function visibleMembers(g: GroupItem, blocked: ReadonlySet<string>): Person[] {
  return g.memberIds
    .filter((id) => !blocked.has(id))
    .map((id) => PEOPLE.find((p) => p.id === id))
    .filter((p): p is Person => !!p && p.visibility !== 'hidden');
}

/** Posts for a group, newest first, without blocked or hidden authors. */
export function visiblePosts(s: State, groupId: string, blocked: ReadonlySet<string>): Post[] {
  return s.posts
    .filter((p) => p.groupId === groupId && !blocked.has(p.authorId))
    .filter((p) => p.authorId === ME_ID || PEOPLE.find((x) => x.id === p.authorId)?.visibility !== 'hidden')
    .sort((a, b) => b.at - a.at);
}

export function relativeTime(at: number, nowMs = Date.now()): string {
  const d = Math.max(0, nowMs - at);
  if (d < MIN) return 'Just now';
  if (d < HOUR) return `${Math.floor(d / MIN)}m ago`;
  if (d < DAY) return `${Math.floor(d / HOUR)}h ago`;
  return `${Math.floor(d / DAY)}d ago`;
}
