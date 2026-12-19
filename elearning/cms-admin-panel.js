(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCmsSection() {
    var cms = window.CmsSync;
    if (!cms) return;

    var host = document.getElementById("cmsRoleWorkspace");
    if (!host) {
      var main = document.querySelector("main.container");
      if (!main) return;
      host = document.createElement("section");
      host.id = "cmsRoleWorkspace";
      host.className = "card";
      host.style.marginTop = "16px";
      main.appendChild(host);
    }

    var id = cms.getIdentity();
    var allowId = cms.canEditIdentity();
    var allowNews = cms.canManageNews();
    var allowAnn = cms.canManageAnnouncements();

    if (!allowId && !allowNews && !allowAnn) {
      host.innerHTML =
        "<h2 style='margin-top:0;'>Pengumuman Aktif (" + escapeHtml(id.schoolName) + ")</h2>" +
        "<div id='cmsAnnouncementFeed' style='display:grid;gap:10px;'></div>";
      cms.applyToDom();
      return;
    }

    var html = "<h2 style='margin-top:0;'>Kelola Konten &amp; Identitas (Peran: " + escapeHtml(cms.getRole().toUpperCase()) + ")</h2>";
    html += "<div class='grid-2'>";

    if (allowId) {
      html +=
        "<form id='cmsIdForm' class='card' style='display:grid;gap:10px;'>" +
        "<h3 style='margin:0;'>Identitas Sekolah &amp; Logo</h3>" +
        "<input id='cmsSchoolName' type='text' required value='" + escapeHtml(id.schoolName) + "' placeholder='Nama Sekolah' style='min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;' />" +
        "<input id='cmsDomain' type='text' required value='" + escapeHtml(id.domain) + "' placeholder='Domain (www.namaweb.sch.id)' style='min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;' />" +
        "<label style='font-size:0.9rem;font-weight:600;'>Unggah Logo Baru (PNG/JPG)</label>" +
        "<input id='cmsLogoFile' type='file' accept='image/*' />" +
        "<button type='submit' class='btn btn-primary'>Simpan Identitas &amp; Logo</button>" +
        "</form>";
    }

    if (allowNews) {
      html +=
        "<form id='cmsNewsForm' class='card' style='display:grid;gap:10px;'>" +
        "<h3 style='margin:0;'>Tambah / Perbarui Berita</h3>" +
        "<input id='cmsNewsId' type='hidden' />" +
        "<input id='cmsNewsTitle' type='text' required placeholder='Judul Berita' style='min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;' />" +
        "<input id='cmsNewsPhoto' type='text' placeholder='Path/URL Foto (default: ./assets/hero-16x9.jpg)' style='min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;' />" +
        "<textarea id='cmsNewsBody' rows='3' required placeholder='Isi berita...' style='padding:8px 12px;border:1px solid var(--border);border-radius:10px;'></textarea>" +
        "<button type='submit' class='btn btn-primary'>Publikasikan Berita</button>" +
        "</form>";
    }

    html += "</div>";

    if (allowAnn) {
      html +=
        "<form id='cmsAnnForm' class='card' style='margin-top:14px;display:grid;gap:10px;'>" +
        "<h3 style='margin:0;'>Buat Pengumuman Terjadwal</h3>" +
        "<div class='filter-bar'>" +
        "<input id='cmsAnnTitle' type='text' required placeholder='Judul Pengumuman' style='flex:1;min-width:200px;' />" +
        "<select id='cmsAnnRole'><option value='semua'>Semua Peran</option><option value='siswa'>Siswa</option><option value='ortu'>Orang Tua</option><option value='guru'>Guru</option></select>" +
        "<input id='cmsAnnExp' type='date' />" +
        "<label><input id='cmsAnnPin' type='checkbox' checked /> Pin</label>" +
        "</div>" +
        "<input id='cmsAnnBody' type='text' required placeholder='Isi pengumuman singkat...' style='min-height:44px;padding:8px 12px;border:1px solid var(--border);border-radius:10px;' />" +
        "<button type='submit' class='btn btn-secondary'>Kirim Pengumuman</button>" +
        "</form>";
    }

    html += "<div style='margin-top:14px;'><h3>Pengumuman Aktif</h3><div id='cmsAnnouncementFeed' style='display:grid;gap:8px;'></div></div>";

    if (allowNews) {
      var newsList = cms.getNews();
      html +=
        "<div style='margin-top:14px;'><h3>Daftar Berita (Edit / Hapus)</h3><table class='data-table'><thead><tr><th>Tanggal</th><th>Judul</th><th>Aksi</th></tr></thead><tbody>" +
        newsList.map(function (n) {
          return (
            "<tr><td>" + escapeHtml(n.tanggal) + "</td><td>" + escapeHtml(n.judul) + "</td><td style='display:flex;gap:6px;'>" +
            "<button type='button' class='btn-mini' data-edit-news='" + escapeHtml(n.id) + "'>Edit</button>" +
            "<button type='button' class='btn-mini' data-del-news='" + escapeHtml(n.id) + "'>Hapus</button>" +
            "</td></tr>"
          );
        }).join("") +
        "</tbody></table></div>";
    }

    host.innerHTML = html;

    var idForm = document.getElementById("cmsIdForm");
    if (idForm) {
      idForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        var fileInput = document.getElementById("cmsLogoFile");
        var logoSrc = id.logoSrc;
        if (fileInput && fileInput.files && fileInput.files[0]) {
          logoSrc = await cms.fileToDataUrl(fileInput.files[0]);
        }
        var res = cms.saveIdentity({
          schoolName: document.getElementById("cmsSchoolName").value.trim(),
          domain: document.getElementById("cmsDomain").value.trim(),
          logoSrc: logoSrc
        });
        alert(res.ok ? "Identitas & logo diperbarui di semua panel." : res.message);
        renderCmsSection();
      });
    }

    var newsForm = document.getElementById("cmsNewsForm");
    if (newsForm) {
      newsForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var res = cms.saveNewsItem({
          id: document.getElementById("cmsNewsId").value || undefined,
          judul: document.getElementById("cmsNewsTitle").value.trim(),
          foto: document.getElementById("cmsNewsPhoto").value.trim() || "./assets/hero-16x9.jpg",
          isi: document.getElementById("cmsNewsBody").value.trim()
        });
        alert(res.ok ? "Berita tersimpan dan tersinkron." : res.message);
        newsForm.reset();
        renderCmsSection();
      });
    }

    var annForm = document.getElementById("cmsAnnForm");
    if (annForm) {
      annForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var res = cms.saveAnnouncement({
          judul: document.getElementById("cmsAnnTitle").value.trim(),
          targetPeran: document.getElementById("cmsAnnRole").value,
          expiresAt: document.getElementById("cmsAnnExp").value,
          pinned: document.getElementById("cmsAnnPin").checked,
          isi: document.getElementById("cmsAnnBody").value.trim()
        });
        alert(res.ok ? "Pengumuman dipublikasikan." : res.message);
        annForm.reset();
        renderCmsSection();
      });
    }

    host.querySelectorAll("[data-edit-news]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = cms.getNews().find(function (x) { return x.id === btn.getAttribute("data-edit-news"); });
        if (!target) return;
        document.getElementById("cmsNewsId").value = target.id;
        document.getElementById("cmsNewsTitle").value = target.judul;
        document.getElementById("cmsNewsPhoto").value = target.foto || "";
        document.getElementById("cmsNewsBody").value = target.isi || "";
      });
    });

    host.querySelectorAll("[data-del-news]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cms.deleteNewsItem(btn.getAttribute("data-del-news"));
        renderCmsSection();
      });
    });

    cms.applyToDom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderCmsSection);
  } else {
    renderCmsSection();
  }
})();