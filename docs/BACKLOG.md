# Koshur Pool: MVP Backlog

Stack: Expo SDK 58, Expo Router Native Tabs, @expo/ui, expo-glass-effect, expo-symbols, Supabase.

## Done
- [x] Expo project running in the iOS simulator
- [x] Native tab shell: Home, Discover, Groups, Profile
- [x] Home screen with quick cards
- [x] Discover native search bar (no results yet)
- [x] Supabase project created
- [x] Visual restyle: dark-first charcoal look (white pill primary buttons, soft-border cards, dot pagination + top-right Skip on onboarding, serif wordmark on welcome); tokens in `theme.ts`, `userInterfaceStyle` set to dark
- [x] Onboarding glow background: `src/components/glow-background.tsx` (layered radial/linear `experimental_backgroundImage` gradients, no packages), tokens `Glow` in `theme.ts`, content sits lower, last heading word uses `Glow.accent`. Onboarding always uses the dark look.
- [x] Home restyle (approved preview): onboarding glow at 20% (`GlowBackground opacity`), content from the top, serif italic wordmark via `Fonts.wordmark` token, highlighted wide blue Near me tile with Start here pill, native glass Search and Notifications toolbar buttons (bell badge = unread count)
- [x] Notifications screen (item 10, mock): `(home)/notifications.tsx`, store `notifications-store.ts`, tap marks read and routes to Connections/Groups, Mark all as read, empty state
- [x] Home style on Discover, Groups, Profile: 20% glow (dark mode), glass toolbar buttons incl. bell with unread badge (per-tab `*-notifications` re-exports), Search on Groups/Profile
- [ ] Wordmark font: GT Canon files pending from Yasir (.otf/.ttf); load via expo-font and set `Fonts.wordmark`
- [ ] Notifications: Supabase `notifications` table + RLS, push notifications, Settings > Notifications preferences
- [ ] Home: Search button opens Discover but does not focus the search bar; Discover can show a back arrow after navigate
- [ ] Restyle follow-up: Liquid Glass (`expo-glass-effect`) for floating elements, check light mode screens, Android status bar

## Sprint 1: Backend and accounts
- [ ] Add Supabase URL and anon key to `.env.local` (waiting on Yasir)
- [ ] Install Supabase client and connect
- [ ] Schema: profiles, skills, profile_skills, groups, group_members, connection_requests
- [ ] Row-level security and privacy rules (city-level location only)
- [ ] Auth: phone OTP and Sign in with Apple
- [x] Onboarding UI (mock data, in-memory draft): welcome, name, city/country, district, profession, skills, help/needs, languages, privacy, review
- [ ] Onboarding: photo step is a placeholder avatar; needs image picker (waiting on package approval)
- [ ] Onboarding: save draft to Supabase, auth gating, move `onboarding/` to a root Stack once auth lands
- [x] Edit Profile screen (mock, writes to profile-store draft) and Settings screen (visibility, Notifications and Guidelines as coming-soon rows, Sign out, Delete account with confirm alerts)
- [x] Profile view shows the draft, falls back to ME mock when empty
- [ ] Edit profile: photo picker (waiting on image picker approval)
- [ ] Real sign out and account deletion with the backend (TODO in `src/app/(profile)/settings.tsx`; Apple 5.1.1(v))
- [ ] Notifications and Community guidelines screens (placeholders in Settings)

## Sprint 2: Discovery
- [x] Search and filters (mock): name/profession/skill/city search plus filter sheet (country, city, district, skill, need), removable chips, result count, hidden profiles excluded
- [x] People results list and cards, with skeleton, empty (Clear filters) and error (Retry) states; debug switch in filter sheet simulates an error
- [x] Person screen (item 4, mock): verified/pending badge, Connect/Requested/Connected, Message (coming-soon alert), native overflow menu with Report (sheet `report.tsx`) and Block (confirm, Unblock state), hidden/not-found/loading states. Stores: `connections-store.ts`, `blocks-store.ts`
- [x] City-level map alternative: List/Map toggle, native city list grouped by country with counts (no map package)
- [x] Discover skill tabs (mock): All + skills pills under List/Map, synced with the filter sheet skill facet (`skill-tabs.tsx`)
- [ ] Real map view: needs expo-maps (package approval + dev build); keep city-level only
- [ ] Discover: swap mock `searchPeople` for Supabase query via TanStack Query; honor `visibility` in RLS

## Sprint 3: Community
- [x] Groups (item 6, mock): browse with native search bar and All/City/Profession/Interest segmented filter, My groups vs Discover, skeleton/empty/error states; group detail (Join/Leave with confirm, private groups with Request to join, member preview city-level, posts feed, Write a post sheet, report post, blocked/hidden people excluded); Create group sheet with validation; store `groups-store.ts`
- [ ] Groups: Supabase `groups`, `group_members`, `group_posts` + RLS (private group content members-only), owner transfer/delete, accept/decline join requests, edit/delete own posts, group reports need a `post_id` on `reports`
- [ ] Groups: member picker/full member list screen (detail shows first 4), Report from a member opened in the Groups tab still jumps to the Discover tab (same known issue as Profile)
- [x] Connection requests (item 5, mock): Connections screen (Profile tab card with pending badge, also on Home) with native segmented Requests / Sent / Connections, Accept/Decline, Withdraw and Remove with confirms, skeleton, empty and error states, toast feedback; store in `connections-store.ts`, in sync with Person screen
- [ ] Connection requests: Supabase `connection_requests` table + RLS, push notification on new request
- [ ] Report sheet opened from a person inside the Profile tab (`/member/[id]`) switches to the Discover tab; add a Profile-stack report route
- [ ] Basic chat (Supabase Realtime); Message button on Person screen currently shows a coming-soon alert
- [ ] Job and help posts
- [x] Profile links (mock): optional website, LinkedIn, Facebook, Instagram and CV link; Links section on Edit profile (normalised, http/https only) and pills on Profile and Person screens (in-app browser)
- [ ] Onboarding: optional "Add your links" step (kept out of the 11 steps for now)
- [ ] CV file upload: expo-document-picker + Supabase storage bucket with RLS (needs package and storage approval); today CV is a pasted link
- [ ] Supabase: link columns on profiles (website, facebook, linkedin, instagram, cv_url) with an http/https check constraint

## Sprint 4: Trust, safety, launch
- [ ] Admin approval panel for verification
- [ ] Report, block, delete account (report and block UI done on mock stores; needs Supabase `reports`/`blocks` tables + RLS, moderator review in admin panel; delete account pending)
- [ ] Push notifications
- [ ] Empty, loading and error states
- [ ] Sentry and PostHog
- [ ] Privacy policy
- [ ] TestFlight and Play beta, store submission via EAS

## Later
- [ ] Premium membership, promoted listings, freelance and artisan marketplace, paid mentorship, matrimony, events

## Open decisions
- Accent color / palette (placeholder blue now)
- Dark only or follow system (dark default via app.json, light still works)
- Kashmiri/Urdu font
- Supabase region
