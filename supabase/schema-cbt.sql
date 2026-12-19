-- Proyek Supabase #2 (TERPISAH): CBT Ujian 500+ Peserta
create table if not exists public.cbt_ruang_sesi (
  id uuid primary key default gen_random_uuid(),
  kode_ruang text not null,
  tanggal_ujian date not null,
  sesi text not null,
  kelas_kode text not null,
  jurusan text not null,
  tahun_ajaran text not null default '2026/2027',
  token text not null,
  is_susulan boolean default false
);

create table if not exists public.cbt_akun_harian (
  id uuid primary key default gen_random_uuid(),
  sesi_id uuid references public.cbt_ruang_sesi(id) on delete cascade,
  username text not null check (username !~ '[OI]'),
  password_hash text not null,
  qr_payload text not null,
  berlaku_tanggal date not null,
  status_login text default 'Belum Login' check (status_login in ('Belum Login','Login','Mengerjakan','Selesai'))
);

create table if not exists public.cbt_bank_soal (
  id uuid primary key default gen_random_uuid(),
  mapel text not null,
  tipe text not null check (tipe in ('pg','essay')),
  pertanyaan text not null,
  opsi_json jsonb,
  kunci_jawaban text
);

create table if not exists public.cbt_jawaban_peserta (
  id uuid primary key default gen_random_uuid(),
  akun_id uuid references public.cbt_akun_harian(id) on delete cascade,
  soal_id uuid references public.cbt_bank_soal(id) on delete cascade,
  jawaban text,
  pelanggaran_tab int default 0,
  selesai_30_menit boolean default false,
  updated_at timestamptz default now(),
  unique (akun_id, soal_id)
);

alter table public.cbt_akun_harian enable row level security;
alter table public.cbt_jawaban_peserta enable row level security;
create policy "cbt_auth_akses" on public.cbt_akun_harian for all using (auth.role() = 'authenticated');
create policy "cbt_jawaban_auth" on public.cbt_jawaban_peserta for all using (auth.role() = 'authenticated');