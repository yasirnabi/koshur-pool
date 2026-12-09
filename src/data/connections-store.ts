import { useSyncExternalStore } from 'react';

import { getBlockedIds, subscribeBlocks } from './blocks-store';
import { PEOPLE, type Person } from './mock';

// In-memory connection state per person id. Replaced by connection_requests in Supabase
// (RLS: only the two people on a row can read or change it).
// 'incoming' = they asked to connect with me; 'requested' = I asked them.
export type ConnectionStatus = 'none' | 'incoming' | 'requested' | 'connected';

type State = Record<string, Exclude<ConnectionStatus, 'none'>>;

// Seeded so every state is visible in the simulator. Aamir ('1') stays available to Connect.
let state: State = {
  '2': 'connected',
  '3': 'incoming',
  '5': 'incoming',
  '6': 'incoming',
  '4': 'requested',
};
let debugError = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const without = (id: string): State => {
  const { [id]: _removed, ...rest } = state;
  return rest;
};

export const getConnectionStatus = (id: string): ConnectionStatus => state[id] ?? 'none';
export const getConnections = () => state;

export function requestConnection(id: string) {
  if (getConnectionStatus(id) === 'none') set({ ...state, [id]: 'requested' });
}

export function acceptRequest(id: string) {
  if (state[id] === 'incoming') set({ ...state, [id]: 'connected' });
}

/** Declines an incoming request, withdraws an outgoing one, or removes a connection. */
export function removeConnection(id: string) {
  if (id in state) set(without(id));
}
export const declineRequest = removeConnection;
export const withdrawRequest = removeConnection;

// Debug switch so the error state can be tested (mirrors the Discover filter sheet switch).
export const getConnectionsDebugError = () => debugError;
export function setConnectionsDebugError(v: boolean) {
  debugError = v;
  listeners.forEach((l) => l());
}

export function useConnectionStatus(id: string): ConnectionStatus {
  return useSyncExternalStore(subscribe, () => getConnectionStatus(id), () => getConnectionStatus(id));
}

export type ConnectionLists = { incoming: Person[]; outgoing: Person[]; connected: Person[] };

// Snapshot is cached per (state, blocked) pair so useSyncExternalStore stays stable.
let cache: { s: State; b: ReadonlySet<string>; v: ConnectionLists } | null = null;
function getLists(): ConnectionLists {
  const b = getBlockedIds();
  if (cache && cache.s === state && cache.b === b) return cache.v;
  const pick = (kind: ConnectionStatus) =>
    Object.keys(state)
      .filter((id) => state[id] === kind && !b.has(id))
      .map((id) => PEOPLE.find((p) => p.id === id))
      .filter((p): p is Person => !!p && p.visibility !== 'hidden');
  const v = { incoming: pick('incoming'), outgoing: pick('requested'), connected: pick('connected') };
  cache = { s: state, b, v };
  return v;
}

/** Visible people per list. Blocked and hidden people never appear. */
export function useConnectionLists(): ConnectionLists {
  const sub = (l: () => void) => {
    const a = subscribe(l);
    const c = subscribeBlocks(l);
    return () => {
      a();
      c();
    };
  };
  return useSyncExternalStore(sub, getLists, getLists);
}

export const usePendingCount = () => useConnectionLists().incoming.length;
export const useConnectionsDebugError = () =>
  useSyncExternalStore(subscribe, getConnectionsDebugError, getConnectionsDebugError);
