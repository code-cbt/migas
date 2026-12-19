(function (global) {
  "use strict";

  var MAX_WINDOWS_DESKTOP = 2;
  var MAX_WINDOWS_MOBILE = 1;
  var STORAGE_KEY = "smk_web_chat_v1";

  var CONTACTS_BY_ROLE = {
    tamu: [
      { id: "admin-1", name: "Admin 1 (PPDB & Info)", role: "admin", online: true, lastSeen: "Online" },
      { id: "admin-2", name: "Admin 2 (TU & Administrasi)", role: "admin", online: false, lastSeen: "10 menit lalu" }
    ],
    siswa: [
      { id: "wali-tjkt", name: "Wali Kelas X TJKT", role: "guru", online: true, lastSeen: "Online" },
      { id: "admin-1", name: "Admin 1", role: "admin", online: true, lastSeen: "Online" }
    ],
    ortu: [
      { id: "wali-tjkt", name: "Wali Kelas X TJKT", role: "guru", online: true, lastSeen: "Online" },
      { id: "tu-1", name: "Bagian TU / SPP", role: "admin", online: false, lastSeen: "1 jam lalu" }
    ],
    guru: [
      { id: "kepsek-1", name: "Kepala Sekolah", role: "kepsek", online: true, lastSeen: "Online" },
      { id: "admin-1", name: "Admin 1", role: "admin", online: true, lastSeen: "Online" }
    ]
  };

  var state = {
    drawerOpen: false,
    openWindows: [],
    messages: loadMessages()
  };

  function loadMessages() {
    try {
      return JSON.parse(global.localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function saveMessages() {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.messages));
  }

  function getSessionRole() {
    try {
      var s = JSON.parse(global.localStorage.getItem("smk_session_v1") || "null");
      if (!s || !s.role) return "tamu";
      if (CONTACTS_BY_ROLE[s.role]) return s.role;
      return "guru";
    } catch (e) {
      return "tamu";
    }
  }

  function getContacts() {
    var role = getSessionRole();
    return CONTACTS_BY_ROLE[role] || CONTACTS_BY_ROLE.tamu;
  }

  function getContactsConfig() {
    var cfg = (global.APP_CONFIG && global.APP_CONFIG.contacts) || {};
    return {
      email: cfg.email || "admin@namaweb.sch.id",
      whatsapp: cfg.whatsapp || "+6281234567890"
    };
  }

  function isMobileViewport() {
    return global.innerWidth <= 768 && !document.body.classList.contains("demo-desktop-locked");
  }

  function injectStyles() {
    if (document.getElementById("smkChatWebStyle")) return;
    var style = document.createElement("style");
    style.id = "smkChatWebStyle";
    style.textContent = [
      ".smk-chat-drawer{position:fixed;top:0;right:0;bottom:0;width:380px;max-width:100vw;background:#FFFFFF;border-left:2px solid #0B2F5B;z-index:80;display:none;flex-direction:column;box-shadow:-8px 0 28px rgba(11,47,91,0.18);}",
      ".smk-chat-drawer.is-open{display:flex;}",
      ".smk-chat-drawer-head{background:#0B2F5B;color:#FFFFFF;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;min-height:56px;}",
      ".smk-chat-contact{width:100%;border:0;border-bottom:1px solid #E2E8F0;background:#FFFFFF;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;cursor:pointer;text-align:left;min-height:56px;}",
      ".smk-chat-contact:hover{background:#F2F4F7;}",
      ".smk-dot{width:10px;height:10px;border-radius:999px;display:inline-block;margin-right:6px;}",
      ".smk-dot-on{background:#16A34A;}.smk-dot-off{background:#94A3B8;}",
      ".smk-windows-wrap{position:fixed;right:96px;bottom:24px;z-index:75;display:flex;gap:12px;align-items:flex-end;pointer-events:none;}",
      ".smk-chat-win{pointer-events:auto;width:340px;max-width:calc(100vw - 32px);background:#FFFFFF;border:2px solid #0B2F5B;border-radius:14px;overflow:hidden;box-shadow:0 12px 30px rgba(15,23,42,0.2);display:flex;flex-direction:column;}",
      ".smk-chat-win-head{background:#0B2F5B;color:#FFFFFF;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;}",
      ".smk-chat-body{height:260px;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;background:#F2F4F7;}",
      ".smk-msg{max-width:84%;padding:8px 11px;border-radius:12px;font-size:0.9rem;}",
      ".smk-msg-me{align-self:flex-end;background:#0B2F5B;color:#FFFFFF;}",
      ".smk-msg-them{align-self:flex-start;background:#FFFFFF;border:1px solid #CBD5E1;color:#0F172A;}",
      ".smk-offline-card{background:#FEF3C7;border:1px solid #F59E0B;color:#78350F;border-radius:10px;padding:10px;font-size:0.84rem;display:grid;gap:6px;}",
      ".smk-chat-foot{padding:8px;background:#FFFFFF;border-top:1px solid #CBD5E1;display:grid;gap:6px;}",
      ".smk-toast{position:fixed;top:72px;right:24px;z-index:95;background:#0B2F5B;color:#FFFFFF;padding:10px 14px;border-radius:10px;font-size:0.88rem;box-shadow:0 8px 20px rgba(0,0,0,0.2);}"
    ].join("");
    document.head.appendChild(style);
  }

  function showToast(text) {
    var t = document.createElement("div");
    t.className = "smk-toast";
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2800);
  }

  function playBeep() {
    try {
      var ctx = new (global.AudioContext || global.webkitAudioContext)();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.value = 740;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {}
  }

  function renderDrawer() {
    var drawer = document.getElementById("smkChatDrawer");
    var role = getSessionRole();
    var contacts = getContacts();
    var title = role === "tamu" ? "Chat Tamu — Pilih Admin" : "Kontak Chat (" + role.toUpperCase() + ")";

    drawer.innerHTML =
      '<div class="smk-chat-drawer-head">' +
      "<strong>" + title + "</strong>" +
      '<button type="button" id="smkCloseDrawer" class="btn-mini">Tutup</button>' +
      "</div>" +
      '<div style="overflow-y:auto;flex:1;">' +
      contacts.map(function (c) {
        var dot = c.online ? "smk-dot-on" : "smk-dot-off";
        return (
          '<button type="button" class="smk-chat-contact" data-cid="' + c.id + '">' +
          "<div><strong>" + c.name + "</strong><div style='font-size:0.8rem;color:#475569;'><span class='smk-dot " + dot + "'></span>" + c.lastSeen + "</div></div>" +
          '<span class="btn-mini">Chat</span>' +
          "</button>"
        );
      }).join("") +
      "</div>";

    document.getElementById("smkCloseDrawer").addEventListener("click", function () {
      state.drawerOpen = false;
      drawer.classList.remove("is-open");
    });

    drawer.querySelectorAll(".smk-chat-contact").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cid = btn.getAttribute("data-cid");
        var contact = contacts.find(function (x) { return x.id === cid; });
        if (!contact) return;
        // Panel awal ditutup total saat kontak diklik
        state.drawerOpen = false;
        drawer.classList.remove("is-open");
        openChatWindow(contact);
      });
    });
  }

  function openChatWindow(contact) {
    var maxWin = isMobileViewport() ? MAX_WINDOWS_MOBILE : MAX_WINDOWS_DESKTOP;
    state.openWindows = state.openWindows.filter(function (w) { return w.id !== contact.id; });
    state.openWindows.push(contact);
    if (state.openWindows.length > maxWin) {
      state.openWindows = state.openWindows.slice(state.openWindows.length - maxWin);
    }
    renderWindows();
  }

  function renderWindows() {
    var wrap = document.getElementById("smkWindowsWrap");
    var cfg = getContactsConfig();
    var allContacts = CONTACTS_BY_ROLE.tamu.concat(CONTACTS_BY_ROLE.siswa, CONTACTS_BY_ROLE.ortu, CONTACTS_BY_ROLE.guru);
    var onlineAdmin = allContacts.find(function (c) { return c.role === "admin" && c.online; }) || CONTACTS_BY_ROLE.tamu[0];

    wrap.innerHTML = state.openWindows.map(function (c) {
      var list = state.messages[c.id] || [];
      var msgsHtml = list.map(function (m) {
        var cls = m.fromMe ? "smk-msg smk-msg-me" : "smk-msg smk-msg-them";
        var statusTxt = m.fromMe ? " • " + (m.status || "✓✓") : "";
        return "<div class='" + cls + "'>" + m.text + "<div style='font-size:0.7rem;opacity:0.75;'>" + m.time + statusTxt + "</div></div>";
      }).join("");

      var offlineHtml = "";
      if (!c.online) {
        var waDigits = cfg.whatsapp.replace(/\D/g, "");
        offlineHtml =
          '<div class="smk-offline-card">' +
          "<strong>" + c.name + " sedang offline, pesan tetap tersimpan.</strong>" +
          '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '<button type="button" class="btn-mini" data-action="forward-online" data-cid="' + c.id + '">Chat Admin Online</button>' +
          '<a class="btn-mini" href="mailto:' + cfg.email + '">Email</a>' +
          '<a class="btn-mini" target="_blank" rel="noopener" href="https://wa.me/' + waDigits + '">WA</a>' +
          "</div></div>";
      }

      return (
        '<div class="smk-chat-win" data-win="' + c.id + '">' +
        '<div class="smk-chat-win-head">' +
        "<div><strong>" + c.name + "</strong><div style='font-size:0.75rem;'>" + (c.online ? "Online • Mengetik siap" : "Offline • " + c.lastSeen) + "</div></div>" +
        '<button type="button" class="btn-mini" data-close="' + c.id + '">✕</button>' +
        "</div>" +
        '<div class="smk-chat-body">' + offlineHtml + msgsHtml + "</div>" +
        '<div class="smk-chat-foot">' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
        '<button type="button" class="btn-mini" data-ping="' + c.id + '">Salam Cepat (Assalamualaikum wr.wb)</button>' +
        "</div>" +
        '<form data-form="' + c.id + '" style="display:flex;gap:6px;">' +
        '<input type="text" required placeholder="Tulis pesan teks..." style="flex:1;min-height:40px;padding:6px 10px;border:1px solid #CBD5E1;border-radius:8px;" />' +
        '<button type="submit" class="btn-mini" style="background:#0B2F5B;color:#FFFFFF;">Kirim</button>' +
        "</form>" +
        "</div></div>"
      );
    }).join("");

    wrap.querySelectorAll("[data-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-close");
        state.openWindows = state.openWindows.filter(function (w) { return w.id !== id; });
        renderWindows();
      });
    });

    wrap.querySelectorAll("[data-ping]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendText(btn.getAttribute("data-ping"), "Assalamualaikum wr.wb");
      });
    });

    wrap.querySelectorAll("[data-action='forward-online']").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openChatWindow(onlineAdmin);
      });
    });

    wrap.querySelectorAll("form[data-form]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = form.querySelector("input");
        sendText(form.getAttribute("data-form"), input.value.trim());
        input.value = "";
      });
    });
  }

  function sendText(cid, text) {
    if (!text) return;
    if (!state.messages[cid]) state.messages[cid] = [];
    var now = new Date().toTimeString().slice(0, 5);
    state.messages[cid].push({ fromMe: true, text: text, time: now, status: "✓" });
    saveMessages();
    renderWindows();

    setTimeout(function () {
      var arr = state.messages[cid] || [];
      if (arr.length) arr[arr.length - 1].status = "✓✓";
      if (text.toLowerCase().indexOf("assalamualaikum") !== -1) {
        arr.push({ fromMe: false, text: "Waalaikumsalam wr.wb. Ada yang bisa kami bantu?", time: now });
        playBeep();
        showToast("Notif Chat: Balasan baru masuk");
      }
      saveMessages();
      renderWindows();
    }, 500);
  }

  function init() {
    if (document.getElementById("smkChatFab")) return;
    injectStyles();

    var fab = document.createElement("button");
    fab.id = "smkChatFab";
    fab.type = "button";
    fab.className = "chat-fab";
    fab.textContent = "Chat";
    fab.addEventListener("click", function () {
      state.drawerOpen = !state.drawerOpen;
      var drawer = document.getElementById("smkChatDrawer");
      renderDrawer();
      drawer.classList.toggle("is-open", state.drawerOpen);
    });

    var drawer = document.createElement("aside");
    drawer.id = "smkChatDrawer";
    drawer.className = "smk-chat-drawer";

    var wrap = document.createElement("div");
    wrap.id = "smkWindowsWrap";
    wrap.className = "smk-windows-wrap";

    document.body.appendChild(drawer);
    document.body.appendChild(wrap);
    document.body.appendChild(fab);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);