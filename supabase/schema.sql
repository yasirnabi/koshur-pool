-- Koshur Pool: MVP schema (draft for review, NOT yet run)
-- Run in Supabase: SQL Editor -> New query -> paste -> Run.
-- Privacy: no phone/email stored here (they stay in auth.users). Location is city level only.

create extension if not exists postgis;
create extension if not exists pg_trgm;

-- ---------- helpers ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- profiles ----------
create table public.profiles (
  id                uuid primary key references auth.users(id) on delete cascade,
  display_name      text not null default '',
  avatar_url        text,
  headline          text check (char_length(headline) <= 120),
  bio               text check (char_length(bio) <= 600),
  profession        text,
  city              text,                       -- current city (city level only)
  country_code      char(2),                    -- ISO 3166-1 alpha-2
  city_location     geography(point, 4326),     -- city centre, never a street address
  home_district     text,                       -- district in Kashmir (e.g. Baramulla)
  offers            text[] not null default '{}',   -- "I can help with"
  needs             text[] not null default '{}',   -- "I'm looking for"
  languages         text[] not null default '{}',   -- e.g. {kashmiri,urdu,english}
  visibility        text not null default 'members' check (visibility in ('members','hidden')),
  verification      text not null default 'pending' check (verification in ('pending','verified','rejected')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index profiles_city_idx     on public.profiles (country_code, lower(city));
create index profiles_district_idx on public.profiles (lower(home_district));
create index profiles_geo_idx      on public.profiles using gist (city_location);
create index profiles_name_trgm    on public.profiles using gin (display_name gin_trgm_ops);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- auto-create an empty profile when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- skills ----------
create table public.skills (
  id    bigint generated always as identity primary key,
  name  text not null unique,
  slug  text not null unique
);
create table public.profile_skills (
  profile_id uuid   not null references public.profiles(id) on delete cascade,
  skill_id   bigint not null references public.skills(id)   on delete cascade,
  primary key (profile_id, skill_id)
);
create index profile_skills_skill_idx on public.profile_skills (skill_id);

-- ---------- groups ----------
create table public.groups (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 80),
  description  text check (char_length(description) <= 500),
  kind         text not null default 'interest' check (kind in ('city','profession','interest')),
  city         text,
  country_code char(2),
  is_private   boolean not null default false,
  created_by   uuid not null references public.profiles(id) on delete cascade,
  created_at   timestamptz not null default now()
);
create table public.group_members (
  group_id   uuid not null references public.groups(id)   on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role       text not null default 'member' check (role in ('member','admin')),
  joined_at  timestamptz not null default now(),
  primary key (group_id, profile_id)
);
create index group_members_profile_idx on public.group_members (profile_id);

-- creator becomes admin automatically
create or replace function public.add_group_creator()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.group_members (group_id, profile_id, role)
  values (new.id, new.created_by, 'admin');
  return new;
end $$;
create trigger group_creator_member after insert on public.groups
  for each row execute function public.add_group_creator();

-- ---------- connections ----------
create table public.connection_requests (
  id         uuid primary key default gen_random_uuid(),
  from_id    uuid not null references public.profiles(id) on delete cascade,
  to_id      uuid not null references public.profiles(id) on delete cascade,
  message    text check (char_length(message) <= 300),
  status     text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  check (from_id <> to_id),
  unique (from_id, to_id)
);

-- ---------- safety ----------
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('profile','group')),
  target_id   uuid not null,
  reason      text not null check (char_length(reason) between 3 and 500),
  created_at  timestamptz not null default now()
);

-- true if either user has blocked the other
create or replace function public.is_blocked(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.blocks
    where (blocker_id = a and blocked_id = b) or (blocker_id = b and blocked_id = a)
  )
$$;

-- ---------- row level security (default deny) ----------
alter table public.profiles            enable row level security;
alter table public.skills              enable row level security;
alter table public.profile_skills      enable row level security;
alter table public.groups              enable row level security;
alter table public.group_members       enable row level security;
alter table public.connection_requests enable row level security;
alter table public.blocks              enable row level security;
alter table public.reports             enable row level security;

-- profiles: signed-in members see verified, non-hidden profiles (and always their own); no blocked users
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid()
  or (verification = 'verified' and visibility = 'members' and not public.is_blocked(auth.uid(), id))
);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- members can edit their own details but never their own verification status
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_url, headline, bio, profession, city, country_code,
              city_location, home_district, offers, needs, languages, visibility)
  on public.profiles to authenticated;

-- skills: readable by members; managed by admins in the dashboard
create policy skills_select on public.skills for select to authenticated using (true);

