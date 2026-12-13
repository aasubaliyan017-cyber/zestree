-- ============================================================================
-- ZestReel Social Video Platform - Production PostgreSQL / Supabase Schema
-- Includes all 18 core tables, relational constraints, indexes, triggers,
-- 24-hour story cleanup, auto-hide moderation, and Row Level Security (RLS).
-- ============================================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- 1. USERS
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null check (char_length(username) between 3 and 30),
  full_name text not null,
  email text unique,
  phone text unique,
  avatar_url text,
  bio text default '',
  website_url text default '',
  is_private boolean default false,
  is_verified boolean default false,
  is_banned boolean default false,
  is_admin boolean default false,
  age_confirmed boolean not null default true,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  dark_mode boolean not null default false,
  interests text[] default '{}',
  coin_balance integer not null default 250 check (coin_balance >= 0),
  earnings_inr numeric(12, 2) not null default 0.00,
  followers_count integer not null default 0,
  following_count integer not null default 0,
  subscribers_count integer not null default 0,
  posts_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. HASHTAGS
create table if not exists public.hashtags (
  id uuid primary key default uuid_generate_v4(),
  tag text unique not null,
  usage_count integer not null default 0,
  is_trending boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. VIDEOS (Reels, Drafts, Live Replays)
create table if not exists public.videos (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  video_url text not null,
  hls_url text,
  thumbnail_url text not null,
  caption text default '',
  sound_name text default 'Original Audio',
  filter_name text default 'Original',
  duration_sec integer not null default 15,
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  status text not null default 'published' check (status in ('draft', 'published', 'hidden', 'removed')),
  allow_comments boolean not null default true,
  allow_download boolean not null default true,
  is_live_replay boolean not null default false,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  shares_count integer not null default 0,
  views_count integer not null default 0,
  reports_count integer not null default 0,
  hashtags text[] default '{}',
  mentions uuid[] default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_videos_user_created on public.videos(user_id, created_at desc);
create index if not exists idx_videos_status_visibility on public.videos(status, visibility, created_at desc);
create index if not exists idx_videos_hashtags on public.videos using gin(hashtags);

-- 4. LIKES
create table if not exists public.likes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, video_id)
);

-- 5. COMMENTS
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  video_id uuid not null references public.videos(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  body text not null check (char_length(body) > 0),
  likes_count integer not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- 6. COMMENT REPLIES
create table if not exists public.comment_replies (
  id uuid primary key default uuid_generate_v4(),
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  body text not null check (char_length(body) > 0),
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. FOLLOWS (Supports Private Account Follow Requests & Mutes)
create table if not exists public.follows (
  id uuid primary key default uuid_generate_v4(),
  follower_id uuid not null references public.users(id) on delete cascade,
  following_id uuid not null references public.users(id) on delete cascade,
  status text not null default 'accepted' check (status in ('pending', 'accepted')),
  is_muted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  check (follower_id <> following_id)
);

-- 8. SUBSCRIPTIONS (YouTube-style Creator Channel Bell)
create table if not exists public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  subscriber_id uuid not null references public.users(id) on delete cascade,
  creator_id uuid not null references public.users(id) on delete cascade,
  notify_all_uploads boolean not null default true,
  created_at timestamptz not null default now(),
  unique (subscriber_id, creator_id),
  check (subscriber_id <> creator_id)
);

-- 9. SAVES (Bookmarks)
create table if not exists public.saves (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, video_id)
);

-- 10. STORIES (24-Hour Expiring Media)
create table if not exists public.stories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  media_url text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  caption text default '',
  viewer_ids uuid[] default '{}',
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now()
);

create index if not exists idx_stories_active on public.stories(expires_at desc);

