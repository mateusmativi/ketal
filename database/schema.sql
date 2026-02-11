-- Supabase / Postgres SQL
-- Timezone product rules:
-- day_key  = date(created_at in America/Sao_Paulo)
-- week_key = Monday-of-week (ISO) derived from created_at in America/Sao_Paulo

-- Enable UUID generator (Supabase usually already has this)
create extension if not exists pgcrypto;

-- =========
-- TEAMS
-- =========
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_teams_created_by on public.teams(created_by);

-- =========
-- TEAM MEMBERS
-- =========
create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  primary key (team_id, user_id)
);

create index if not exists idx_team_members_user_id on public.team_members(user_id);
create index if not exists idx_team_members_team_id on public.team_members(team_id);

-- =========
-- INVITES
-- =========
create table if not exists public.invites (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  email text,
  token text not null unique,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_by uuid not null references auth.users(id) on delete restrict,
  expires_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_invites_team_id on public.invites(team_id);
create index if not exists idx_invites_token on public.invites(token);

-- =========
-- POSTS
-- =========
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,

  caption text,

  created_at timestamptz not null default now(),

  -- Derived keys using America/Sao_Paulo (stored for fast queries + constraints)
  day_key date generated always as ((created_at at time zone 'America/Sao_Paulo')::date) stored,
  week_key date generated always as ((date_trunc('week', created_at at time zone 'America/Sao_Paulo'))::date) stored
);

-- 1 post/day/user/team
create unique index if not exists uq_posts_team_author_day
  on public.posts(team_id, author_id, day_key);

create index if not exists idx_posts_team_created_at
  on public.posts(team_id, created_at desc);

create index if not exists idx_posts_team_day_key
  on public.posts(team_id, day_key);

create index if not exists idx_posts_team_week_key
  on public.posts(team_id, week_key);

-- =========
-- POST IMAGES
-- =========
create table if not exists public.post_images (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,

  -- Supabase Storage path (e.g. "team/<team_id>/posts/<id>.png")
  path text not null,

  width int,
  height int,

  created_at timestamptz not null default now()
);

create index if not exists idx_post_images_post_id on public.post_images(post_id);

-- =========
-- COMMENTS (pins + threads)
-- =========
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),

  team_id uuid not null references public.teams(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,

  body text not null,

  -- For threads (replies). If null => top-level comment
  parent_comment_id uuid references public.comments(id) on delete cascade,

  -- Pin coordinates relative to image: 0..1
  pin_x numeric,
  pin_y numeric,

  created_at timestamptz not null default now(),
  day_key date generated always as ((created_at at time zone 'America/Sao_Paulo')::date) stored,
  week_key date generated always as ((date_trunc('week', created_at at time zone 'America/Sao_Paulo'))::date) stored,

  constraint chk_pin_x_range check (pin_x is null or (pin_x >= 0 and pin_x <= 1)),
  constraint chk_pin_y_range check (pin_y is null or (pin_y >= 0 and pin_y <= 1))
);

create index if not exists idx_comments_post_created_at
  on public.comments(post_id, created_at);

create index if not exists idx_comments_parent_comment_id
  on public.comments(parent_comment_id);

create index if not exists idx_comments_team_day_key
  on public.comments(team_id, day_key);

create index if not exists idx_comments_team_week_key
  on public.comments(team_id, week_key);

-- =========
-- STICKERS (custom reactions)
-- =========
create table if not exists public.stickers (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,

  name text not null,
  image_path text not null, -- storage path

  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_stickers_team_id on public.stickers(team_id);

-- =========
-- REACTIONS (sticker or emoji)
-- =========
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),

  team_id uuid not null references public.teams(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,

  sticker_id uuid references public.stickers(id) on delete set null,
  emoji text,

  created_at timestamptz not null default now(),
  day_key date generated always as ((created_at at time zone 'America/Sao_Paulo')::date) stored,
  week_key date generated always as ((date_trunc('week', created_at at time zone 'America/Sao_Paulo'))::date) stored,

  -- Require at least one of sticker_id or emoji
  constraint chk_reaction_payload check (sticker_id is not null or emoji is not null)
);

-- Optional: prevent user spamming the same sticker repeatedly on the same post
-- This allows multiple different stickers/emojis, but blocks exact repeats.
create unique index if not exists uq_reactions_post_user_sticker
  on public.reactions(post_id, user_id, sticker_id)
  where sticker_id is not null;

create unique index if not exists uq_reactions_post_user_emoji
  on public.reactions(post_id, user_id, emoji)
  where emoji is not null;

create index if not exists idx_reactions_post_created_at
  on public.reactions(post_id, created_at);

create index if not exists idx_reactions_team_week_key
  on public.reactions(team_id, week_key);

-- =========
-- ACTIVITY EVENTS (gamification base)
-- =========
create table if not exists public.activity_events (
  id uuid primary key default gen_random_uuid(),

  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,

  event_type text not null check (event_type in ('post','comment','reaction')),
  ref_id uuid not null, -- id of the referenced entity

  created_at timestamptz not null default now(),
  day_key date generated always as ((created_at at time zone 'America/Sao_Paulo')::date) stored,
  week_key date generated always as ((date_trunc('week', created_at at time zone 'America/Sao_Paulo'))::date) stored
);

create index if not exists idx_activity_events_team_user_day
  on public.activity_events(team_id, user_id, day_key);

create index if not exists idx_activity_events_team_week
  on public.activity_events(team_id, week_key);

create index if not exists idx_activity_events_team_day
  on public.activity_events(team_id, day_key);

-- (Optional) prevent duplicate event for same ref (useful if you create events in app code)
create unique index if not exists uq_activity_events_type_ref
  on public.activity_events(event_type, ref_id);