-- profile_skills: visible when the profile is visible; edit only your own
create policy profile_skills_select on public.profile_skills for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = profile_id)
);
create policy profile_skills_insert on public.profile_skills for insert to authenticated
  with check (profile_id = auth.uid());
create policy profile_skills_delete on public.profile_skills for delete to authenticated
  using (profile_id = auth.uid());

-- helper functions avoid "infinite recursion in policy" between groups and group_members
create or replace function public.is_group_member(gid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members where group_id = gid and profile_id = auth.uid())
$$;
create or replace function public.is_group_admin(gid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.group_members
                 where group_id = gid and profile_id = auth.uid() and role = 'admin')
$$;
create or replace function public.group_is_public(gid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.groups where id = gid and not is_private)
$$;

-- groups: public groups are visible to members; private ones only to their members
create policy groups_select on public.groups for select to authenticated
  using (not is_private or public.is_group_member(id));
create policy groups_insert on public.groups for insert to authenticated
  with check (created_by = auth.uid());
create policy groups_update_admin on public.groups for update to authenticated
  using (public.is_group_admin(id));
create policy groups_delete_admin on public.groups for delete to authenticated
  using (public.is_group_admin(id));

-- group_members: see members of public groups and of your own groups; join public groups yourself; leave any time
create policy group_members_select on public.group_members for select to authenticated
  using (public.group_is_public(group_id) or public.is_group_member(group_id));
create policy group_members_join on public.group_members for insert to authenticated
  with check (profile_id = auth.uid() and role = 'member' and public.group_is_public(group_id));
create policy group_members_leave on public.group_members for delete to authenticated
  using (profile_id = auth.uid());

-- connection requests: only the two people involved can see them
create policy requests_select on public.connection_requests for select to authenticated
  using (from_id = auth.uid() or to_id = auth.uid());
create policy requests_insert on public.connection_requests for insert to authenticated
  with check (from_id = auth.uid() and status = 'pending' and not public.is_blocked(from_id, to_id));
create policy requests_respond on public.connection_requests for update to authenticated
  using (to_id = auth.uid()) with check (to_id = auth.uid() and status in ('accepted','declined'));
create policy requests_withdraw on public.connection_requests for delete to authenticated
  using (from_id = auth.uid());

-- blocks: private to the blocker
create policy blocks_select on public.blocks for select to authenticated using (blocker_id = auth.uid());
create policy blocks_insert on public.blocks for insert to authenticated with check (blocker_id = auth.uid());
create policy blocks_delete on public.blocks for delete to authenticated using (blocker_id = auth.uid());

-- reports: write-only for members; reviewed by admins in the dashboard
create policy reports_insert on public.reports for insert to authenticated with check (reporter_id = auth.uid());

-- ---------- discovery search ----------
-- security invoker: row level security above still applies to every result.
create or replace function public.search_profiles(
  q            text default null,   -- free text on name / headline / profession
  p_city       text default null,
  p_country    text default null,   -- ISO code
  p_district   text default null,   -- home district in Kashmir
  p_skill      text default null,   -- skill slug
  p_need       text default null,   -- matches offers (people who can help with it)
  p_limit      int  default 30,
  p_offset     int  default 0
)
returns setof public.profiles
language sql stable security invoker as $$
  select p.* from public.profiles p
  where p.id <> auth.uid()
    and (q is null or p.display_name ilike '%'||q||'%' or p.headline ilike '%'||q||'%' or p.profession ilike '%'||q||'%')
    and (p_city     is null or lower(p.city) = lower(p_city))
    and (p_country  is null or p.country_code = upper(p_country))
    and (p_district is null or lower(p.home_district) = lower(p_district))
    and (p_need     is null or lower(p_need) = any (select lower(x) from unnest(p.offers) x))
    and (p_skill    is null or exists (
          select 1 from public.profile_skills ps join public.skills s on s.id = ps.skill_id
          where ps.profile_id = p.id and s.slug = p_skill))
  order by p.display_name
  limit least(p_limit, 50) offset greatest(p_offset, 0)
$$;

-- ---------- starter skills ----------
insert into public.skills (name, slug) values
  ('UI/UX Design','ui-ux-design'),('Graphic Design','graphic-design'),('Software Development','software-development'),
  ('Mobile Development','mobile-development'),('Data & AI','data-ai'),('Marketing','marketing'),
  ('Medicine','medicine'),('Nursing','nursing'),('Engineering','engineering'),('Accounting & Finance','accounting-finance'),
  ('Law','law'),('Teaching','teaching'),('Photography','photography'),('Writing & Translation','writing-translation'),
  ('Handicrafts','handicrafts'),('Cooking & Catering','cooking-catering'),('Tourism & Hospitality','tourism-hospitality')
on conflict do nothing;
