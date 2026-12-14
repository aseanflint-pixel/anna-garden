/* A visible feedback button. Signed-in parents insert one row; they cannot read or edit it.
   The site owner reads public.feedback in the Supabase SQL editor. */
(function () {
  "use strict";
  var TX = {
    zh: {
      btn: "反馈", title: "告诉老师",
      note: "哪里不好用、哪道题奇怪、或者你希望看到什么，写在这里。只有网站管理员能看到。",
      ph: "写几句就好", send: "发送", sent: "收到了，谢谢。",
      need: "请先登录家长账号，再发送。", login: "登录",
      close: "关闭", empty: "请先写一句话。",
      fail: "这次没送出去。请稍后再试，或发邮件到 privacy@bloomastery.com。"
    },
    en: {
      btn: "Feedback", title: "Tell us",
      note: "What was awkward, which question looked wrong, or what you wish you could see. Only the site owner can read this.",
      ph: "A few words is enough", send: "Send", sent: "Got it. Thank you.",
      need: "Please log in with the parent account, then send.", login: "Log in",
      close: "Close", empty: "Please write something first.",
      fail: "That didn't send. Try again later, or email privacy@bloomastery.com."
    }
  };
  function lang() {
    try { if (window.GardenI18n && GardenI18n.ui() === "en") return "en"; } catch (e) {}
    return document.documentElement.lang === "en" ? "en" : "zh";
  }
  function T(k) { return (TX[lang()] && TX[lang()][k]) || TX.zh[k]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var box = null, msg = "";
  function signedIn() { return !!(window.CloudAuth && CloudAuth.signedIn && CloudAuth.signedIn()); }
  function paint() {
    if (!box) return;
    var body = "<h2>" + esc(T("title")) + "</h2><p>" + esc(T("note")) + "</p>";
    if (!signedIn()) body += "<p class=\"bloom-fb-msg\">" + esc(T("need")) + "</p><button type=\"button\" class=\"bloom-fb-pri\" data-fb=\"login\">" + esc(T("login")) + "</button>";
    else body += "<textarea maxlength=\"2000\" placeholder=\"" + esc(T("ph")) + "\"></textarea><button type=\"button\" class=\"bloom-fb-pri\" data-fb=\"send\">" + esc(T("send")) + "</button>";
    if (msg) body += "<p class=\"bloom-fb-msg\">" + esc(msg) + "</p>";
    body += "<button type=\"button\" class=\"bloom-fb-quiet\" data-fb=\"close\">" + esc(T("close")) + "</button>";
    box.innerHTML = "<div class=\"bloom-fb-back\" data-fb=\"close\"></div><div class=\"bloom-fb-card\">" + body + "</div>";
  }
  function open() { msg = ""; if (!box) return; box.hidden = false; paint(); var ta = box.querySelector("textarea"); if (ta) ta.focus(); }
  async function send() {
    var ta = box.querySelector("textarea");
    var text = ta ? ta.value.trim() : "";
    if (!text) { msg = T("empty"); paint(); return; }
    var auth = window.CloudAuth;
    var client = auth && auth.client && auth.client();
    if (!client || !signedIn()) { msg = T("need"); paint(); return; }
    var sess = await client.auth.getSession();
    var user = sess && sess.data && sess.data.session && sess.data.session.user;
    if (!user) { msg = T("need"); paint(); return; }
    var r = await client.from("feedback").insert({ owner_id: user.id, message: text.slice(0, 2000), page: (location.pathname || "") + (location.search || ""), lang: lang() });
    if (r.error) { msg = T("fail"); paint(); return; }
    msg = T("sent");
    paint();
    var area = box.querySelector("textarea"); if (area) area.value = "";
  }
  function mount() {
    if (box) return;
    box = document.createElement("div");
    box.className = "bloom-fb";
    box.hidden = true;
    document.body.appendChild(box);
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-fb]");
      if (!b) return;
      var act = b.getAttribute("data-fb");
      if (act === "close") { box.hidden = true; return; }
      if (act === "login") { if (window.CloudAuth && CloudAuth.open) CloudAuth.open("in"); box.hidden = true; return; }
      if (act === "send") send();
    });
    if (document.getElementById("save-bar") && !document.querySelector(".bloom-fb-btn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bloom-fb-btn";
      btn.textContent = T("btn");
      btn.addEventListener("click", open);
      document.body.appendChild(btn);
    }
    document.querySelectorAll("[data-feedback]").forEach(function (el) {
      el.textContent = T("btn");
      el.addEventListener("click", open);
    });
    if (location.hash === "#feedback") open();
  }
  document.addEventListener("garden:lang", function () {
    var b = document.querySelector(".bloom-fb-btn"); if (b) b.textContent = T("btn");
    var h = document.querySelector("[data-feedback]"); if (h) h.textContent = T("btn");
    if (box && !box.hidden) paint();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
