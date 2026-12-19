# Sistem Sekolah 5 Peran + E-Learning + CBT + 2 APK Chat (V10.0)

Paket aplikasi web dan mobile untuk **SMK Apapun** (`www.namaweb.sch.id`) menggunakan **satu repositori GitHub Pages**, **dua proyek Supabase terpisah** (Web/E-Learning & Chat vs. CBT), serta **dua aplikasi Android khusus chat** (`Chat Sekolah` dan `Admin Chat`).

## Ringkasan Arsitektur
- **Tema Terkunci:** Mode terang (`#F2F4F7`), kartu putih, header navy (`#0B2F5B`), tombol minimal `44px`.
- **Navigasi Publik:** 5 tab utama (*Beranda*, *Belajar*, *Komunikasi*, *Organisasi*, *Profil*); di HP hanya bottom nav.
- **CBT Terpisah:** Di subfolder `/cbt/` (bukan subdomain), mendukung anti-bentrok 1–3 detik, kartu QR, susulan, klausul 30 menit, cetak 4 blok, dan ulangan harian.
- **Chat Web & 2 APK:**
  - Web Chat: floating 56px navy di kanan bawah (24px), panel kontak 380px, tamu langsung ke Admin.
  - APK 1 (`com.smkapapun.chatsekolah`): membuka `/chat-app/` (grup sesuai peran, suara/video/grup, tamu ditolak ke web).
  - APK 2 (`com.smkapapun.adminchat`): membuka `/admin-chat/` (semua grup, teruskan + log, antrean offline, arsip otomatis tamu 1x24 jam).
- **Routing Fleksibel:** Semua tautan relatif (`./`, `../`) + `js/config.js` otomatis mendeteksi `github.io` vs. domain kustom.

## Daftar File Inti
- Root: `.nojekyll`, `CNAME.example`, `config.json`, `index.html`, `tutorial.txt`, `prompt-full.txt`
- Modul: `js/`, `css/`, `pages/`, `elearning/`, `cbt/`, `chat-app/`, `admin-chat/`
- APK: `chat-sekolah-apk/`, `admin-chat-apk/`
- Database: `supabase/*.sql`