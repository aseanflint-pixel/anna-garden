/* Owner console. Not linked from the garden. The database refuses anyone who is not in public.admins. */
(function () {
  "use strict";
  var TX = {
    zh: {
      title: "管理", loginTitle: "请用管理员账号登录", login: "登录",
      denied: "这个页面只给网站管理员。普通家长账号打不开这里的数字。",
      loading: "正在读取…",
      fail: "读不到管理数据。如果迁移还没在数据库里运行，这里会是空的。",
      parents: "家长账号", children: "孩子", placed: "做过阶梯的孩子",
      signups: "近 30 天注册", none: "还没有。",
      sources: "注册来源", sourcesWait: "来源人数要等新的 SQL 在数据库里运行之后才有。这里只显示人数。",
      src_xhs: "小红书", src_friend: "朋友推荐", src_school: "学校或老师", src_search: "搜索引擎",
      src_meta: "Facebook / Instagram", src_whatsapp: "WhatsApp 群", src_other: "其他", src_skip: "先不填", src_unset: "还没填",
      weak: "各项还没到最高阶的人数",
      weakMeta: "{stuck} 人未学会 · 共 {n} 人",
      feedback: "家长反馈",
      when: "时间", who: "账号", where: "页面", note: "内容"
    },
    en: {
      title: "Admin", loginTitle: "Sign in with an admin account", login: "Log in",
      denied: "This page is only for the site owner. A parent account cannot see these numbers.",
      loading: "Loading…",
      fail: "The admin figures could not be read. They stay empty until the migration has been run.",
      parents: "Parent accounts", children: "Children", placed: "Children who did the ladder",
      signups: "Sign-ups, last 30 days", none: "None yet.",
      sources: "Where sign-ups came from", sourcesWait: "Source counts appear after the new SQL has been run. Only counts are shown.",
      src_xhs: "Xiaohongshu", src_friend: "A friend", src_school: "School or teacher", src_search: "A search engine",
      src_meta: "Facebook or Instagram", src_whatsapp: "A WhatsApp group", src_other: "Other", src_skip: "Skipped", src_unset: "Not answered",
      weak: "Pupils who have not reached the top step",
      weakMeta: "{stuck} not mastered · {n} pupils",
      feedback: "Parent feedback",
      when: "Time", who: "Account", where: "Page", note: "Message"
    }
  };
  function lang() {
    try { if (window.GardenI18n) return GardenI18n.ui() === "en" ? "en" : "zh"; } catch (e) {}
    return document.documentElement.lang === "en" ? "en" : "zh";
  }
  function T(k, vars) {
    var s = (TX[lang()] || TX.zh)[k] || k;
    return String(s).replace(/\{(\w+)\}/g, function (m, n) { return vars && vars[n] != null ? vars[n] : m; });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var names = {}, state = { mode: "loading", overview: null, feedback: [] };
  function main() { return document.querySelector("main"); }
  function paintChrome() {
    document.documentElement.lang = lang() === "en" ? "en" : "zh-Hans";
    document.title = "Bloomastery · " + T("title");
    var slot = document.querySelector("[data-lang-slot]");
    if (slot && window.GardenI18n) slot.innerHTML = GardenI18n.toggleHTML(null);
  }
  function topicName(id) {
    var t = names[id];
    if (!t) return id;
    return lang() === "en" ? t.name_en : t.name_zh;
  }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    try { return new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "zh-CN", { timeZone: "Asia/Singapore", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(d); }
    catch (e) { return String(iso); }
  }
  function render() {
    paintChrome();
    var root = main();
    if (state.mode === "login") {
      root.innerHTML = "<section class=\"card\"><h1>" + esc(T("loginTitle")) + "</h1><button class=\"pri\" type=\"button\" id=\"admin-login\">" + esc(T("login")) + "</button></section>";
      var b = document.getElementById("admin-login");
      if (b) b.onclick = function () { if (window.CloudAuth && CloudAuth.open) CloudAuth.open("in"); };
      return;
    }
    if (state.mode === "denied") { root.innerHTML = "<section class=\"card\"><h1>" + esc(T("title")) + "</h1><p>" + esc(T("denied")) + "</p></section>"; return; }
    if (state.mode === "loading") { root.innerHTML = "<p class=\"lead\">" + esc(T("loading")) + "</p>"; return; }
    if (state.mode === "fail") { root.innerHTML = "<section class=\"card\"><p>" + esc(T("fail")) + "</p></section>"; return; }
    var o = state.overview || {};
    var signups = o.signups || [];
    var max = signups.reduce(function (n, d) { return Math.max(n, d.n || 0); }, 1);
    var weak = o.weak_skills || [];
    var html = "<h1>" + esc(T("title")) + "</h1>";
    html += "<div class=\"stats\"><div class=\"stat\"><b>" + (o.parents || 0) + "</b><span>" + esc(T("parents")) + "</span></div><div class=\"stat\"><b>" + (o.children || 0) + "</b><span>" + esc(T("children")) + "</span></div><div class=\"stat\"><b>" + (o.placement_children || 0) + "</b><span>" + esc(T("placed")) + "</span></div></div>";
    html += "<section class=\"card\"><h2>" + esc(T("signups")) + "</h2>";
    html += signups.length ? signups.map(function (d) {
      var w = Math.round(100 * (d.n || 0) / max);
      return "<div class=\"bar-row\"><span>" + esc(d.day) + "</span><div class=\"track\"><i style=\"width:" + w + "%\"></i></div><b>" + (d.n || 0) + "</b></div>";
    }).join("") : "<p class=\"note\">" + esc(T("none")) + "</p>";
    html += "</section>" + sourceCard(o.sources) + "<section class=\"card\"><h2>" + esc(T("weak")) + "</h2>";
    html += weak.length ? "<table><tbody>" + weak.map(function (s) {
      var stuck = (s.pupils || 0) - (s.mastered || 0);
      return "<tr><td><b>" + esc(topicName(s.topic_id)) + "</b><div class=\"note\">" + esc(T("weakMeta", { stuck: stuck, n: s.pupils })) + "</div></td></tr>";
    }).join("") + "</tbody></table>" : "<p class=\"note\">" + esc(T("none")) + "</p>";
    html += "</section><section class=\"card\"><h2>" + esc(T("feedback")) + "</h2>";
    html += state.feedback.length ? "<table><thead><tr><th>" + esc(T("when")) + "</th><th>" + esc(T("who")) + "</th><th>" + esc(T("note")) + "</th></tr></thead><tbody>" + state.feedback.map(function (f) {
      return "<tr><td>" + esc(when(f.created_at)) + "<div class=\"note\">" + esc(f.lang || "") + " · " + esc(f.page || "") + "</div></td><td>" + esc(f.email || "") + "</td><td class=\"msg\">" + esc(f.message || "") + "</td></tr>";
    }).join("") + "</tbody></table>" : "<p class=\"note\">" + esc(T("none")) + "</p>";
    html += "</section>";
    root.innerHTML = html;
  }
  function sourceName(code) {
    var key = "src_" + (code || "unset");
    var pack = TX[lang()] || TX.zh;
    return pack[key] || code || pack.src_unset;
  }
  function sourceCard(rows) {
    var html = "<section class=\"card\"><h2>" + esc(T("sources")) + "</h2>";
    if (!Array.isArray(rows)) return html + "<p class=\"note\">" + esc(T("sourcesWait")) + "</p></section>";
    if (!rows.length) return html + "<p class=\"note\">" + esc(T("none")) + "</p></section>";
    var max = rows.reduce(function (n, d) { return Math.max(n, d.n || 0); }, 1);
    html += rows.map(function (d) {
      var w = Math.round(100 * (d.n || 0) / max);
      return "<div class=\"bar-row source\"><span>" + esc(sourceName(d.source)) + "</span><div class=\"track\"><i style=\"width:" + w + "%\"></i></div><b>" + (Number(d.n) || 0) + "</b></div>";
    }).join("");
    return html + "</section>";
  }
  function denied(err) {
    var m = String((err && err.code) || "") + " " + String((err && err.message) || "");
    return /42501|not admin|permission denied/i.test(m);
  }
  async function load() {
    var auth = window.CloudAuth;
    if (!auth || !auth.signedIn || !auth.signedIn()) { state.mode = "login"; render(); return; }
    var client = auth.client();
    state.mode = "loading";
    render();
    var overview = await client.rpc("admin_overview");
    if (overview.error) { state.mode = denied(overview.error) ? "denied" : "fail"; render(); return; }
    var notes = await client.rpc("admin_feedback");
    if (notes.error) { state.mode = denied(notes.error) ? "denied" : "fail"; render(); return; }
    state.overview = overview.data || {};
    state.feedback = Array.isArray(notes.data) ? notes.data : [];
    state.mode = "ready";
    render();
  }
  document.addEventListener("garden:lang", function () { render(); });
  fetch("assets/parent/topic-index.json").then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
    (rows || []).forEach(function (t) { if (t && t.id) names[t.id] = t; });
    if (state.mode === "ready") render();
  }).catch(function () {});
  function boot() {
    window.addEventListener("bloom:ready", function () { load().catch(function () { state.mode = "fail"; render(); }); });
    window.addEventListener("bloom:student", function () { load().catch(function () { state.mode = "fail"; render(); }); });
    if (window.CloudAuth && CloudAuth.ready && CloudAuth.ready()) load().catch(function () { state.mode = "fail"; render(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