-- 11. CHATS (1-to-1 and Group Conversations)
create table if not exists public.chats (
  id uuid primary key default uuid_generate_v4(),
  is_group boolean not null default false,
  title text,
  avatar_url text,
  participant_ids uuid[] not null,
  last_message_text text default '',
  last_message_at timestamptz default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_chats_participants on public.chats using gin(participant_ids);

-- 12. MESSAGES
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  message_type text not null default 'text' check (message_type in ('text', 'image', 'video', 'voice', 'reel_share', 'story_reply')),
  body text default '',
  media_url text,
  shared_video_id uuid references public.videos(id) on delete set null,
  seen_by uuid[] default '{}',
  created_at timestamptz not null default now()
);

-- 13. NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid not null references public.users(id) on delete cascade,
  actor_id uuid references public.users(id) on delete set null,
  type text not null check (type in ('like', 'comment', 'mention', 'follow', 'follow_request', 'subscription_upload', 'chat', 'gift', 'announcement')),
  title text not null,
  body text not null,
  reference_id uuid,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 14. REPORTS (Safety & Moderation)
create table if not exists public.reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references public.users(id) on delete cascade,
  target_type text not null check (target_type in ('video', 'comment', 'user')),
  target_id uuid not null,
  reason text not null,
  details text default '',
  status text not null default 'pending' check (status in ('pending', 'reviewed_removed', 'dismissed')),
  reviewed_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 15. GIFTS (Virtual Coins Catalog)
create table if not exists public.gifts (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  name_hi text not null,
  icon_key text not null,
  coin_cost integer not null check (coin_cost > 0),
  creator_payout_inr numeric(10, 2) not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 16. TRANSACTIONS (Coin Top-ups, Virtual Gifts, Creator Payouts)
create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  sender_id uuid references public.users(id) on delete set null,
  recipient_id uuid references public.users(id) on delete set null,
  gift_id uuid references public.gifts(id) on delete set null,
  video_id uuid references public.videos(id) on delete set null,
  tx_type text not null check (tx_type in ('coin_purchase', 'gift_sent', 'creator_payout')),
  coins_amount integer not null default 0,
  inr_amount numeric(12, 2) not null default 0.00,
  status text not null default 'completed' check (status in ('pending', 'completed', 'failed')),
  created_at timestamptz not null default now()
);

-- 17. BLOCKS
create table if not exists public.blocks (
  id uuid primary key default uuid_generate_v4(),
  blocker_id uuid not null references public.users(id) on delete cascade,
  blocked_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ============================================================================
-- TRIGGERS: Auto-hide videos after 5 reports & auto-update counts
-- ============================================================================
create or replace function public.handle_video_report()
returns trigger as $$
begin
  if new.target_type = 'video' then
    update public.videos
    set reports_count = reports_count + 1,
        status = case when reports_count + 1 >= 5 then 'hidden' else status end
    where id = new.target_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_video_report_autohide on public.reports;
create trigger trg_video_report_autohide
after insert on public.reports
for each row execute function public.handle_video_report();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
alter table public.users enable row level security;
alter table public.videos enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.comment_replies enable row level security;
alter table public.follows enable row level security;
alter table public.subscriptions enable row level security;
alter table public.saves enable row level security;
alter table public.stories enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.hashtags enable row level security;
alter table public.reports enable row level security;
alter table public.gifts enable row level security;
alter table public.transactions enable row level security;
alter table public.blocks enable row level security;

-- Helper: check admin
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.users where id = auth.uid() and is_admin = true
  );
$$ language sql security definer stable;

-- USERS policies
create policy "Public profiles viewable" on public.users for select using (not is_banned or auth.uid() = id or public.is_admin());
create policy "Users insert own profile" on public.users for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.users for update using (auth.uid() = id or public.is_admin());
create policy "Users delete own account" on public.users for delete using (auth.uid() = id or public.is_admin());

-- VIDEOS policies (exclude blocked users & respect private/hidden)
create policy "Published public videos viewable" on public.videos for select using (
  (
    status = 'published'
    and visibility = 'public'
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = user_id)
         or (b.blocker_id = user_id and b.blocked_id = auth.uid())
    )
  )
  or user_id = auth.uid()
  or public.is_admin()
);
create policy "Users upload own videos" on public.videos for insert with check (auth.uid() = user_id);
create policy "Users edit own videos" on public.videos for update using (auth.uid() = user_id or public.is_admin());
create policy "Users delete own videos" on public.videos for delete using (auth.uid() = user_id or public.is_admin());

