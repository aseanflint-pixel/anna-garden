/* 花园阶梯 / Garden ladder. A short adaptive placement for one grade and subject.
   Only runs when window.GARDEN_GRADE matches a spec and the question bank is loaded. */
(function () {
  "use strict";
  var L = window.PlacementLadder;
  var specs = window.PLACEMENT_SPECS || [];
  if (!L || !specs.length) return;
  var grade = window.GARDEN_GRADE || "";
  var spec = null;
  for (var i = 0; i < specs.length; i++) if (specs[i].grade === grade) spec = specs[i];
  if (!spec) return;

  var KEY = "anna-garden." + grade.toLowerCase() + ".placement.v1";
  var TX = {
    zh: {
      btn: "🌱 花园阶梯", kicker: "摸底卷", title: "花园阶梯",
      lead: "八项数学，每阶两题，大约 " + spec.minutes + " 分钟。两题都对就往上爬一阶。有一题没对，这一项就停在这里。只有最高的一阶也过了，才算学会。",
      start: "开始爬", again: "再爬一次", resume: "接着爬",
      past: "以前的阶梯", none: "还没有爬过。",
      easy: "简单", medium: "中等", hard: "难",
      of: "第 {i} 项，共 {n} 项",
      check: "走一阶", type: "把答案写在这里",
      right: "对了", wrong: "这题没对",
      up: "两题都对，往上走一阶。",
      top: "最高阶也过了。",
      stop: "这一项先停在这里。",
      next: "下一项",
      result: "阶梯结果",
      strengths: "开了的花", improve: "还要浇水",
      noneYet: "还没有爬到最高阶，没关系。",
      dash: "家长看板也能看到",
      back: "← 回到花园",
      close: "关闭"
    },
    en: {
      btn: "🌱 Garden ladder", kicker: "Placement", title: "Garden ladder",
      lead: "Eight maths skills, two questions a step, about " + spec.minutes + " minutes. Two right and you climb. One miss and that skill stops. It counts as mastered only when the top step is passed.",
      start: "Start climbing", again: "Climb again", resume: "Carry on",
      past: "Earlier climbs", none: "No climbs yet.",
      easy: "Easy", medium: "Medium", hard: "Hard",
      of: "Skill {i} of {n}",
      check: "Try this step", type: "Write the answer here",
      right: "Right", wrong: "Not this time",
      up: "Both right. Up one step.",
      top: "The top step is passed.",
      stop: "This skill stops here.",
      next: "Next skill",
      result: "Ladder result",
      strengths: "In bloom", improve: "Needs water",
      noneYet: "Nothing has reached the top step yet. That's fine.",
      dash: "The parent dashboard shows this too",
      back: "← Back to the garden",
      close: "Close"
    }
  };
  function lang() {
    try { if (window.GardenI18n && GardenI18n.ui() === "en") return "en"; } catch (e) {}
    return "zh";
  }
  function T(k, vars) {
    var s = (TX[lang()] && TX[lang()][k]) || TX.zh[k] || k;
    return String(s).replace(/\{(\w+)\}/g, function (m, n) { return vars && vars[n] != null ? vars[n] : m; });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function skillMeta(id) {
    for (var i = 0; i < spec.skills.length; i++) if (spec.skills[i].topic_id === id) return spec.skills[i];
    return { topic_id: id, name_zh: id, name_en: id };
  }
  function skillName(id) { var s = skillMeta(id); return lang() === "en" ? s.name_en : s.name_zh; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || "null");
      if (o && o.kind === "placement" && Array.isArray(o.attempts)) return o;
    } catch (e) {}
    return { kind: "placement", spec: spec.id, attempts: [], current: null };
  }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var st = load();
  function bank() { return window.PRACTICE_BANK || { questions: [], byTopic: {} }; }
  function isAuto(q) {
    if (!q) return false;
    if (q.mode === "choice" || q.mode === "exact") return true;
    if (q.mode === "multi") return !(q.parts || []).some(function (p) { return p.kind === "parent"; });
    return false;
  }
  function usedIds(run) {
    var u = {};
    Object.keys(run.skills || {}).forEach(function (id) {
      var levels = run.skills[id].levels || {};
      Object.keys(levels).forEach(function (lv) { (levels[lv].ids || []).forEach(function (qid) { u[qid] = 1; }); });
    });
    (run.queued || []).forEach(function (qid) { u[qid] = 1; });
    return u;
  }
  function pick(run) {
    var b = bank();
    var id = L.topic(run);
    var lv = L.levelName(run);
    var used = usedIds(run);
    var pool = ((b.byTopic && b.byTopic[id]) || []).map(function (i) { return b.questions[i]; }).filter(function (q) {
      return isAuto(q) && q.diff === lv && !used[q.id];
    });
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var ids = pool.slice(0, run.perLevel).map(function (q) { return q.id; });
    L.arm(run, ids);
    var skill = run.skills[id] || (run.skills[id] = { topic_id: id, reached: "none", mastered: false, levels: {} });
    var bucket = skill.levels[lv] || (skill.levels[lv] = { asked: 0, right: 0, ids: [] });
    bucket.ids = ids.slice();
    return ids;
  }
  function qById(id) {
    var b = bank();
    if (b.idIndex && typeof b.idIndex[id] === "number") return b.questions[b.idIndex[id]];
    for (var i = 0; i < (b.questions || []).length; i++) if (b.questions[i].id === id) return b.questions[i];
    return null;
  }

  var view = "home", lastBeat = null;
  function box() { return document.querySelector("#modal"); }
  function close() {
    var b = box(); if (!b) return;
    b.hidden = true; b.innerHTML = "";
    document.body.classList.remove("modal-open");
  }
  function shell(inner) {
    var b = box(); if (!b) return;
    b.hidden = false;
    document.body.classList.add("modal-open");
    var langBar = window.GardenI18n ? GardenI18n.toggleHTML(spec.subject) : "";
    b.innerHTML = "<div class=\"modal-backdrop\" data-ladder-close=\"1\"></div><div class=\"modal-card practice-mode ladder-card\" role=\"dialog\" aria-modal=\"true\">" +
      "<button class=\"modal-x\" type=\"button\" data-ladder-close=\"1\" aria-label=\"" + esc(T("close")) + "\">×</button><div class=\"modal-lang\">" + langBar + "</div>" + inner + "</div>";
    b.onclick = onClick;
  }
  function steps(reached) {
    var rank = { none: 0, easy: 1, medium: 2, hard: 3 }[reached] || 0;
    return "<span class=\"ladder-steps\">" + ["easy", "medium", "hard"].map(function (lv, i) {
      return "<i class=\"" + (i < rank ? "on" : "") + "\">" + esc(T(lv)) + "</i>";
    }).join("") + "</span>";
  }
  function home() {
    view = "home";
    var cur = st.current && !st.current.finished;
    var past = (st.attempts || []).slice().reverse();
    var h = "<div class=\"practice-head\"><div class=\"titles\"><div class=\"kicker\">" + esc(T("kicker")) + "</div><h2>" + esc(T("title")) + "</h2></div></div>";
    h += "<p class=\"ladder-lead\">" + esc(T("lead")) + "</p>";
    h += "<button type=\"button\" class=\"btn-submit\" data-ladder=\"" + (cur ? "resume" : "start") + "\">" + esc(T(cur ? "resume" : "start")) + "</button>";
    h += "<h3 class=\"ladder-h\">" + esc(T("past")) + "</h3>";
    h += past.length ? past.map(function (a, i) {
      var bloom = (a.skills || []).filter(function (s) { return s.reached === "hard"; }).length;
      return "<button type=\"button\" class=\"ladder-past\" data-ladder-past=\"" + (past.length - 1 - i) + "\">" + esc(when(a.finished)) + " · " + bloom + "</button>";
    }).join("") : "<p class=\"ladder-lead\">" + esc(T("none")) + "</p>";
    shell(h);
  }
  function when(ms) {
    var d = new Date(ms || Date.now());
    try { return new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(d); }
    catch (e) { return ""; }
  }
  function ensure() {
    var run = st.current;
    if (!run || L.currentQuestion(run)) return;
    if (L.topic(run)) pick(run);
  }
  function question() {
    view = "q";
    var run = st.current;
    if (!run || run.finished) { result(L.snapshot(run)); return; }
    ensure();
    var qid = L.currentQuestion(run);
    var q = qById(qid);
    var id = L.topic(run);
    if (!q || !id) { result(L.snapshot(run)); return; }
    var h = "<div class=\"practice-head\"><div class=\"titles\"><div class=\"kicker\">" + esc(T("of", { i: run.cursor + 1, n: run.order.length })) + "</div><h2>" + esc(skillName(id)) + "</h2></div></div>";
    h += "<p class=\"ladder-level\">" + esc(T(L.levelName(run))) + " · " + (run.qIndex + 1) + "/" + run.perLevel + "</p>";
    h += steps(run.skills[id] ? run.skills[id].reached : "none");
    var G = window.GardenCheck;
    h += "<div class=\"q-stem\">" + (G ? G.richText(q.stem) : esc(q.stem)) + "</div>";
    if (q.mode === "choice") {
      var perm = run.perm && run.perm[qid];
      if (!perm) {
        perm = q.options.map(function (_, k) { return k; });
        for (var i = perm.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
        run.perm = run.perm || {}; run.perm[qid] = perm; save(st);
      }
      h += "<ol class=\"opts\">" + perm.map(function (k, pos) {
        return "<li><button type=\"button\" class=\"opt\" data-ladder-pick=\"" + k + "\"><b>(" + (pos + 1) + ")</b> " + (G ? G.richText(q.options[k]) : esc(q.options[k])) + "</button></li>";
      }).join("") + "</ol>";
    } else {
      h += "<div class=\"exact\"><input type=\"text\" class=\"exact-in ladder-in\" autocomplete=\"off\" placeholder=\"" + esc(T("type")) + "\"><button type=\"button\" class=\"btn-submit\" data-ladder=\"check\">" + esc(T("check")) + "</button></div>";
    }
    if (lastBeat) h += "<p class=\"ladder-beat\">" + esc(lastBeat) + "</p>";
    shell(h);
    var input = box() && box().querySelector(".ladder-in");
    if (input) input.focus();
  }
  function grade(q, raw) {
    if (q.mode === "choice") return Number(raw) === q.answer_index ? "right" : "wrong";
    var G = window.GardenCheck;
    if (!G) return "wrong";
    if (q.mode === "exact") return G.checkExact(q, raw) === "right" ? "right" : "wrong";
    var vals = String(raw || "").split("|");
    var ok = (q.parts || []).every(function (p, i) { return p.kind === "parent" || G.checkExact(p, vals[i] || "") === "right"; });
    return ok ? "right" : "wrong";
  }
  function give(result) {
    var run = st.current;
    var qid = L.currentQuestion(run);
    lastBeat = T(result === "right" ? "right" : "wrong");
    var step = L.answer(run, result, Date.now());
    if (step.advanced) {
      lastBeat = step.passed ? (step.reached === "hard" ? T("top") : T("up")) : T("stop");
      if (step.finished) {
        var snap = L.snapshot(run);
        st.attempts = (st.attempts || []).concat([snap]).slice(-10);
        st.current = null;
        save(st);
        resultView(snap);
        return;
      }
    }
    save(st);
    if (step.advanced) beatThenNext(); else question();
  }
  function beatThenNext() {
    question();
  }
  function resultView(snap) {
    view = "r";
    var skills = snap.skills || [];
    var bloom = skills.filter(function (s) { return s.reached === "hard"; });
    var water = skills.filter(function (s) { return s.reached !== "hard"; });
    function row(s) {
      return "<li><b>" + esc(skillName(s.topic_id)) + "</b>" + steps(s.reached) + "<span>" + esc(L.line(s.reached, lang())) + "</span></li>";
    }
    var h = "<div class=\"practice-head\"><div class=\"titles\"><div class=\"kicker\">" + esc(T("kicker")) + "</div><h2>" + esc(T("result")) + "</h2></div></div>";
    h += "<p class=\"ladder-when\">" + esc(when(snap.finished)) + "</p>";
    h += "<h3 class=\"ladder-h\">" + esc(T("strengths")) + "</h3>";
    h += bloom.length ? "<ul class=\"ladder-list\">" + bloom.map(row).join("") + "</ul>" : "<p class=\"ladder-lead\">" + esc(T("noneYet")) + "</p>";
    h += "<h3 class=\"ladder-h\">" + esc(T("improve")) + "</h3><ul class=\"ladder-list\">" + water.map(row).join("") + "</ul>";
    h += "<p class=\"ladder-lead\"><a href=\"parent.html\">" + esc(T("dash")) + "</a></p>";
    h += "<button type=\"button\" class=\"btn-submit\" data-ladder=\"start\">" + esc(T("again")) + "</button>";
    h += "<button type=\"button\" class=\"ladder-back\" data-ladder=\"home\">" + esc(T("back")) + "</button>";
    shell(h);
  }
  function onClick(e) {
    if (e.target.closest("[data-lang]")) { setTimeout(function () { if (view === "q") question(); else if (view === "r") return; else home(); }, 0); return; }
    if (e.target.closest("[data-ladder-close]")) { close(); return; }
    var past = e.target.closest("[data-ladder-past]");
    if (past) { resultView(st.attempts[Number(past.getAttribute("data-ladder-past"))]); return; }
    var pickBtn = e.target.closest("[data-ladder-pick]");
    if (pickBtn && view === "q") {
      var q = qById(L.currentQuestion(st.current));
      give(grade(q, pickBtn.getAttribute("data-ladder-pick")));
      return;
    }
    var act = e.target.closest("[data-ladder]");
    if (!act) return;
    var name = act.getAttribute("data-ladder");
    if (name === "home") { lastBeat = null; home(); return; }
    if (name === "start") {
      st.current = L.begin(spec, Date.now());
      lastBeat = null;
      save(st);
      question();
      return;
    }
    if (name === "resume") { question(); return; }
    if (name === "check") {
      var input = box().querySelector(".ladder-in");
      var q2 = qById(L.currentQuestion(st.current));
      if (!input || !String(input.value || "").trim()) { if (input) input.focus(); return; }
      give(grade(q2, input.value));
    }
  }
  function launch() {
    st = load();
    if (location.hash === "#ladder" && st.current && !st.current.finished) question();
    else home();
  }
  function mount() {
    var diag = document.getElementById("btn-diag");
    if (!diag || document.getElementById("btn-ladder")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "btn-ladder";
    b.textContent = T("btn");
    diag.insertAdjacentElement("afterend", b);
    b.addEventListener("click", launch);
  }
  document.addEventListener("garden:lang", function () {
    var b = document.getElementById("btn-ladder"); if (b) b.textContent = T("btn");
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  window.addEventListener("load", function () { if (location.hash === "#ladder") launch(); });
})();
