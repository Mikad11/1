-- PostgreSQL schema for a multilingual social visual platform.
create extension if not exists "uuid-ossp";

create table users (
  id uuid primary key default uuid_generate_v4(),
  username varchar(32) not null unique,
  email varchar(255) not null unique,
  password_hash text not null,
  full_name varchar(120),
  bio text,
  avatar_url text,
  preferred_locale varchar(5) not null default 'en',
  timezone varchar(100) default 'UTC',
  is_verified boolean not null default false,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table follows (
  follower_id uuid not null references users(id) on delete cascade,
  following_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);

create table posts (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references users(id) on delete cascade,
  type varchar(20) not null check (type in ('text','image','video','carousel')),
  caption text,
  language varchar(5) not null default 'en',
  visibility varchar(20) not null default 'public' check (visibility in ('public','followers','private')),
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table reels (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references users(id) on delete cascade,
  description text,
  audio_title varchar(200),
  language varchar(5) not null default 'en',
  ai_labels jsonb not null default '[]'::jsonb,
  moderation_state varchar(20) not null default 'pending' check (moderation_state in ('pending','approved','blocked')),
  created_at timestamptz not null default now()
);

create table stories (
  id uuid primary key default uuid_generate_v4(),
  author_id uuid not null references users(id) on delete cascade,
  caption text,
  sticker_payload jsonb not null default '[]'::jsonb,
  music_track jsonb,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table media_assets (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references users(id) on delete cascade,
  post_id uuid references posts(id) on delete cascade,
  reel_id uuid references reels(id) on delete cascade,
  story_id uuid references stories(id) on delete cascade,
  media_type varchar(20) not null check (media_type in ('image','video','audio')),
  url text not null,
  thumbnail_url text,
  width int,
  height int,
  duration_seconds numeric(8,2),
  metadata jsonb not null default '{}'::jsonb,
  processing_status varchar(20) not null default 'uploaded' check (processing_status in ('uploaded','queued','processing','ready','failed')),
  processed_url text,
  created_at timestamptz not null default now(),
  constraint chk_media_assets_single_target check (
    (case when post_id is null then 0 else 1 end) +
    (case when reel_id is null then 0 else 1 end) +
    (case when story_id is null then 0 else 1 end) <= 1
  )
);

create table comments (
  id uuid primary key default uuid_generate_v4(),
  post_id uuid references posts(id) on delete cascade,
  reel_id uuid references reels(id) on delete cascade,
  author_id uuid not null references users(id) on delete cascade,
  parent_comment_id uuid references comments(id) on delete cascade,
  body text not null,
  language varchar(5) not null default 'en',
  ai_suggested_reply text,
  created_at timestamptz not null default now(),
  constraint chk_comments_single_target check (
    (case when post_id is null then 0 else 1 end) +
    (case when reel_id is null then 0 else 1 end) = 1
  )
);

create table reactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  target_type varchar(20) not null check (target_type in ('post','reel','comment','story')),
  target_id uuid not null,
  kind varchar(20) not null check (kind in ('like','save','share')),
  created_at timestamptz not null default now(),
  unique (user_id, target_type, target_id, kind)
);

create table hashtags (
  id uuid primary key default uuid_generate_v4(),
  tag varchar(120) not null unique,
  usage_count bigint not null default 0,
  created_at timestamptz not null default now()
);

create table post_hashtags (
  post_id uuid not null references posts(id) on delete cascade,
  hashtag_id uuid not null references hashtags(id) on delete cascade,
  primary key (post_id, hashtag_id)
);

create table chats (
  id uuid primary key default uuid_generate_v4(),
  is_group boolean not null default false,
  title varchar(120),
  created_at timestamptz not null default now()
);

create table chat_members (
  chat_id uuid not null references chats(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role varchar(20) not null default 'member' check (role in ('owner','admin','member')),
  joined_at timestamptz not null default now(),
  primary key (chat_id, user_id)
);

create table messages (
  id uuid primary key default uuid_generate_v4(),
  chat_id uuid not null references chats(id) on delete cascade,
  sender_id uuid not null references users(id) on delete cascade,
  message_type varchar(20) not null check (message_type in ('text','image','video','audio','call_event')),
  body text,
  media_url text,
  translated_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  type varchar(30) not null check (type in ('like','comment','follow','message','incoming_call')),
  actor_id uuid references users(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table media_jobs (
  id uuid primary key default uuid_generate_v4(),
  media_asset_id uuid not null references media_assets(id) on delete cascade,
  job_type varchar(30) not null check (job_type in ('transcode','thumbnail','moderation_scan','audio_extract')),
  status varchar(20) not null default 'queued' check (status in ('queued','running','done','failed')),
  attempts int not null default 0,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table moderation_reports (
  id uuid primary key default uuid_generate_v4(),
  reporter_id uuid not null references users(id) on delete cascade,
  target_type varchar(20) not null check (target_type in ('post','reel','story','comment','user')),
  target_id uuid not null,
  reason varchar(200) not null,
  details text,
  status varchar(20) not null default 'open' check (status in ('open','in_review','resolved','rejected')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table privacy_actions (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid not null references users(id) on delete cascade,
  target_user_id uuid not null references users(id) on delete cascade,
  action_type varchar(20) not null check (action_type in ('block','mute','report')),
  created_at timestamptz not null default now(),
  unique (actor_id, target_user_id, action_type)
);

create table ai_jobs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete set null,
  job_type varchar(40) not null check (job_type in ('caption_improve','video_enhance','translation','moderation','summary','smart_reply')),
  source_payload jsonb not null,
  result_payload jsonb,
  status varchar(20) not null default 'queued' check (status in ('queued','running','done','failed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table supported_locales (
  code varchar(5) primary key,
  native_name varchar(100) not null,
  direction varchar(3) not null check (direction in ('ltr','rtl')),
  is_active boolean not null default true
);

insert into supported_locales(code, native_name, direction) values
('ar','العربية','rtl'),('en','English','ltr'),('fr','Français','ltr'),('de','Deutsch','ltr'),('es','Español','ltr'),
('it','Italiano','ltr'),('pt','Português','ltr'),('tr','Türkçe','ltr'),('ru','Русский','ltr'),('uk','Українська','ltr'),
('fa','فارسی','rtl'),('ur','اردو','rtl'),('hi','हिन्दी','ltr'),('bn','বাংলা','ltr'),('zh','中文','ltr'),
('ja','日本語','ltr'),('ko','한국어','ltr'),('id','Bahasa Indonesia','ltr'),('ms','Bahasa Melayu','ltr'),('th','ไทย','ltr'),
('vi','Tiếng Việt','ltr'),('nl','Nederlands','ltr'),('sv','Svenska','ltr'),('pl','Polski','ltr'),('ro','Română','ltr'),
('he','עברית','rtl'),('cs','Čeština','ltr'),('da','Dansk','ltr'),('no','Norsk','ltr'),('fi','Suomi','ltr');

create index idx_posts_author_created on posts(author_id, created_at desc);
create index idx_reels_author_created on reels(author_id, created_at desc);
create index idx_stories_author_expires on stories(author_id, expires_at desc);
create index idx_messages_chat_created on messages(chat_id, created_at desc);
create index idx_notifications_user_read on notifications(user_id, is_read, created_at desc);
create index idx_comments_post_created on comments(post_id, created_at desc);
create index idx_comments_reel_created on comments(reel_id, created_at desc);
create index idx_reactions_target_kind on reactions(target_type, target_id, kind);
create index idx_media_assets_owner_created on media_assets(owner_id, created_at desc);
create index idx_media_assets_processing_status on media_assets(processing_status, created_at desc);
create index idx_media_jobs_asset_status on media_jobs(media_asset_id, status, created_at desc);
