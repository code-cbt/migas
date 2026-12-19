(function () {
  "use strict";

  var slides = [
    { src: "./assets/hero-16x9.jpg", caption: "Selamat Datang di SMK Apapun — Vokasi Siap Kerja" },
    { src: "./assets/galeri-terbaru.jpg", caption: "Prestasi Siswa & Kegiatan Praktik Bengkel" }
  ];
  var slideIndex = 0;
  var paused = false;

  var guruPublik = [
    { nama: "Drs. Hendra Wijaya", jabatan: "Kepala Sekolah", mapel: "Manajemen Pendidikan", ppg: "Tersertifikasi" },
    { nama: "Siti Rahmawati, S.Pd", jabatan: "Waka Kurikulum", mapel: "Matematika", ppg: "PPG Dalam Jabatan" },
    { nama: "Budi Santoso, S.Kom", jabatan: "Wali Kelas / Guru Mapel", mapel: "Jaringan Komputer", ppg: "Tersertifikasi" }
  ];

  function activateTab(tabName) {
    var panels = document.querySelectorAll(".tab-panel");
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== "tab-" + tabName;
    });
    document.querySelectorAll(".nav-btn[data-tab], .bottom-nav-btn[data-tab]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-tab") === tabName);
    });
  }

  function renderSlides() {
    var img = document.getElementById("heroSlideImg");
    var cap = document.getElementById("heroSlideCaption");
    var dots = document.getElementById("slideDots");
    if (!img || !cap || !dots) return;

    var cur = slides[slideIndex % slides.length];
    img.src = cur.src;
    cap.textContent = cur.caption;

    dots.innerHTML = "";
    slides.forEach(function (_, idx) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slide-dot" + (idx === slideIndex ? " is-active" : "");
      dot.setAttribute("aria-label", "Slide " + (idx + 1));
      dot.addEventListener("click", function () {
        slideIndex = idx;
        renderSlides();
      });
      dots.appendChild(dot);
    });
  }

  function renderBerita() {
    var box = document.getElementById("beritaList");
    if (!box || !window.BeritaStore) return;
    var items = window.BeritaStore.readAll().slice(0, 3);
    box.innerHTML = items
      .map(function (b) {
        return (
          '<article class="card">' +
          "<small style='color:var(--text-muted);'>" + b.tanggal + "</small>" +
          "<h3 style='margin:6px 0;'>" + b.judul + "</h3>" +
          "<a class='btn btn-secondary' href='./pages/berita-detail.html?id=" + encodeURIComponent(b.id) + "'>Baca Detail</a>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderGuruPublik() {
    var box = document.getElementById("guruPublikList");
    if (!box) return;
    box.innerHTML = guruPublik
      .map(function (g) {
        return (
          '<div class="card">' +
          "<strong>" + g.nama + "</strong>" +
          "<div style='color:var(--text-muted);font-size:0.9rem;'>" + g.jabatan + " • " + g.mapel + "</div>" +
          "<div style='font-size:0.85rem;margin-top:4px;'>Status: " + g.ppg + "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateTab(btn.getAttribute("data-tab"));
      });
    });

    var prev = document.getElementById("slidePrev");
    var next = document.getElementById("slideNext");
    var pauseBtn = document.getElementById("slidePause");
    if (prev) prev.addEventListener("click", function () { slideIndex = (slideIndex - 1 + slides.length) % slides.length; renderSlides(); });
    if (next) next.addEventListener("click", function () { slideIndex = (slideIndex + 1) % slides.length; renderSlides(); });
    if (pauseBtn) pauseBtn.addEventListener("click", function () {
      paused = !paused;
      pauseBtn.textContent = paused ? "Lanjut" : "Jeda";
    });

    setInterval(function () {
      if (!paused) {
        slideIndex = (slideIndex + 1) % slides.length;
        renderSlides();
      }
    }, 5000);

    renderSlides();
    renderBerita();
    renderGuruPublik();
  });
  window.addEventListener("smk:cms-updated", function () {
  renderBerita();
  renderSlides();
});
})();
