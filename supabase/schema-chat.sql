-- Proyek Supabase #1: Chat Web, APK1 & APK2 (Relay Antrean Sementara)
create table if not exists public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  nama_grup text not null,
  jenis_grup text not null check (jenis_grup in (
    'Grup Kelas Siswa','Grup Ortu Kelas','Grup Guru','Grup Sekolah','Grup OSIS/Eskul'
  )),
  kelas_kode text,
  created_at timestamptz default now()
);

create table if not exists public.chat_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid references public.chat_groups(id) on delete cascade,
  username text not null,
  role text not null
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_key text not null,
  sender text not null,
  sender_role text not null,
  is_guest boolean default false,
  target_admin text,
  body_text text not null,
  status_centang text default 'terkirim',
  forwarded_to text,
  forwarded_note text,
  delivered_and_purged boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.chat_tamu_arsip (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null,
  target_admin text not null,
  chat_date date not null,
  archived_at timestamptz default now(),
  message_count int default 0,
  snapshot_json jsonb not null default '[]'::jsonb,
  restored_at timestamptz
);

create table if not exists public.admin_kontak (
  id int primary key default 1,
  email text not null default 'admin@namaweb.sch.id',
  whatsapp text not null default '+6281234567890',
  guest_archive_hours int not null default 24 check (guest_archive_hours in (12,24,48))
);

create table if not exists public.admin_tokens (
  id uuid primary key default gen_random_uuid(),
  admin_username text not null,
  fcm_token text not null,
  is_online boolean default false,
  last_seen timestamptz default now()
);

alter table public.chat_messages enable row level security;
alter table public.chat_tamu_arsip enable row level security;
create policy "chat_auth_read_write" on public.chat_messages for all using (auth.role() = 'authenticated');
create policy "arsip_admin_only" on public.chat_tamu_arsip for all using (auth.role() = 'authenticated');