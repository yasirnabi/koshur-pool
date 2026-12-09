# Handoff: Koshur Pool (as of 2026-11-20)

## State
- Expo SDK 58 project runs in the iOS simulator. Dev server: `npx expo start`.
- Routes (`src/app/`): four native tabs, each its own Stack: `(home)/index`, `(discover)/discover` (native search bar), `(groups)/groups`, `(profile)/profile`. Each tab needs a unique URL, so only Home is `index`.
- Components: `src/components/screen.tsx`, `quick-card.tsx`; theme tokens in `src/constants/theme.ts` (placeholder accent #0A84FF, `Radius.card`).
- Supabase packages installed via `npm install` (npx expo install could not reach Expo's API from the sandbox). async-storage pinned to 2.2.0 per `node_modules/expo/bundledNativeModules.json`.
- `src/lib/supabase.ts` written. `.env.local` has the project URL; **`EXPO_PUBLIC_SUPABASE_ANON_KEY` is still empty** (Yasir must add it). The app throws a clear error until it is set.
- Supabase project URL: https://lsofcvtizjikdaxdmtxf.supabase.co

## Known issues
- `src/components/app-tabs.web.tsx(38,6)` TS error: came with the starter template, web only, not a target.
- `npx expo lint` has not run: no ESLint config; auto-configure was blocked by the sandbox network. Set up with `npx expo install eslint eslint-config-expo` on Yasir's machine, then run lint.
- `scripts/launchd/com.koshurpool.metro.plist` (auto-start dev server at login) is written but not installed; Yasir has to install it himself.

## Next
1. Yasir adds the anon key; restart dev server.
2. Write `supabase/schema.sql` (profiles, skills, profile_skills, groups, group_members, connection_requests; PostGIS city-level location; RLS on every table). Review with Yasir before he runs it.
3. Auth (phone OTP, Sign in with Apple), onboarding form, profile edit. See `docs/BACKLOG.md`.

## Decisions pending (Yasir)
Accent color/palette, dark-only vs system, Kashmiri/Urdu font, Supabase region.
