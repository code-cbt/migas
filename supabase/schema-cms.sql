create table if not exists public.school_identity (
  id int primary key default 1,
  school_name text not null default 'SMK Apapun',
  domain text not null default 'www.namaweb.sch.id',
  tagline text not null default 'Vokasi Siap Kerja',
  logo_url text not null default './assets/logo.png',
  updated_at timestamptz default now()
);

create table if not exists public.announcements (
  id text primary key,
  judul text not null,
  isi text not null,
  target_peran text not null default 'semua',
  pinned boolean default false,
  expires_at date,
  penulis text not null default 'Admin',
  created_at timestamptz default now()
);

insert into public.school_identity (id, school_name, domain, tagline, logo_url)
values (1, 'SMK Apapun', 'www.namaweb.sch.id', 'Vokasi Siap Kerja', './assets/logo.png')
on conflict (id) do nothing;

alter table public.school_identity enable row level security;
alter table public.announcements enable row level security;

create policy "publik_baca_identitas" on public.school_identity for select using (true);
create policy "auth_kelola_identitas" on public.school_identity for all using (auth.role() = 'authenticated');

create policy "publik_baca_pengumuman" on public.announcements for select using (true);
create policy "auth_kelola_pengumuman" on public.announcements for all using (auth.role() = 'authenticated');