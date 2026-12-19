(function (global) {
  "use strict";

  var SESSION_KEY = "smk_session_v1";
  var AUDIT_KEY = "smk_audit_log_v1";

  var ROLE_MAP = {
    admin: { role: "admin", label: "Admin Utama (Super-User)", panel: "admin", canChatAdmin: true },
    kepsek: { role: "kepsek", label: "Kepala Sekolah", panel: "kepsek", canChatAdmin: true },
    waka: { role: "waka", label: "Wakil Kepala Sekolah", panel: "waka", canChatAdmin: false },
    kajur: { role: "kajur", label: "Kepala Jurusan / Bengkel", panel: "kajur", canChatAdmin: false },
    wali: { role: "wali", label: "Wali Kelas", panel: "wali", canChatAdmin: false },
    guru: { role: "guru", label: "Guru Mapel", panel: "guru", canChatAdmin: false },
    bk: { role: "bk", label: "Guru BK", panel: "bk", canChatAdmin: false },
    pustaka: { role: "pustaka", label: "Pustakawan", panel: "pustaka", canChatAdmin: false },
    tu: { role: "tu", label: "Tata Usaha (TU)", panel: "tu", canChatAdmin: true },
    siswa: { role: "siswa", label: "Siswa", panel: "siswa", canChatAdmin: false },
    ortu: { role: "ortu", label: "Orang Tua / Wali", panel: "ortu", canChatAdmin: false },
    alumni: { role: "alumni", label: "Alumni", panel: "alumni", canChatAdmin: false },
    bkk: { role: "bkk", label: "BKK", panel: "bkk", canChatAdmin: false },
    osis: { role: "osis", label: "OSIS / Eskul", panel: "osis", canChatAdmin: false }
  };

  function writeAudit(actor, action, target) {
    var logs = JSON.parse(global.localStorage.getItem(AUDIT_KEY) || "[]");
    logs.unshift({
      actor: actor,
      action: action,
      target: target,
      at: new Date().toISOString()
    });
    global.localStorage.setItem(AUDIT_KEY, JSON.stringify(logs.slice(0, 500)));
  }

  function detectRoleFromUsername(username) {
    var clean = String(username || "").trim().toLowerCase();
    var prefix = clean.split(/[._-]/)[0];
    return ROLE_MAP[prefix] || ROLE_MAP.siswa;
  }

  function login(username, password, remember) {
    if (!username || !password || password.length < 4) {
      return { ok: false, message: "Username atau password tidak valid." };
    }
    var meta = detectRoleFromUsername(username);
    var session = {
      username: username,
      role: meta.role,
      label: meta.label,
      panel: meta.panel,
      canChatAdmin: meta.canChatAdmin,
      loginAt: new Date().toISOString()
    };
    global.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    if (remember) {
      global.localStorage.setItem("smk_remember_user", username);
    }
    writeAudit(username, "LOGIN", meta.role);
    return { ok: true, session: session, redirect: "elearning/index.html?panel=" + encodeURIComponent(meta.panel) };
  }

  function getSession() {
    try {
      return JSON.parse(global.localStorage.getItem(SESSION_KEY) || "null");
    } catch (e) {
      return null;
    }
  }

  function logout() {
    var cur = getSession();
    if (cur) writeAudit(cur.username, "LOGOUT", cur.role);
    global.localStorage.removeItem(SESSION_KEY);
  }

  function getPublicTeacherProfile(teacher) {
    return {
      nama: teacher.nama,
      jabatan: teacher.jabatan,
      pendidikan_terakhir: teacher.pendidikan_terakhir,
      status_ppg: teacher.status_ppg,
      mata_pelajaran: teacher.mata_pelajaran
    };
  }

  global.AuthService = {
    ROLE_MAP: ROLE_MAP,
    login: login,
    logout: logout,
    getSession: getSession,
    writeAudit: writeAudit,
    getPublicTeacherProfile: getPublicTeacherProfile
  };
})(window);