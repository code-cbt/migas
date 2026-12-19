-- Proyek Supabase #1: Modul E-Learning, Akademik & SPP
create table if not exists public.jadwal_pelajaran (
  id uuid primary key default gen_random_uuid(),
  mode_hari int not null check (mode_hari in (5,6)),
  hari text not null,
  kelas_kode text not null,
  mapel text not null,
  guru_nama text not null,
  lintas_mapel_approved boolean default false,
  tahun_ajaran text not null default '2026/2027'
);

create table if not exists public.materi_tugas_nilai (
  id uuid primary key default gen_random_uuid(),
  kelas_kode text not null,
  mapel text not null,
  judul text not null,
  tipe text not null check (tipe in ('materi','tugas','nilai','absensi')),
  nis_siswa text,
  nilai numeric(5,2),
  status_absen text,
  created_at timestamptz default now()
);

create table if not exists public.spp_tagihan (
  id uuid primary key default gen_random_uuid(),
  nis text not null,
  nama_siswa text not null,
  kelas_kode text not null,
  periode_bulan text not null,
  nominal bigint not null,
  status text not null default 'Belum Lunas' check (status in ('Belum Lunas','Lunas')),
  updated_at timestamptz default now()
);

create table if not exists public.alumni_arsip (
  id uuid primary key default gen_random_uuid(),
  nis text unique not null,
  nama text not null,
  tahun_lulus int not null,
  grup_angkatan text not null,
  tugas_diarsipkan boolean default true
);

alter table public.spp_tagihan enable row level security;
create policy "tu_dan_ortu_baca_spp" on public.spp_tagihan for select using (auth.role() = 'authenticated');