(function (global) {
  "use strict";

  var KEY_IDENTITY = "smk_cms_identity_v1";
  var KEY_NEWS = "smk_berita_v1";
  var KEY_ANNOUNCEMENTS = "smk_announcements_v1";
  var KEY_ADMINS = "smk_admin_tambahan_v1";

  var DEFAULT_IDENTITY = {
    id: 1,
    schoolName: "SMK Apapun",
    domain: "www.namaweb.sch.id",
    tagline: "Vokasi Siap Kerja • Mode Terang Terkunci",
    logoSrc: "./assets/logo.png",
    updatedAt: null
  };

  var DEFAULT_ANNOUNCEMENTS = [
    {
      id: "ann-1",
      judul: "Persiapan Ujian CBT & Kartu Ruang",
      isi: "Peserta wajib cek kartu ruang tanpa huruf O/I sebelum hari H.",
      targetPeran: "semua",
      pinned: true,
      expiresAt: "2026-12-31",
      penulis: "Waka Kurikulum"
    }
  ];

  function getSession() {
    try {
      return JSON.parse(global.localStorage.getItem("smk_session_v1") || "null");
    } catch (e) {
      return null;
    }
  }

  function getRole() {
    var s = getSession();
    return (s && s.role) || "tamu";
  }

  function canEditIdentity() {
    return getRole() === "admin";
  }

  function canManageNews() {
    var r = getRole();
    return r === "admin" || r === "admin_terbatas" || r === "kepsek" || r === "humas";
  }

  function canManageAnnouncements() {
    var r = getRole();
    return ["admin", "kepsek", "waka", "tu", "wali", "guru"].indexOf(r) !== -1;
  }

  function resolveAssetUrl(src) {
    if (!src) return (global.CONFIG ? global.CONFIG.resolveUrl("assets/logo.png") : "./assets/logo.png");
    if (/^(data:|https?:\/\/)/i.test(src)) return src;
    var clean = String(src).replace(/^(\.\/|\.\.\/)+/, "");
    return global.CONFIG ? global.CONFIG.resolveUrl(clean) : "./" + clean;
  }

  function getIdentity() {
    try {
      var raw = global.localStorage.getItem(KEY_IDENTITY);
      var base = (global.APP_CONFIG && global.APP_CONFIG.schoolName)
        ? Object.assign({}, DEFAULT_IDENTITY, {
            schoolName: global.APP_CONFIG.schoolName,
            domain: global.APP_CONFIG.domain || DEFAULT_IDENTITY.domain
          })
        : DEFAULT_IDENTITY;
      return raw ? Object.assign({}, base, JSON.parse(raw)) : base;
    } catch (e) {
      return DEFAULT_IDENTITY;
    }
  }

  function saveIdentity(patch) {
    if (!canEditIdentity()) {
      return { ok: false, message: "Hanya Admin Utama yang boleh mengubah logo dan nama sekolah." };
    }
    var next = Object.assign({}, getIdentity(), patch, { id: 1, updatedAt: new Date().toISOString() });
    global.localStorage.setItem(KEY_IDENTITY, JSON.stringify(next));
    audit("UPDATE_IDENTITY", next.schoolName);
    syncSupabase("school_identity", next);
    applyToDom();
    return { ok: true, data: next };
  }

  function getNews() {
    if (global.BeritaStore && typeof global.BeritaStore.readAll === "function") {
      return global.BeritaStore.readAll();
    }
    try {
      return JSON.parse(global.localStorage.getItem(KEY_NEWS) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveNewsItem(item) {
    if (!canManageNews()) {
      return { ok: false, message: "Peran Anda tidak berhak menambah/mengubah berita." };
    }
    var list = getNews();
    var sess = getSession();
    var actor = (sess && sess.username) || getRole();
    var record = {
      id: item.id || "b-" + Date.now(),
      judul: item.judul,
      tanggal: item.tanggal || new Date().toISOString().slice(0, 10),
      penulis: item.penulis || actor,
      foto: item.foto || "./assets/hero-16x9.jpg",
      isi: item.isi
    };
    var idx = list.findIndex(function (x) { return x.id === record.id; });
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    global.localStorage.setItem(KEY_NEWS, JSON.stringify(list));
    audit(idx >= 0 ? "UPDATE_NEWS" : "CREATE_NEWS", record.judul);
    syncSupabase("berita_galeri", {
      tipe: "berita",
      judul: record.judul,
      isi: record.isi,
      foto_url: record.foto,
      penulis: record.penulis
    });
    applyToDom();
    return { ok: true, data: list };
  }

  function deleteNewsItem(id) {
    if (!canManageNews()) {
      return { ok: false, message: "Peran Anda tidak berhak menghapus berita." };
    }
    var list = getNews().filter(function (x) { return x.id !== id; });
    global.localStorage.setItem(KEY_NEWS, JSON.stringify(list));
    audit("DELETE_NEWS", id);
    applyToDom();
    return { ok: true, data: list };
  }

  function getAnnouncements() {
    try {
      var raw = global.localStorage.getItem(KEY_ANNOUNCEMENTS);
      if (!raw) {
        global.localStorage.setItem(KEY_ANNOUNCEMENTS, JSON.stringify(DEFAULT_ANNOUNCEMENTS));
        return DEFAULT_ANNOUNCEMENTS.slice();
      }
      var today = new Date().toISOString().slice(0, 10);
      return JSON.parse(raw).filter(function (a) {
        return !a.expiresAt || a.expiresAt >= today;
      });
    } catch (e) {
      return DEFAULT_ANNOUNCEMENTS.slice();
    }
  }

  function saveAnnouncement(item) {
    if (!canManageAnnouncements()) {
      return { ok: false, message: "Peran Anda tidak berhak mempublikasikan pengumuman." };
    }
    var list = getAnnouncements();
    var sess = getSession();
    var record = {
      id: item.id || "ann-" + Date.now(),
      judul: item.judul,
      isi: item.isi,
      targetPeran: item.targetPeran || "semua",
      pinned: Boolean(item.pinned),
      expiresAt: item.expiresAt || "",
      penulis: (sess && sess.username) || getRole()
    };
    list.unshift(record);
    global.localStorage.setItem(KEY_ANNOUNCEMENTS, JSON.stringify(list));
    audit("CREATE_ANNOUNCEMENT", record.judul);
    syncSupabase("announcements", record);
    applyToDom();
    return { ok: true, data: list };
  }

  function audit(action, target) {
    var s = getSession();
    var actor = (s && s.username) || getRole();
    if (global.AuthService && typeof global.AuthService.writeAudit === "function") {
      global.AuthService.writeAudit(actor, action, target);
    }
  }

  function getSupabaseWebConfig() {
    var cfg = (global.APP_CONFIG && global.APP_CONFIG.supabaseWeb) || {};
    if (!cfg.url || !cfg.anonKey || cfg.url.indexOf("WEB_PROJECT_REF") !== -1) return null;
    return cfg;
  }

  function syncSupabase(table, payload) {
    var cfg = getSupabaseWebConfig();
    if (!cfg) return;
    fetch(cfg.url.replace(/\/+$/, "") + "/rest/v1/" + table, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": cfg.anonKey,
        "Authorization": "Bearer " + cfg.anonKey,
        "Prefer": "resolution=merge-duplicates"
      },
      body: JSON.stringify(payload)
    }).catch(function () {});
  }

  function pullFromSupabase() {
    var cfg = getSupabaseWebConfig();
    if (!cfg) return;
    var headers = {
      "apikey": cfg.anonKey,
      "Authorization": "Bearer " + cfg.anonKey
    };

    fetch(cfg.url.replace(/\/+$/, "") + "/rest/v1/school_identity?id=eq.1&select=*", { headers: headers })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (rows && rows[0]) {
          var row = rows[0];
          var merged = Object.assign({}, getIdentity(), {
            schoolName: row.school_name || getIdentity().schoolName,
            domain: row.domain || getIdentity().domain,
            tagline: row.tagline || getIdentity().tagline,
            logoSrc: row.logo_url || getIdentity().logoSrc,
            updatedAt: row.updated_at || new Date().toISOString()
          });
          global.localStorage.setItem(KEY_IDENTITY, JSON.stringify(merged));
          applyToDom();
        }
      })
      .catch(function () {});

    fetch(cfg.url.replace(/\/+$/, "") + "/rest/v1/announcements?select=*&order=pinned.desc", { headers: headers })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (rows && rows.length) {
          var mapped = rows.map(function (a) {
            return {
              id: a.id,
              judul: a.judul,
              isi: a.isi,
              targetPeran: a.target_peran || "semua",
              pinned: Boolean(a.pinned),
              expiresAt: a.expires_at || "",
              penulis: a.penulis || "Admin"
            };
          });
          global.localStorage.setItem(KEY_ANNOUNCEMENTS, JSON.stringify(mapped));
          applyToDom();
        }
      })
      .catch(function () {});
  }

  function applyToDom() {
    var id = getIdentity();
    var logoUrl = resolveAssetUrl(id.logoSrc);

    document.querySelectorAll("img.brand-logo").forEach(function (img) {
      img.src = logoUrl;
      img.alt = "Logo " + id.schoolName;
    });
    document.querySelectorAll(".brand-title").forEach(function (el) {
      if (el.id !== "panelTitle") el.textContent = id.schoolName;
    });
    document.querySelectorAll(".brand-sub").forEach(function (el) {
      if (el.id === "sessionInfo") return;
      el.textContent = id.domain;
    });
    if (document.title && document.title.indexOf("SMK Apapun") !== -1) {
      document.title = document.title.replace("SMK Apapun", id.schoolName);
    }

    var annContainer = document.getElementById("cmsAnnouncementFeed");
    if (annContainer) {
      var role = getRole();
      var items = getAnnouncements()
        .filter(function (a) { return a.targetPeran === "semua" || a.targetPeran === role || role === "admin"; })
        .sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });

      annContainer.innerHTML = items.map(function (a) {
        return (
          "<div class='card' style='border-left:4px solid var(--navy);'>" +
          (a.pinned ? "<strong>[PIN]</strong> " : "") +
          "<strong>" + a.judul + "</strong>" +
          "<p style='margin:4px 0 0;color:var(--text-muted);'>" + a.isi + "</p>" +
          "<small style='color:var(--text-muted);'>Target: " + a.targetPeran + " • " + a.penulis + (a.expiresAt ? " • Exp: " + a.expiresAt : "") + "</small>" +
          "</div>"
        );
      }).join("") || "<p style='color:var(--text-muted);'>Belum ada pengumuman aktif.</p>";
    }

    global.dispatchEvent(new CustomEvent("smk:cms-updated", { detail: { identity: id } }));
  }

  function fileToDataUrl(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  global.CmsSync = {
    getRole: getRole,
    canEditIdentity: canEditIdentity,
    canManageNews: canManageNews,
    canManageAnnouncements: canManageAnnouncements,
    getIdentity: getIdentity,
    saveIdentity: saveIdentity,
    getNews: getNews,
    saveNewsItem: saveNewsItem,
    deleteNewsItem: deleteNewsItem,
    getAnnouncements: getAnnouncements,
    saveAnnouncement: saveAnnouncement,
    applyToDom: applyToDom,
    pullFromSupabase: pullFromSupabase,
    fileToDataUrl: fileToDataUrl,
    getExtraAdmins: function () {
      try { return JSON.parse(global.localStorage.getItem(KEY_ADMINS) || "[]"); } catch (e) { return []; }
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyToDom();
      pullFromSupabase();
    });
  } else {
    applyToDom();
    pullFromSupabase();
  }
})(window);