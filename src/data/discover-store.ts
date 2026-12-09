import { useSyncExternalStore } from 'react';

import { isBlocked, subscribeBlocks } from './blocks-store';
import { PEOPLE, type Person } from './mock';

// In-memory Discover filters, shared by the Discover screen and the filter sheet.
// Within one facet values are OR; across facets they are AND. Location is city level only.
export type Filters = {
  cities: string[];
  countries: string[];
  districts: string[];
  skills: string[];
  needs: string[];
};

export type FacetKey = keyof Filters;

export const EMPTY_FILTERS: Filters = { cities: [], countries: [], districts: [], skills: [], needs: [] };

type State = { filters: Filters; debugError: boolean };

let state: State = { filters: EMPTY_FILTERS, debugError: false };
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

// Blocking changes results without touching filters. Hand out a fresh filters object so
// screens (and memoised searches) re-run.
subscribeBlocks(() => set({ ...state, filters: { ...state.filters } }));

export const getDiscoverState = () => state;
export const setFilters = (filters: Filters) => set({ ...state, filters });
export const clearFilters = () => setFilters(EMPTY_FILTERS);
export const setDebugError = (debugError: boolean) => set({ ...state, debugError });

export function toggleFilter(key: FacetKey, value: string) {
  const cur = state.filters[key];
  setFilters({ ...state.filters, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] });
}

export function removeFilter(key: FacetKey, value: string) {
  setFilters({ ...state.filters, [key]: state.filters[key].filter((v) => v !== value) });
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useDiscoverState() {
  return useSyncExternalStore(subscribe, getDiscoverState, getDiscoverState);
}

export function countActiveFilters(f: Filters) {
  return Object.values(f).reduce((n, v) => n + v.length, 0);
}

/** People who may appear in search: hidden and blocked profiles never do. */
export const searchablePeople = (): Person[] => PEOPLE.filter((p) => p.visibility !== 'hidden' && !isBlocked(p.id));

/** Pure search + filter over searchable people. `skip` ignores one facet (used for map counts). */
export function searchPeople(query: string, f: Filters, skip?: FacetKey): Person[] {
  const q = query.trim().toLowerCase();
  const hit = (list: string[], v: string) => list.length === 0 || list.includes(v);
  return searchablePeople().filter((p) => {
    if (skip !== 'cities' && !hit(f.cities, p.city)) return false;
    if (skip !== 'countries' && !hit(f.countries, p.country)) return false;
    if (skip !== 'districts' && !hit(f.districts, p.district)) return false;
    if (skip !== 'skills' && f.skills.length && !f.skills.some((s) => p.skills.includes(s))) return false;
    if (skip !== 'needs' && f.needs.length && !f.needs.some((n) => p.needs.includes(n))) return false;
    if (!q) return true;
    return [p.name, p.profession, p.headline, p.city, p.country, p.district, ...p.skills, ...p.offers, ...p.needs]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });
}
