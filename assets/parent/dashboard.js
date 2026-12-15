/* Parent dashboard: accuracy, attempts, mastery, trend and the topics that need work.
   ?demo=1 renders BloomDemo and does not call Supabase. */
(function () {
  "use strict";
  var Core = window.BloomReport;
  var TX = {
    zh: {
      title: "家长看板", back: "回到花园", sample: "示例数据，用来预览看板。不是真实孩子的记录。",
      lead: "先看下一步。正确率是目前的练习成绩：「对」算 1，「部分对」算 0.5。摸底有两次可比较的成绩时，会标出退步或变好。",
      bloomed: "开花", attempts: "作答", accuracy: "目前正确率",
      subjects: "各科正确率", heat: "每个知识点",
      next: "下一步", nextDo: "现在去练这个知识点",
      down: "摸底在退步", up: "摸底在变好", flat: "摸底差不多", new: "",
      was: "上次摸底 {p}", recentN: "{n} 题",
      needs: "还要一起练", needsNone: "目前没有明显要补的知识点。",
      practise: "去练", attemptsN: "{n} 题",
      rule: "下一步是目前正确率最低、而且至少做过 2 题的知识点。列入清单：正确率低于 60%，或花还没开而且低于 75%。摸底箭头只在同一科有两次已批改的成绩时出现。",
      ladder: "花园阶梯 · 数学",
      ladderHint: "只有最高阶过了才算学会。简单过了，不会显示成学会。",
      ladderAgain: "再爬一次",
      higher: "比上次高了一阶", lower: "比上次低了一阶",
      checkups: "摸底测试", checkupNone: "还没有摸底测试记录。",
      checkupRow: "{s} · {p}% · {d}",
      loginTitle: "请先登录家长账号",
      loginBody: "看板只显示这个账号下孩子的练习、摸底测试和开花记录。",
      login: "登录",
      loading: "正在读取…",
      loadFail: "暂时读不到这个账号的记录。请检查网络后再试。",
      retry: "再试一次",
      noKidsTitle: "还没有孩子",
      noKids: "先在账号里加一个小名。这台设备上已有的练习，添加时可以选择合并，不会丢掉。",
      addChild: "添加孩子",
      empty: "还没有练习记录。可以先做小学三年级的花园阶梯，做完这里就会出现每一项走到哪一阶。",
    },
    en: {
      title: "Parent dashboard", back: "Back to the garden", sample: "Sample data, for previewing the dashboard. Not a real child's record.",
      lead: "Start with the next step. Accuracy is the current practice score: right counts as 1, partly right as 0.5. A check-up arrow appears when that subject has two marked results to compare.",
      bloomed: "Bloomed", attempts: "Answers", accuracy: "Current accuracy",
      subjects: "Accuracy by subject", heat: "Every topic",
      next: "Next step", nextDo: "Practise this topic now",
      down: "Check-ups are slipping", up: "Check-ups are improving", flat: "Check-ups are about the same", new: "",
      was: "Previous check-up {p}", recentN: "{n} questions",
      needs: "Also needs work", needsNone: "Nothing stands out to repair right now.",
      practise: "Practise", attemptsN: "{n}",
      rule: "Next step is the topic with the lowest current accuracy and at least 2 answers. A topic is listed when accuracy is under 60%, or the flower has not bloomed and accuracy is under 75%. The check-up arrow appears only when that subject has two marked results.",
      ladder: "Garden ladder · Maths",
      ladderHint: "Mastered means the hard step was passed. Easy on its own is never shown as mastered.",
      ladderAgain: "Climb again",
      higher: "One step higher than last time", lower: "One step lower than last time",
      checkups: "Check-up tests", checkupNone: "No check-up tests yet.",
      checkupRow: "{s} · {p}% · {d}",
      loginTitle: "Log in with the parent account",
      loginBody: "The dashboard shows only the practice, check-ups and blooms of children on this account.",
      login: "Log in",
      loading: "Loading…",
      loadFail: "This account's records can't be read right now. Check the connection and try again.",
      retry: "Try again",
      noKidsTitle: "No child yet",
      noKids: "Add a nickname on the account. Practice already on this device can be merged in, so it is not lost.",
      addChild: "Add a child",
      empty: "No practice yet. The Primary 3 garden ladder is a good first step. When it is finished, each skill's step shows up here.",
    }
  };
  function lang() {
    try { if (window.GardenI18n) return GardenI18n.ui() === "en" ? "en" : "zh"; } catch (e) {}
    return document.documentElement.lang === "en" ? "en" : "zh";
  }
  function T(k, vars) {
    var s = (TX[lang()] || TX.zh)[k] || TX.zh[k] || k;
    return String(s).replace(/\{(\w+)\}/g, function (m, n) { return vars && vars[n] != null ? vars[n] : m; });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(a) { return a == null ? "—" : Math.round(a * 100) + "%"; }
  function band(a) { if (a == null) return "empty"; if (a < 0.5) return "bad"; if (a < 0.75) return "mid"; return "good"; }
  function nameOf(topic) { return lang() === "en" ? topic.name_en : topic.name_zh; }
  function dateOf(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try { return new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "zh-CN", { timeZone: "Asia/Singapore", month: "short", day: "numeric" }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }

  var state = { children: [], childId: null, topicIndex: [], report: null, checkups: [], mode: "loading" };
  var main = function () { return document.querySelector("main"); };

  function topicList() { return state.topicIndex; }
  function indexById() {
    var m = {};
    topicList().forEach(function (t) { m[t.id] = t; });
    return m;
  }
  function arrow(direction) {
    if (direction === "down") return "↘";
    if (direction === "up") return "↗";
    if (direction === "new") return "·";
    return "→";
  }
  function trendWord(direction) {
    if (direction === "down") return T("down");
    if (direction === "up") return T("up");
    if (direction === "new") return T("new");
    if (direction === "flat") return T("flat");
    return "";
  }
  function shown(topic) { return topic.accuracy; }
  function subjectShown(s) {
    return s.recentScored >= 2 && s.recentAccuracy != null ? s.recentAccuracy : s.accuracy;
  }
  function renderPlacement(idx) {
    var p = state.report && state.report.placement;
    if (!p || !p.latest) return "";
    var prev = {};
    ((p.previous && p.previous.skills) || []).forEach(function (s) { prev[s.topic_id] = s.reached || "none"; });
    var rank = { none: 0, easy: 1, medium: 2, hard: 3 };
    var html = "<section class=\"card place-card\"><h2>" + esc(T("ladder")) + "</h2><p class=\"hint\">" + esc(T("ladderHint")) + "</p>";
    html += (p.latest.skills || []).map(function (s) {
      var known = idx[s.topic_id];
      var name = known ? (lang() === "en" ? known.name_en : known.name_zh) : s.topic_id;
      var mastered = s.reached === "hard";
      var delta = "";
      if (p.previous && prev[s.topic_id] != null && rank[s.reached] !== rank[prev[s.topic_id]]) {
        delta = "<span class=\"delta\">" + esc(rank[s.reached] > rank[prev[s.topic_id]] ? T("higher") : T("lower")) + "</span>";
      }
      return "<div class=\"skill\"><div><b>" + esc(name) + "</b>" + delta + "</div><em class=\"" + (mastered ? "mastered" : "stuck") + "\">" + esc(Core.levelLine(s.reached, lang())) + "</em></div>";
    }).join("");
    html += "<p class=\"hint\"><a href=\"p3.html#ladder\">" + esc(T("ladderAgain")) + "</a></p></section>";
    return html;
  }
  function renderReport(child) {
    var report = state.report;
    var idx = indexById();
    report.topics.forEach(function (t) {
      var known = idx[t.id];
      if (known) { t.name_zh = known.name_zh; t.name_en = known.name_en; if (!t.subject) t.subject = known.subject; }
    });
    var place = renderPlacement(idx);
    if (!report.attemptCount) {
      return "<h1>" + esc((child.avatar || "🌱") + " " + child.nickname) + "</h1>" + place +
        "<section class=\"card\"><p class=\"empty\">" + esc(T("empty")) + "</p><p><a href=\"p3.html#ladder\">" + esc(T("ladderAgain")) + "</a></p></section>";
    }
    var next = Core.nextStep(report);
    var html = place;
    if (next) {
      var href = Core.practiceHref(next.grade, next.id);
      var nowAcc = shown(next);
      html += "<section class=\"next\" data-band=\"" + band(nowAcc) + "\"><p class=\"kicker\">" + esc(T("next")) + " · " + esc(Core.subjectLabel(next.subject, lang())) + " · " + esc(next.grade || "") + "</p>";
      html += "<h1>" + esc(nameOf(next)) + "</h1>";
      html += "<div class=\"next-row\"><div><b class=\"pct\">" + pct(nowAcc) + "</b><span>" + esc(T("recentN", { n: next.scored })) + "</span></div>";
      if (next.direction) {
        html += "<div class=\"trend-note\" data-dir=\"" + esc(next.direction) + "\"><strong>" + esc(arrow(next.direction) + " " + trendWord(next.direction)) + "</strong>";
        if (next.priorAccuracy != null) html += "<small>" + esc(T("was", { p: pct(next.priorAccuracy) })) + "</small>";
        html += "</div>";
      }
      html += "</div>";
      html += "<a class=\"next-go\" href=\"" + esc(href) + "\">" + esc(T("nextDo")) + "</a></section>";
    } else {
      html += "<section class=\"next good\"><h1>" + esc(child.nickname) + "</h1><p>" + esc(T("needsNone")) + "</p></section>";
    }
    html += "<section class=\"card\"><h2>" + esc(T("subjects")) + "</h2>" + report.subjects.map(function (s) {
      var a = subjectShown(s);
      var p = a == null ? 0 : Math.round(a * 100);
      var trend = s.direction && s.priorAccuracy != null && s.latestAccuracy != null ? "<small class=\"sub-trend\" data-dir=\"" + esc(s.direction) + "\">" + esc(arrow(s.direction) + " " + pct(s.priorAccuracy) + " → " + pct(s.latestAccuracy)) + "</small>" : "";
      return "<div class=\"bar-row\"><span>" + esc(Core.subjectLabel(s.subject, lang())) + trend + "</span><div class=\"track\"><i style=\"width:" + p + "%\" data-band=\"" + band(a) + "\"></i></div><b>" + pct(a) + "</b></div>";
    }).join("") + "</section>";
    var rest = (report.needsWork || []).filter(function (t) { return !next || t.id !== next.id; });
    html += "<section class=\"card\"><h2>" + esc(T("needs")) + "</h2>";
    if (!rest.length) html += "<p class=\"empty\">" + esc(T("needsNone")) + "</p>";
    else html += "<div class=\"need\">" + rest.slice(0, 6).map(function (t) {
      var mark = (t.direction ? arrow(t.direction) + " " : "") + pct(shown(t));
      return "<a href=\"" + esc(Core.practiceHref(t.grade, t.id)) + "\"><span><strong>" + esc(nameOf(t)) + "</strong><small>" + esc(Core.subjectLabel(t.subject, lang())) + " · " + esc(T("attemptsN", { n: t.scored })) + "</small></span><em data-dir=\"" + esc(t.direction || "") + "\">" + esc(mark) + "</em><span class=\"go\">" + esc(T("practise")) + "</span></a>";
    }).join("") + "</div>";
    html += "</section>";
    var scoredSum = report.topics.reduce(function (s, t) { return s + t.scored; }, 0);
    var acc = scoredSum ? report.topics.reduce(function (s, t) { return s + t.credit; }, 0) / scoredSum : null;
    html += "<section class=\"card\"><div class=\"stats\"><div class=\"stat\"><b>" + report.bloomed + "</b><span>" + esc(T("bloomed")) + "</span></div><div class=\"stat\"><b>" + report.attemptCount + "</b><span>" + esc(T("attempts")) + "</span></div><div class=\"stat\"><b>" + pct(isFinite(acc) ? acc : null) + "</b><span>" + esc(T("accuracy")) + "</span></div></div></section>";
    var bySub = {};
    report.topics.filter(function (t) { return t.scored; }).forEach(function (t) { (bySub[t.subject] = bySub[t.subject] || []).push(t); });
    html += "<section class=\"card\"><h2>" + esc(T("heat")) + "</h2><div class=\"heat\">" + Object.keys(bySub).map(function (sid) {
      return "<div><div class=\"heat-subj\">" + esc(Core.subjectLabel(sid, lang())) + "</div><div class=\"chips\">" + bySub[sid].map(function (t) {
        return "<span class=\"chip\" data-band=\"" + band(shown(t)) + "\">" + esc(nameOf(t)) + " " + pct(shown(t)) + "</span>";
      }).join("") + "</div></div>";
    }).join("") + "</div></section>";
    html += "<section class=\"card\"><h2>" + esc(T("checkups")) + "</h2>";
    if (!state.checkups.length) html += "<p class=\"empty\">" + esc(T("checkupNone")) + "</p>";
    else html += "<ul class=\"checkups\">" + state.checkups.map(function (c) {
      return "<li>" + esc(T("checkupRow", { s: Core.subjectLabel(c.subject, lang()), p: c.pct == null ? "—" : c.pct, d: dateOf(c.finished) })) + "</li>";
    }).join("") + "</ul>";
    html += "<p class=\"hint\">" + esc(T("rule")) + "</p></section>";
    return html;
  }

  function shell() {
    var L = lang();
    document.documentElement.lang = L === "en" ? "en" : "zh-Hans";
    document.title = "Bloomastery · " + T("title");
    var slot = document.querySelector("[data-lang-slot]");
    if (slot && window.GardenI18n) slot.innerHTML = GardenI18n.toggleHTML(null);
    var back = document.querySelector("[data-back]");
    if (back) back.textContent = T("back");
    var root = main();
    var demo = new URLSearchParams(location.search).get("demo") === "1";
    var html = "";
    if (demo) html += "<p class=\"sample\">" + esc(T("sample")) + "</p>";
    if (state.mode === "login") {
      root.innerHTML = html + "<section class=\"card gate-card\"><h1>" + esc(T("loginTitle")) + "</h1><p>" + esc(T("loginBody")) + "</p><button type=\"button\" id=\"dash-login\">" + esc(T("login")) + "</button></section>";
      var b = document.getElementById("dash-login");
      if (b) b.onclick = function () { if (window.CloudAuth && CloudAuth.open) CloudAuth.open("in"); else location.href = "auth.html"; };
      return;
    }
    if (state.mode === "loading") { root.innerHTML = html + "<p class=\"lead\">" + esc(T("loading")) + "</p>"; return; }
    if (state.mode === "error") {
      root.innerHTML = html + "<section class=\"card gate-card\"><p>" + esc(T("loadFail")) + "</p><button type=\"button\" id=\"dash-retry\">" + esc(T("retry")) + "</button></section>";
      var retry = document.getElementById("dash-retry");
      if (retry) retry.onclick = function () { bootLive().catch(function () { state.mode = "error"; shell(); }); };
      return;
    }
    if (!state.children.length) {
      root.innerHTML = html + "<section class=\"card gate-card\"><h1>" + esc(T("noKidsTitle")) + "</h1><p>" + esc(T("noKids")) + "</p><button type=\"button\" id=\"dash-add\">" + esc(T("addChild")) + "</button></section>";
      var add = document.getElementById("dash-add");
      if (add) add.onclick = function () { if (window.CloudAuth && CloudAuth.open) CloudAuth.open("kids"); };
      return;
    }
    html += "<div class=\"kids\" role=\"group\">" + state.children.map(function (c) {
      return "<button type=\"button\" class=\"kid\" data-child=\"" + esc(c.id) + "\" aria-pressed=\"" + (c.id === state.childId) + "\">" + esc((c.avatar || "🌱") + " " + c.nickname) + "</button>";
    }).join("") + "</div>";
    var child = state.children.filter(function (c) { return c.id === state.childId; })[0] || state.children[0];
    html += renderReport(child);
    root.innerHTML = html;
    root.onclick = function (e) {
      var k = e.target.closest && e.target.closest("[data-child]");
      if (!k) return;
      state.childId = k.getAttribute("data-child");
      if (demo) applyDemo(); else loadChild(state.childId);
    };
  }

  function applyDemo() {
    var pack = window.BloomDemo.pack(state.childId);
    state.topicIndex = pack.topics;
    state.report = Core.summarise({ topics: pack.topics, progress: pack.progress, diagnostics: pack.diagnostics });
    state.checkups = state.report.checkups || [];
    state.mode = "ready";
    shell();
  }

  function localPlacement(sid) {
    var bind = null;
    try { bind = JSON.parse(localStorage.getItem("anna-garden.cloud.bind.v1") || "null"); } catch (e) {}
    if (bind && bind.sid && bind.sid !== sid) return [];
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || !/\.placement\.v1$/.test(k)) continue;
        var o = JSON.parse(localStorage.getItem(k) || "null");
        if (o && o.kind === "placement") out.push({ storage_key: k, data: o });
      }
    } catch (e2) {}
    return out;
  }
  async function loadChild(sid) {
    var client = window.CloudAuth && CloudAuth.client && CloudAuth.client();
    if (!client) return;
    state.mode = "loading";
    shell();
    var prog = await client.from("progress").select("kp_id,subject,grade,mastered,score,answered,data").eq("student_id", sid).limit(2000);
    var diag = await client.from("diagnostic_results").select("grade,attempts,last_at,data,storage_key").eq("student_id", sid);
    if (prog.error) { state.mode = "ready"; state.report = Core.summarise({ topics: state.topicIndex, progress: [], diagnostics: localPlacement(sid) }); state.checkups = []; shell(); return; }
    var rows = (diag.data || []).concat(localPlacement(sid));
    state.report = Core.summarise({ topics: state.topicIndex, progress: prog.data || [], diagnostics: rows });
    state.checkups = state.report.checkups || [];
    state.mode = "ready";
    shell();
  }

  async function bootLive() {
    var auth = window.CloudAuth;
    if (!auth || !auth.enabled) { state.mode = "login"; shell(); return; }
    if (!auth.signedIn || !auth.signedIn()) { state.mode = "login"; shell(); return; }
    var client = auth.client();
    var kids = await client.from("students").select("id,nickname,avatar,created_at").order("created_at");
    if (kids.error) { state.mode = "error"; state.children = []; shell(); return; }
    state.children = kids.data || [];
    state.childId = state.children.length ? state.children[0].id : null;
    if (!state.childId) { state.mode = "ready"; shell(); return; }
    await loadChild(state.childId);
  }

  function boot() {
    var demo = new URLSearchParams(location.search).get("demo") === "1";
    if (demo && window.BloomDemo) {
      state.children = BloomDemo.children;
      state.childId = BloomDemo.children[0].id;
      applyDemo();
      return;
    }
    state.mode = "loading";
    shell();
    window.addEventListener("bloom:ready", function () { bootLive().catch(function () { state.mode = "login"; shell(); }); });
    window.addEventListener("bloom:student", function () {
      if (new URLSearchParams(location.search).get("demo") === "1") return;
      bootLive().catch(function () { state.mode = "login"; shell(); });
    });
    if (window.CloudAuth && CloudAuth.ready && CloudAuth.ready()) bootLive().catch(function () { state.mode = "login"; shell(); });
  }
  document.addEventListener("garden:lang", function () { if (state.mode !== "loading") shell(); });
  fetch("assets/parent/topic-index.json").then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
    if (!Array.isArray(rows) || !rows.length) return;
    state.topicIndex = rows;
    if (state.mode === "ready") shell();
  }).catch(function () {});
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
