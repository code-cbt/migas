-- Proyek Supabase #1: Web, E-Learning & Organisasi (SMK Apapun)
create extension if not exists "pgcrypto";

create table if not exists public.users_peran (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  full_name text not null,
  role text not null check (role in (
    'admin','kepsek','waka','kajur','wali','guru','bk',
    'pustaka','tu','siswa','ortu','alumni','bkk','osis','tamu'
  )),
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.kelas_jurusan (
  id uuid primary key default gen_random_uuid(),
  kode_kelas text unique not null,
  jurusan text not null,
  tingkat int not null,
  wali_user_id uuid references public.users_peran(id)
);

create table if not exists public.profil_guru_publik (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users_peran(id) on delete cascade,
  nama text not null,
  jabatan text not null,
  pendidikan_terakhir text not null,
  status_ppg text not null,
  mata_pelajaran text not null
);

create table if not exists public.berita_galeri (
  id uuid primary key default gen_random_uuid(),
  tipe text not null check (tipe in ('berita','galeri_publik')),
  judul text not null,
  isi text,
  foto_url text,
  penulis text not null,
  published_at timestamptz default now()
);

create table if not exists public.osis_eskul_vote (
  id uuid primary key default gen_random_uuid(),
  periode text not null,
  kategori text not null check (kategori in ('osis','eskul','koperasi')),
  kandidat text not null,
  suara int default 0,
  disahkan_pembina boolean default false,
  laporan_json jsonb default '{}'::jsonb
);

create table if not exists public.ppdb (
  id uuid primary key default gen_random_uuid(),
  kode_daftar text unique not null,
  nama_calon text not null,
  jurusan_pilihan text not null,
  kontak_wali text not null,
  status text default 'Menunggu Verifikasi',
  created_at timestamptz default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  target text not null,
  created_at timestamptz default now()
);

alter table public.users_peran enable row level security;
alter table public.profil_guru_publik enable row level security;
alter table public.berita_galeri enable row level security;
alter table public.audit_log enable row level security;

create policy "publik_baca_guru_aman" on public.profil_guru_publik for select using (true);
create policy "publik_baca_berita_galeri" on public.berita_galeri for select using (true);
create policy "admin_kelola_berita" on public.berita_galeri for all using (auth.role() = 'authenticated');
create policy "audit_insert_auth" on public.audit_log for insert with check (auth.role() = 'authenticated');