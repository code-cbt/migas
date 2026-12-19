(function () {
  "use strict";

  var SESSION_KEY = "smk_chat_app_session_v1";
  var MSG_KEY = "smk_chat_app_msgs_v1";

  var GROUPS_BY_ROLE = {
    kepsek: [
      { id: "g-sekolah", name: "Grup Sekolah (Kepsek+Waka+Guru)", type: "Grup Sekolah" },
      { id: "g-waka", name: "Grup Waka", type: "Grup Guru" },
      { id: "g-guru", name: "Grup Guru", type: "Grup Guru" },
      { id: "g-pantau-kelas", name: "Pantau Grup Kelas & Ortu", type: "Grup Kelas Siswa" }
    ],
    waka: [
      { id: "g-binaan", name: "Grup Binaan (Kurikulum/Kesiswaan/Humas/Sarpras)", type: "Grup Guru" }
    ],
    guru: [
      { id: "g-kelas-tjkt", name: "Grup Kelas X TJKT", type: "Grup Kelas Siswa" },
      { id: "g-guru", name: "Grup Guru", type: "Grup Guru" },
      { id: "g-sekolah", name: "Grup Sekolah (Pengumuman)", type: "Grup Sekolah" },
      { id: "g-ortu-tjkt", name: "Grup Ortu Kelas X TJKT", type: "Grup Ortu Kelas" }
    ],
    siswa: [
      { id: "g-kelas-tjkt", name: "Grup Kelas X TJKT", type: "Grup Kelas Siswa" },
      { id: "g-osis", name: "Grup OSIS / Eskul", type: "Grup OSIS/Eskul" }
    ],
    ortu: [
      { id: "g-ortu-tjkt", name: "Grup Ortu Kelas X TJKT", type: "Grup Ortu Kelas" }
    ]
  };

  var state = {
    session: null,
    activeThread: null,
    soundEnabled: true,
    silentMode: false,
    messages: loadMsgs()
  };

  function loadMsgs() {
    try { return JSON.parse(localStorage.getItem(MSG_KEY) || "{}"); } catch (e) { return {}; }
  }

  function saveMsgs() {
    localStorage.setItem(MSG_KEY, JSON.stringify(state.messages));
  }

  function detectRole(username) {
    var u = String(username || "").toLowerCase();
    if (u.indexOf("tamu") === 0 || u.indexOf("guest") === 0) return "tamu";
    if (u.indexOf("kepsek") === 0) return "kepsek";
    if (u.indexOf("waka") === 0) return "waka";
    if (u.indexOf("guru") === 0 || u.indexOf("wali") === 0) return "guru";
    if (u.indexOf("ortu") === 0) return "ortu";
    return "siswa";
  }

  function renderViews() {
    var role = state.session.role;
    var groups = GROUPS_BY_ROLE[role] || GROUPS_BY_ROLE.siswa;
    var contacts = role === "ortu"
      ? [{ id: "p-wali", name: "Wali Kelas X TJKT" }, { id: "p-admin", name: "Admin Sekolah" }]
      : role === "siswa"
      ? [{ id: "p-wali", name: "Wali Kelas X TJKT" }, { id: "p-teman", name: "Teman Sekelas (Raka)" }]
      : [{ id: "p-admin", name: "Admin Sekolah" }, { id: "p-kepsek", name: "Kepala Sekolah" }];

    document.getElementById("view-chats").innerHTML = groups.concat(contacts).map(function (item) {
      var arr = state.messages[item.id] || [];
      var last = arr.length ? arr[arr.length - 1].text : "Belum ada pesan";
      return "<div class='list-card' data-open='" + item.id + "' data-name='" + item.name + "'><div><strong>" + item.name + "</strong><div style='color:var(--muted);font-size:0.86rem;'>" + last + "</div></div><span>Buka</span></div>";
    }).join("");

    document.getElementById("view-groups").innerHTML = groups.map(function (g) {
      return "<div class='list-card' data-open='" + g.id + "' data-name='" + g.name + "'><div><strong>" + g.name + "</strong><div style='color:var(--muted);font-size:0.82rem;'>" + g.type + "</div></div><span>Masuk</span></div>";
    }).join("");

    document.getElementById("view-contacts").innerHTML = contacts.map(function (c) {
      return "<div class='list-card' data-open='" + c.id + "' data-name='" + c.name + "'><div><strong>" + c.name + "</strong><div style='color:var(--muted);font-size:0.82rem;'>Pribadi 1-1</div></div><span>Chat</span></div>";
    }).join("");

    document.getElementById("view-settings").innerHTML =
      "<div class='login-card stack-gap'>" +
      "<h3>Pengaturan Notifikasi &amp; Akun</h3>" +
      "<label><input type='checkbox' id='chkSound' checked /> Bunyi Notifikasi WA/BBM</label>" +
      "<label><input type='checkbox' id='chkSilent' /> Mode Hening (Silent)</label>" +
      "<input id='newPassInput' type='password' placeholder='Password baru (min. 6 karakter)' />" +
      "<button type='button' class='btn-navy' id='btnSavePass'>Ganti Password</button>" +
      "<div id='setMsg' style='font-weight:600;'></div>" +
      "</div>";

    document.querySelectorAll("[data-open]").forEach(function (card) {
      card.addEventListener("click", function () {
        openThread(card.getAttribute("data-open"), card.getAttribute("data-name"));
      });
    });

    var chkSound = document.getElementById("chkSound");
    var chkSilent = document.getElementById("chkSilent");
    if (chkSound) chkSound.addEventListener("change", function () { state.soundEnabled = chkSound.checked; });
    if (chkSilent) chkSilent.addEventListener("change", function () { state.silentMode = chkSilent.checked; });
    var btnSavePass = document.getElementById("btnSavePass");
    if (btnSavePass) {
      btnSavePass.addEventListener("click", function () {
        var val = document.getElementById("newPassInput").value;
        document.getElementById("setMsg").textContent = val.length >= 6 ? "Password diperbarui." : "Minimal 6 karakter.";
      });
    }
  }

  function openThread(id, name) {
    state.activeThread = { id: id, name: name };
    document.getElementById("threadTitle").textContent = name;
    document.getElementById("callBanner").hidden = true;
    document.getElementById("threadModal").hidden = false;
    renderMessages();
  }

  function renderMessages() {
    var id = state.activeThread.id;
    var list = state.messages[id] || [];
    var box = document.getElementById("threadMessages");
    box.innerHTML = list.map(function (m) {
      return "<div class='msg-bubble" + (m.fromMe ? " msg-me" : "") + "'>" + m.text + "<div style='font-size:0.72rem;opacity:0.75;margin-top:4px;'>" + m.time + " • " + (m.status || "✓✓") + "</div></div>";
    }).join("");
    box.scrollTop = box.scrollHeight;
  }

  function appendMsg(text) {
    if (!text || !state.activeThread) return;
    var id = state.activeThread.id;
    if (!state.messages[id]) state.messages[id] = [];
    state.messages[id].push({ fromMe: true, text: text, time: new Date().toTimeString().slice(0, 5), status: "✓✓" });
    saveMsgs();
    renderMessages();
  }

  function showCall(label) {
    var banner = document.getElementById("callBanner");
    banner.textContent = label + " — Jika penerima offline, panggilan tercatat sebagai Panggilan Tak Terjawab.";
    banner.hidden = false;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("appLoginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var u = document.getElementById("appUser").value.trim();
      var role = detectRole(u);
      if (role === "tamu") {
        document.getElementById("guestBlockBox").hidden = false;
        return;
      }
      state.session = { username: u, role: role };
      localStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
      document.getElementById("loginView").hidden = true;
      document.getElementById("chatAppView").hidden = false;
      document.getElementById("btnLogoutApp").hidden = false;
      document.getElementById("appRoleSub").textContent = u + " (" + role.toUpperCase() + ")";
      renderViews();
    });

    document.querySelectorAll(".app-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var v = tab.getAttribute("data-view");
        document.querySelectorAll(".app-tab").forEach(function (t) { t.classList.toggle("is-active", t === tab); });
        document.querySelectorAll(".view-panel").forEach(function (p) { p.hidden = p.id !== "view-" + v; });
      });
    });

    document.getElementById("btnCloseThread").addEventListener("click", function () {
      document.getElementById("threadModal").hidden = true;
    });
    document.getElementById("btnCallVoice").addEventListener("click", function () { showCall("Panggilan Suara Aktif"); });
    document.getElementById("btnCallVideo").addEventListener("click", function () { showCall("Panggilan Video Aktif"); });
    document.getElementById("btnCallGroup").addEventListener("click", function () { showCall("Panggilan Grup Rapat Aktif"); });
    document.getElementById("btnSalam").addEventListener("click", function () { appendMsg("Assalamualaikum wr.wb"); });
    document.getElementById("btnVoiceNote").addEventListener("click", function () { appendMsg("[Voice Note 0:06 dikirim]"); });
    document.getElementById("fileInput").addEventListener("change", function () {
      var f = this.files && this.files[0];
      if (f) appendMsg("[Lampiran File: " + f.name + "]");
    });
    document.getElementById("threadForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("msgInput");
      appendMsg(inp.value.trim());
      inp.value = "";
    });
    document.getElementById("btnLogoutApp").addEventListener("click", function () {
      localStorage.removeItem(SESSION_KEY);
      location.reload();
    });
  });
})();