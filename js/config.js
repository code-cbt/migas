(function (global) {
  "use strict";

  function detectBasePath() {
    var host = (global.location && global.location.hostname) || "";
    var pathname = (global.location && global.location.pathname) || "/";

    if (host.endsWith("github.io")) {
      var parts = pathname.split("/").filter(Boolean);
      return parts.length > 0 ? "/" + parts[0] + "/" : "/";
    }
    return "/";
  }

  function detectRelativePrefix() {
    var pathname = (global.location && global.location.pathname) || "/";
    var markers = ["/pages/", "/elearning/", "/cbt/", "/chat-app/", "/admin-chat/"];
    for (var i = 0; i < markers.length; i++) {
      if (pathname.indexOf(markers[i]) !== -1) {
        return "../";
      }
    }
    return "./";
  }

  var BASE_PATH = detectBasePath();
  var REL_PREFIX = detectRelativePrefix();

  var DEFAULT_CONFIG = {
    schoolName: "SMK Apapun",
    domain: "www.namaweb.sch.id",
    basePath: BASE_PATH,
    relPrefix: REL_PREFIX,
    isGitHubPages: (global.location && global.location.hostname || "").endsWith("github.io"),
    supabaseWeb: {
      url: "https://WEB_PROJECT_REF.supabase.co",
      anonKey: "ISI_ANON_KEY_WEB_ELearning_CHAT"
    },
    supabaseCbt: {
      url: "https://CBT_PROJECT_REF.supabase.co",
      anonKey: "ISI_ANON_KEY_CBT"
    },
    contacts: {
      email: "admin@namaweb.sch.id",
      whatsapp: "+6281234567890",
      guestArchiveHours: 24
    }
  };

  function resolveUrl(relPath) {
    var clean = String(relPath || "").replace(/^\/+/, "");
    return REL_PREFIX + clean;
  }

  function navigate(relPath) {
    global.location.href = resolveUrl(relPath);
  }

  function loadRemoteConfig() {
    return fetch(resolveUrl("config.json"), { cache: "no-store" })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data) return DEFAULT_CONFIG;
        global.APP_CONFIG = Object.assign({}, DEFAULT_CONFIG, data, {
          basePath: BASE_PATH,
          relPrefix: REL_PREFIX
        });
        return global.APP_CONFIG;
      })
      .catch(function () {
        return DEFAULT_CONFIG;
      });
  }

  global.APP_CONFIG = DEFAULT_CONFIG;
  global.CONFIG = {
    BASE_PATH: BASE_PATH,
    REL_PREFIX: REL_PREFIX,
    resolveUrl: resolveUrl,
    navigate: navigate,
    loadRemoteConfig: loadRemoteConfig
  };
})(window);