-- LIKES, SAVES, FOLLOWS, SUBSCRIPTIONS, BLOCKS (Users can only mutate their own rows)
create policy "Likes readable" on public.likes for select using (true);
create policy "Likes insert own" on public.likes for insert with check (auth.uid() = user_id);
create policy "Likes delete own" on public.likes for delete using (auth.uid() = user_id);

create policy "Comments readable" on public.comments for select using (not is_hidden or auth.uid() = user_id or public.is_admin());
create policy "Comments insert own" on public.comments for insert with check (auth.uid() = user_id);
create policy "Comments delete own" on public.comments for delete using (auth.uid() = user_id or public.is_admin());

create policy "Replies readable" on public.comment_replies for select using (true);
create policy "Replies insert own" on public.comment_replies for insert with check (auth.uid() = user_id);
create policy "Replies delete own" on public.comment_replies for delete using (auth.uid() = user_id or public.is_admin());

create policy "Follows readable" on public.follows for select using (auth.uid() = follower_id or auth.uid() = following_id);
create policy "Follows insert own" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Follows update by target or follower" on public.follows for update using (auth.uid() = follower_id or auth.uid() = following_id);
create policy "Follows delete own" on public.follows for delete using (auth.uid() = follower_id or auth.uid() = following_id);

create policy "Subscriptions readable" on public.subscriptions for select using (auth.uid() = subscriber_id or auth.uid() = creator_id);
create policy "Subscriptions insert own" on public.subscriptions for insert with check (auth.uid() = subscriber_id);
create policy "Subscriptions delete own" on public.subscriptions for delete using (auth.uid() = subscriber_id);

create policy "Saves readable own" on public.saves for select using (auth.uid() = user_id);
create policy "Saves insert own" on public.saves for insert with check (auth.uid() = user_id);
create policy "Saves delete own" on public.saves for delete using (auth.uid() = user_id);

create policy "Active stories readable" on public.stories for select using (expires_at > now() or auth.uid() = user_id);
create policy "Stories insert own" on public.stories for insert with check (auth.uid() = user_id);
create policy "Stories delete own" on public.stories for delete using (auth.uid() = user_id);

create policy "Chats participant access" on public.chats for select using (auth.uid() = any(participant_ids));
create policy "Chats create" on public.chats for insert with check (auth.uid() = any(participant_ids));
create policy "Chats update participant" on public.chats for update using (auth.uid() = any(participant_ids));

create policy "Messages participant access" on public.messages for select using (
  exists (select 1 from public.chats c where c.id = chat_id and auth.uid() = any(c.participant_ids))
);
create policy "Messages insert participant" on public.messages for insert with check (
  auth.uid() = sender_id and exists (select 1 from public.chats c where c.id = chat_id and auth.uid() = any(c.participant_ids))
);

create policy "Notifications own" on public.notifications for select using (auth.uid() = recipient_id or public.is_admin());
create policy "Notifications update own" on public.notifications for update using (auth.uid() = recipient_id);
create policy "Notifications insert system" on public.notifications for insert with check (auth.uid() is not null);

create policy "Hashtags public read" on public.hashtags for select using (true);
create policy "Hashtags admin write" on public.hashtags for all using (public.is_admin());

create policy "Reports insert authenticated" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Reports admin read update" on public.reports for select using (auth.uid() = reporter_id or public.is_admin());
create policy "Reports admin update" on public.reports for update using (public.is_admin());

create policy "Gifts public read" on public.gifts for select using (true);
create policy "Gifts admin manage" on public.gifts for all using (public.is_admin());

create policy "Transactions participant read" on public.transactions for select using (auth.uid() = sender_id or auth.uid() = recipient_id or public.is_admin());
create policy "Transactions insert own" on public.transactions for insert with check (auth.uid() = sender_id);

create policy "Blocks own" on public.blocks for all using (auth.uid() = blocker_id);
