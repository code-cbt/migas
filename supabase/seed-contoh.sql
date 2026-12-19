insert into public.admin_kontak (id, email, whatsapp, guest_archive_hours)
values (1, 'admin@namaweb.sch.id', '+6281234567890', 24)
on conflict (id) do nothing;

insert into public.users_peran (username, full_name, role) values
  ('admin.utama', 'Operator Utama SMK Apapun', 'admin'),
  ('kepsek', 'Drs. Hendra Wijaya', 'kepsek'),
  ('guru.budi', 'Budi Santoso, S.Kom', 'guru'),
  ('siswa.raka', 'Raka Pratama', 'siswa'),
  ('ortu.raka', 'Orang Tua Raka', 'ortu')
on conflict (username) do nothing;

insert into public.profil_guru_publik (nama, jabatan, pendidikan_terakhir, status_ppg, mata_pelajaran) values
  ('Drs. Hendra Wijaya', 'Kepala Sekolah', 'S2 Manajemen Pendidikan', 'Tersertifikasi', 'Manajemen'),
  ('Budi Santoso, S.Kom', 'Wali Kelas X TJKT', 'S1 Teknik Informatika', 'PPG Dalam Jabatan', 'TJKT');

insert into public.berita_galeri (tipe, judul, isi, foto_url, penulis) values
  ('berita', 'PPDB SMK Apapun Dibuka', 'Pendaftaran siswa baru tersedia online dan di TU.', './assets/hero-16x9.jpg', 'Admin Utama'),
  ('galeri_publik', 'Lomba Kompetensi Siswa', 'Dokumentasi prestasi siswa tingkat kabupaten.', './assets/galeri-terbaru.jpg', 'Waka Humas');