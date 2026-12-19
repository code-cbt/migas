(function (global) {
  "use strict";

  var STORAGE_KEY = "smk_berita_v1";
  var ADMIN_KEY = "smk_admin_tambahan_v1";

  var DEFAULT_BERITA = [
    {
      id: "b-1",
      judul: "Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran Aktif",
      tanggal: "2026-06-01",
      penulis: "Admin Utama",
      foto: "./assets/hero-16x9.jpg",
      isi: "Pendaftaran siswa baru SMK Apapun dibuka secara daring dan luring melalui bagian TU & Humas."
    },
    {
      id: "b-2",
      judul: "Pelaksanaan Ujian Berbasis Komputer (/cbt/) Terjadwal",
      tanggal: "2026-06-05",
      penulis: "Waka Kurikulum",
      foto: "./assets/galeri-terbaru.jpg",
      isi: "Peserta ujian wajib membawa kartu ruang ujian yang memuat username dan password satu hari ujian."
    },
    {
      id: "b-3",
      judul: "Program Kerja Koperasi Ekstrakurikuler &amp; OSIS",
      tanggal: "2026-06-10",
      penulis: "Pembina OSIS",
      foto: "./assets/hero-16x9.jpg",
      isi: "Laporan stok dan laba/rugi koperasi siswa tersedia untuk pemantauan Pembina dan Waka Kesiswaan."
    }
  ];

  function readAll() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BERITA));
        return DEFAULT_BERITA.slice();
      }
      return JSON.parse(raw);
    } catch (e) {
      return DEFAULT_BERITA.slice();
    }
  }

  function saveAll(list) {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function getById(id) {
    var list = readAll();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0] || null;
  }

  function addBerita(payload) {
    var list = readAll();
    list.unshift({
      id: "b-" + Date.now(),
      judul: payload.judul,
      tanggal: payload.tanggal || new Date().toISOString().slice(0, 10),
      penulis: payload.penulis || "Admin",
      foto: payload.foto || "./assets/hero-16x9.jpg",
      isi: payload.isi
    });
    saveAll(list);
    return list;
  }

  function updateBerita(id, patch) {
    var list = readAll().map(function (item) {
      return item.id === id ? Object.assign({}, item, patch) : item;
    });
    saveAll(list);
    return list;
  }

  function deleteBerita(id) {
    var list = readAll().filter(function (item) {
      return item.id !== id;
    });
    saveAll(list);
    return list;
  }

  function addAdminTambahan(adminData) {
    var admins = JSON.parse(global.localStorage.getItem(ADMIN_KEY) || "[]");
    admins.push({
      username: adminData.username,
      scope: adminData.scope || "berita-ppdb",
      createdAt: new Date().toISOString()
    });
    global.localStorage.setItem(ADMIN_KEY, JSON.stringify(admins));
    return admins;
  }

  global.BeritaStore = {
    readAll: readAll,
    getById: getById,
    addBerita: addBerita,
    updateBerita: updateBerita,
    deleteBerita: deleteBerita,
    addAdminTambahan: addAdminTambahan
  };
})(window);