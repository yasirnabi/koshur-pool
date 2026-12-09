import * as WebBrowser from 'expo-web-browser';
import { Alert } from 'react-native';

// Profile links are user-typed, so untrusted. Only http/https URLs are ever stored or opened.
export type LinkKey = 'website' | 'linkedin' | 'facebook' | 'instagram' | 'cv';

export const LINK_KEYS: LinkKey[] = ['website', 'linkedin', 'facebook', 'instagram', 'cv'];

export type ProfileLinks = Partial<Record<LinkKey, string>>;

const HANDLE_HOSTS: Partial<Record<LinkKey, string>> = {
  instagram: 'instagram.com/',
  facebook: 'facebook.com/',
  linkedin: 'linkedin.com/in/',
};

/** True only for a parseable http/https URL with a dotted host and no spaces. */
export function isSafeHttpUrl(value: string | undefined): value is string {
  if (!value || /\s/.test(value)) return false;
  try {
    const u = new URL(value);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Cleans one typed link. Returns '' for empty input (clears the link),
 * a safe URL string, or null when the input is not a valid http/https link.
 */
export function normalizeLink(key: LinkKey, input: string): string | null {
  let v = input.trim();
  if (!v) return '';
  const handleHost = HANDLE_HOSTS[key];
  if (handleHost && /^@?[A-Za-z0-9._-]+$/.test(v)) v = `${handleHost}${v.replace(/^@/, '')}`;
  // Any other scheme (javascript:, data:, file:, mailto:) is rejected, not repaired.
  const scheme = v.match(/^([a-z][a-z0-9+.-]*):/i);
  if (scheme && !/^https?:\/\//i.test(v)) {
    // "example.com:8080" has a port, not a scheme.
    if (!/^[^/:]+\.[^/:]+:\d+/.test(v)) return null;
  }
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  return isSafeHttpUrl(v) ? v : null;
}

/** Re-validates right before opening. Never throws. */
export async function openLink(url: string | undefined) {
  if (!isSafeHttpUrl(url)) {
    Alert.alert("Couldn't open this link");
    return;
  }
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert("Couldn't open this link");
  }
}
