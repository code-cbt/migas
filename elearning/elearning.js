(function () {
  "use strict";

  var TABS_BY_ROLE = {
    admin: ["Ringkasan", "Akun & Peran", "Berita & PPDB", "Jadwal 5/6 Hari", "WA & Audit"],
    kepsek: ["Ringkasan", "Persetujuan", "Jadwal 5/6 Hari", "WA Massal", "Laporan"],
    waka: ["Jadwal Binaan", "Lintas Mapel", "Organisasi", "WA Target", "Laporan"],
    kajur: ["Bengkel/Lab", "Siswa Jurusan", "Jadwal", "Inventaris", "Laporan"],
    wali: ["Kelas Saya", "Absensi", "Nilai", "Ortu", "WA Kelas"],
    guru: ["Materi", "Tugas", "Nilai & CBT", "Absensi", "Laporan"],
    bk: ["Konseling", "Catatan Rahasia", "Panggilan Ortu", "Rekap", "Laporan"],
    pustaka: ["Katalog", "Peminjaman", "Pengembalian", "Denda", "Laporan"],
    tu: ["SPP Tagihan", "Pembayaran", "PPDB", "Keuangan", "WA TU"],
    siswa: ["Materi", "Tugas", "Nilai", "Jadwal", "Pengumuman"],
    ortu: ["Anak Saya", "Nilai & Absen", "SPP", "Chat Wali", "Pengumuman"],
    alumni: ["Profil Alumni", "Arsip Tugas", "Grup Angkatan", "Info Karir", "Pengumuman"],
    bkk: ["Lowongan", "Pelamar", "Mitra Industri", "Jadwal Tes", "Laporan"],
    osis: ["Struktur", "Program Kerja", "Vote OSIS", "Koperasi", "Pengumuman"]
  };

  var session = window.AuthService ? window.AuthService.getSession() : null;
  var params = new URLSearchParams(location.search);
  var activeRole = params.get("panel") || (session && session.panel) || "siswa";
  var tabs = TABS_BY_ROLE[activeRole] || TABS_BY_ROLE.siswa;
  var activeTab = tabs[0];

  function renderTabs() {
    var box = document.getElementById("roleTabs");
    document.getElementById("panelTitle").textContent = "Panel " + activeRole.toUpperCase() + " — SMK Apapun";
    document.getElementById("sessionInfo").textContent = session
      ? "Masuk sebagai " + session.username + " (" + session.label + ")"
      : "Mode pratinjau peran";

    box.innerHTML = tabs
      .map(function (t) {
        return "<button type='button' class='role-tab-btn" + (t === activeTab ? " is-active" : "") + "' data-t='" + t + "'>" + t + "</button>";
      })
      .join("");

    box.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeTab = btn.getAttribute("data-t");
        renderTabs();
        renderContent();
      });
    });
  }

  function renderContent() {
    var box = document.getElementById("panelContent");
    var q = (document.getElementById("filterSearch").value || "").toLowerCase();
    var kelas = document.getElementById("filterKelas").value;
    var tahun = document.getElementById("filterTahun").value;

    var rows = [
      { kode: "MOD-01", kelas: "X TJKT", judul: "Konfigurasi Jaringan & VLAN", status: "Aktif" },
      { kode: "MOD-02", kelas: "XI TP", judul: "Keselamatan Kerja Bengkel", status: "Terverifikasi" },
      { kode: "MOD-03", kelas: "XII OTKP", judul: "Administrasi Arsip Digital", status: "Dipublikasikan" }
    ].filter(function (r) {
      var matchKelas = !kelas || r.kelas === kelas;
      var matchQ = !q || r.judul.toLowerCase().indexOf(q) !== -1 || r.kode.toLowerCase().indexOf(q) !== -1;
      return matchKelas && matchQ;
    });

    box.innerHTML =
      "<h2 style='margin-top:0;'>" + activeTab + " (" + tahun + ")</h2>" +
      "<p style='color:var(--text-muted);'>Filter aktif: " + (kelas || "Semua Kelas") + " • Pencarian: " + (q || "-") + "</p>" +
      "<table class='data-table'><thead><tr><th>Kode</th><th>Kelas</th><th>Judul / Keterangan</th><th>Status</th></tr></thead><tbody>" +
      rows.map(function (r) {
        return "<tr><td>" + r.kode + "</td><td>" + r.kelas + "</td><td>" + r.judul + "</td><td>" + r.status + "</td></tr>";
      }).join("") +
      "</tbody></table>";
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderTabs();
    renderContent();

    ["filterSearch", "filterKelas", "filterTahun"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderContent);
      document.getElementById(id).addEventListener("change", renderContent);
    });

    document.getElementById("btnCetakPdf").addEventListener("click", function () {
      if (window.AuthService && session) {
        window.AuthService.writeAudit(session.username, "EXPORT_PDF", activeRole + ":" + activeTab);
      }
      window.print();
    });

    document.getElementById("btnLogout").addEventListener("click", function () {
      if (window.AuthService) window.AuthService.logout();
      window.CONFIG.navigate("pages/login.html");
    });
  });
})();