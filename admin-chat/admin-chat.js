(function (global) {
  "use strict";

  var ACTIVE_KEY = "smk_adm_active_chats_v1";
  var ARCHIVE_KEY = "smk_adm_guest_archive_v1";
  var SETTINGS_KEY = "smk_adm_settings_v1";
  var LOG_KEY = "smk_adm_forward_logs_v1";

  var DEFAULT_THREADS = [
    { id: "t-guest-1", category: "guest", isGuest: true, guestName: "Tamu #104", targetAdmin: "Admin 1", unread: true, queued: false, chatDate: "2026-12-18", lastMessageAt: Date.now() - 26 * 3600 * 1000, members: ["Tamu #104"], messages: [{ sender: "Tamu #104", text: "Permisi, jadwal daftar ulang kapan?" }] },
    { id: "t-ortu-1", category: "ortu", isGuest: false, guestName: "Ortu Ahmad (X TJKT)", targetAdmin: "TU", unread: false, queued: false, chatDate: "2026-12-19", lastMessageAt: Date.now() - 600000, members: ["Ortu Ahmad", "Wali X TJKT"], messages: [{ sender: "Ortu Ahmad", text: "Konfirmasi pembayaran SPP bulan ini." }] },
    { id: "g-all-kelas", category: "groups", isGuest: false, guestName: "Grup Kelas X TJKT", targetAdmin: "Guru Wali", unread: false, queued: false, chatDate: "2026-12-19", lastMessageAt: Date.now() - 300000, members: ["Siswa Raka", "Siswa Nisa", "Ortu Raka", "Guru Budi", "Kepsek"], messages: [{ sender: "Guru Budi", text: "Persiapan praktik jaringan." }] },
    { id: "t-q-1", category: "queue", isGuest: false, guestName: "Siswa Dika (Antrean)", targetAdmin: "Admin 2", unread: true, queued: true, chatDate: "2026-12-19", lastMessageAt: Date.now() - 120000, members: ["Siswa Dika"], messages: [{ sender: "Siswa Dika", text: "Pesan masuk saat admin offline." }] }
  ];

  function loadActive() {
    try {
      var raw = global.localStorage.getItem(ACTIVE_KEY);
      if (!raw) {
        global.localStorage.setItem(ACTIVE_KEY, JSON.stringify(DEFAULT_THREADS));
        return DEFAULT_THREADS.slice();
      }
      return JSON.parse(raw);
    } catch (e) {
      return DEFAULT_THREADS.slice();
    }
  }

  function saveActive(list) {
    global.localStorage.setItem(ACTIVE_KEY, JSON.stringify(list));
  }

  function getArchive() {
    try { return JSON.parse(global.localStorage.getItem(ARCHIVE_KEY) || "[]"); } catch (e) { return []; }
  }

  function saveArchive(list) {
    global.localStorage.setItem(ARCHIVE_KEY, JSON.stringify(list));
  }

  function getSettings() {
    var def = { email: "admin@namaweb.sch.id", whatsapp: "+6281234567890", archiveHours: 24 };
    try { return Object.assign({}, def, JSON.parse(global.localStorage.getItem(SETTINGS_KEY) || "{}")); } catch (e) { return def; }
  }

  function saveSettings(cfg) {
    global.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg));
  }

  function runAutoArchive() {
    var hours = Number(getSettings().archiveHours || 24);
    var cutoff = Date.now() - hours * 3600 * 1000;
    var active = loadActive();
    var archive = getArchive();
    var moved = [];
    var remaining = [];

    active.forEach(function (t) {
      if (t.isGuest && Number(t.lastMessageAt || 0) <= cutoff) {
        var entry = Object.assign({}, t, { archivedAt: new Date().toISOString().slice(0, 16).replace("T", " "), autoArchived: true });
        archive.unshift(entry);
        moved.push(entry);
      } else {
        remaining.push(t);
      }
    });

    if (moved.length) {
      saveActive(remaining);
      saveArchive(archive);
    }
    return moved;
  }

  function restoreArchive(idx) {
    var archive = getArchive();
    var item = archive[idx];
    if (!item) return;
    archive.splice(idx, 1);
    saveArchive(archive);

    var active = loadActive();
    item.lastMessageAt = Date.now();
    active.unshift(item);
    saveActive(active);

    var logs = JSON.parse(global.localStorage.getItem(LOG_KEY) || "[]");
    logs.unshift({ action: "RESTORE_ARCHIVE", guest: item.guestName, at: new Date().toISOString() });
    global.localStorage.setItem(LOG_KEY, JSON.stringify(logs));
  }

  global.AdminChatStore = {
    loadActive: loadActive,
    saveActive: saveActive,
    getArchive: getArchive,
    getSettings: getSettings,
    saveSettings: saveSettings,
    runAutoArchive: runAutoArchive,
    restoreArchive: restoreArchive
  };

  var currentMenu = "all";
  var currentThreadId = null;

  function isAuthorizedAdmin(username) {
    var u = String(username || "").toLowerCase();
    return u.indexOf("admin") === 0 || u.indexOf("tu") === 0 || u.indexOf("kepsek") === 0;
  }

  function updateBadge() {
    var badge = document.getElementById("archiveBadge");
    if (badge) badge.textContent = String(getArchive().length);
  }

  function renderList() {
    var panel = document.getElementById("admListPanel");
    if (!panel) return;
    updateBadge();

    if (currentMenu === "settings") {
      var cfg = getSettings();
      panel.innerHTML =
        "<h3 style='margin-top:0;'>Pengaturan Kontak &amp; Arsip</h3>" +
        "<div class='stack'>" +
        "<input id='cfgEmail' type='email' value='" + cfg.email + "' placeholder='Email Admin' />" +
        "<input id='cfgWa' type='text' value='" + cfg.whatsapp + "' placeholder='WA +62...' />" +
        "<select id='cfgHours'><option value='12'" + (cfg.archiveHours == 12 ? " selected" : "") + ">12 Jam</option><option value='24'" + (cfg.archiveHours == 24 ? " selected" : "") + ">24 Jam</option><option value='48'" + (cfg.archiveHours == 48 ? " selected" : "") + ">48 Jam</option></select>" +
        "<button type='button' id='btnSaveCfg' class='btn-navy'>Simpan Pengaturan</button>" +
        "</div>";
      document.getElementById("btnSaveCfg").addEventListener("click", function () {
        saveSettings({
          email: document.getElementById("cfgEmail").value.trim(),
          whatsapp: document.getElementById("cfgWa").value.trim(),
          archiveHours: Number(document.getElementById("cfgHours").value)
        });
        alert("Pengaturan tersimpan.");
      });
      return;
    }

    var all = loadActive();
    var filtered = all.filter(function (t) {
      if (currentMenu === "all") return true;
      if (currentMenu === "unread") return Boolean(t.unread);
      if (currentMenu === "queue") return Boolean(t.queued);
      if (currentMenu === "forwarded") return Boolean(t.forwardedTo);
      return t.category === currentMenu || currentMenu === "groups";
    });

    panel.innerHTML = filtered.map(function (t) {
      var membersHtml = (t.members || []).map(function (m) {
        return "<button type='button' class='adm-chip' data-dm='" + m + "'>DM " + m + "</button>";
      }).join(" ");
      return (
        "<div class='adm-list-item' data-tid='" + t.id + "'>" +
        "<strong>" + t.guestName + "</strong>" +
        (t.forwardedTo ? " <span class='adm-muted'>[Diteruskan: " + t.forwardedTo + "]</span>" : "") +
        "<div class='row-gap' style='margin-top:6px;'>" + membersHtml + "</div>" +
        "</div>"
      );
    }).join("") || "<p class='adm-muted'>Tidak ada percakapan pada filter ini.</p>";

    panel.querySelectorAll("[data-tid]").forEach(function (el) {
      el.addEventListener("click", function () {
        currentThreadId = el.getAttribute("data-tid");
        renderThread();
      });
    });

    panel.querySelectorAll("[data-dm]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var targetMember = btn.getAttribute("data-dm");
        document.getElementById("admChatTitle").textContent = "Chat Pribadi (DM) ke " + targetMember;
        document.getElementById("admMessages").innerHTML = "<div class='adm-msg-item'>Jendela DM langsung terbuka untuk <strong>" + targetMember + "</strong>.</div>";
      });
    });
  }

  function renderThread() {
    var all = loadActive();
    var t = all.find(function (x) { return x.id === currentThreadId; }) || all[0];
    if (!t) return;
    currentThreadId = t.id;
    document.getElementById("admChatTitle").textContent = t.guestName + (t.isGuest ? " (Tamu - Kedaluwarsa 1 Hari)" : "");
    document.getElementById("admMessages").innerHTML = (t.messages || []).map(function (m) {
      return "<div class='adm-msg-item'><strong>" + m.sender + ":</strong> " + m.text + "</div>";
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    runAutoArchive();
    updateBadge();

    var form = document.getElementById("admLoginForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var u = document.getElementById("admUser").value.trim();
        if (!isAuthorizedAdmin(u)) {
          document.getElementById("admLoginErr").textContent = "Akses ditolak: hanya Admin, TU, atau Kepsek.";
          return;
        }
        document.getElementById("admLoginWrap").hidden = true;
        document.getElementById("admMain").hidden = false;
        document.getElementById("btnLogoutAdm").hidden = false;
        document.getElementById("admSub").textContent = "Masuk sebagai " + u;
        renderList();
        renderThread();
      });
    }

    document.querySelectorAll(".adm-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        currentMenu = tab.getAttribute("data-menu");
        document.querySelectorAll(".adm-tab").forEach(function (x) { x.classList.toggle("is-active", x === tab); });
        renderList();
      });
    });

    var btnForward = document.getElementById("btnForward");
    if (btnForward) {
      btnForward.addEventListener("click", function () {
        var target = document.getElementById("forwardTarget").value;
        var note = document.getElementById("forwardNote").value.trim();
        var all = loadActive();
        var t = all.find(function (x) { return x.id === currentThreadId; });
        if (!t) return;
        t.forwardedTo = target;
        t.messages.push({ sender: "Admin", text: "[Diteruskan ke " + target + "] " + note });
        saveActive(all);
        var logs = JSON.parse(global.localStorage.getItem(LOG_KEY) || "[]");
        logs.unshift({ threadId: t.id, target: target, note: note, at: new Date().toISOString() });
        global.localStorage.setItem(LOG_KEY, JSON.stringify(logs));
        renderList();
        renderThread();
      });
    }

    var sendForm = document.getElementById("admSendForm");
    if (sendForm) {
      sendForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var inp = document.getElementById("admMsgInput");
        var txt = inp.value.trim();
        if (!txt) return;
        var all = loadActive();
        var t = all.find(function (x) { return x.id === currentThreadId; });
        if (!t) return;
        t.messages.push({ sender: "Admin", text: txt });
        t.lastMessageAt = Date.now();
        saveActive(all);
        inp.value = "";
        renderThread();
      });
    }

    var btnLogout = document.getElementById("btnLogoutAdm");
    if (btnLogout) {
      btnLogout.addEventListener("click", function () { location.reload(); });
    }
  });
})(window);