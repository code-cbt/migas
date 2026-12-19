(function (global) {
  "use strict";

  var SESSION_KEY = "smk_cbt_session_v1";
  var ANSWERS_KEY = "smk_cbt_answers_v1";
  var RESULT_KEY = "smk_cbt_result_v1";
  var LOGS_KEY = "smk_cbt_logs_v1";

  var BANK_SOAL = [
    { id: "Q1", type: "pg", text: "Standar pengkabelan UTP straight-through yang umum digunakan adalah...", options: ["T568B", "RS-232", "HDMI", "SATA"], answer: "T568B" },
    { id: "Q2", type: "pg", text: "Fungsi utama DNS dalam jaringan komputer adalah...", options: ["Menerjemahkan domain ke IP", "Mendinginkan CPU", "Mencetak dokumen", "Mengatur voltase"], answer: "Menerjemahkan domain ke IP" },
    { id: "Q3", type: "essay", text: "Jelaskan langkah singkat diagnosis kabel LAN menggunakan LAN Tester." }
  ];

  function validateExamCode(code) {
    return /^[A-Z0-9]{6,10}$/.test(code) && !/[OI]/.test(code);
  }

  function antiCollisionDelayMs() {
    return 1000 + Math.floor(Math.random() * 2001);
  }

  function showWait(text) {
    var el = document.getElementById("cbtWaitOverlay");
    if (!el) return;
    var h2 = el.querySelector("h2");
    if (h2 && text) h2.textContent = text;
    el.classList.add("is-active");
  }

  function createSession(session) {
    global.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    var logs = JSON.parse(global.localStorage.getItem(LOGS_KEY) || "[]");
    logs.unshift({ username: session.username, token: session.token, susulan: session.susulan, status: "LOGIN", at: new Date().toISOString() });
    global.localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  }

  function getSession() {
    try { return JSON.parse(global.localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
  }

  function getShuffledQuestions(seed) {
    var copy = BANK_SOAL.slice().map(function (q) {
      if (q.type === "pg") {
        var opts = q.options.slice();
        for (var i = opts.length - 1; i > 0; i--) {
          var j = (i + seed.charCodeAt(i % seed.length)) % (i + 1);
          var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp;
        }
        return Object.assign({}, q, { options: opts });
      }
      return q;
    });
    return copy;
  }

  function saveAnswers(ans) {
    global.localStorage.setItem(ANSWERS_KEY, JSON.stringify(ans));
  }

  function getAnswers() {
    try { return JSON.parse(global.localStorage.getItem(ANSWERS_KEY) || "{}"); } catch (e) { return {}; }
  }

  function submitExam(session, questions, answers, violations) {
    var pgTotal = 0;
    var pgCorrect = 0;
    questions.forEach(function (q) {
      if (q.type === "pg") {
        pgTotal++;
        if (answers[q.id] === q.answer) pgCorrect++;
      }
    });
    var result = {
      username: session.username,
      susulan: session.susulan,
      pgCorrect: pgCorrect,
      pgTotal: pgTotal,
      score: pgTotal ? Math.round((pgCorrect / pgTotal) * 100) : 0,
      violations: violations,
      answers: answers,
      submittedAt: new Date().toISOString()
    };
    global.localStorage.setItem(RESULT_KEY, JSON.stringify(result));
    return result;
  }

  function getLastResult() {
    try { return JSON.parse(global.localStorage.getItem(RESULT_KEY) || "null"); } catch (e) { return null; }
  }

  global.CbtEngine = {
    BANK_SOAL: BANK_SOAL,
    validateExamCode: validateExamCode,
    antiCollisionDelayMs: antiCollisionDelayMs,
    showWait: showWait,
    createSession: createSession,
    getSession: getSession,
    getShuffledQuestions: getShuffledQuestions,
    saveAnswers: saveAnswers,
    getAnswers: getAnswers,
    submitExam: submitExam,
    getLastResult: getLastResult
  };
})(window);