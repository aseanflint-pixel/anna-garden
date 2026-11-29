/* 种植类别（安安花园 / 小树）：每个年级种一类植物，每个知识点对应一种真实植物。
   - 已学会：花盆里换成这种植物的照片；点花盆打开植物卡（照片 + 介绍 + 照片来源）。
   - 还没学会 / 补充提高：标出“会种出什么”。
   资料：window.PLANTS_DATA（assets/plants-data.js）。不改任何进度数据。 */
(function () {
  "use strict";
  var PD = window.PLANTS_DATA; if (!PD) return;
  var EMO = { P1: "🥬", P2: "🌵", P3: "🪴", P4: "🌸", P5: "🍎", P6: "🌳", S1: "🌿" };
  var TX = {
    zh: { grew: "你种出了 <b>{n}</b>！", see: "看照片和介绍", will: "学会这个知识点，就能种出 <b>{n}</b>", willS: "种出来后点花盆，就能看到它的照片和介绍。", willXs: "学会后就能种出 <b>{n}</b>，到时点它可以看照片和介绍。",
      chip: "🌱 学会后种出：{n}", tip: "学会后会种出：{n}", topic: "来自知识点：{t}", open: "看知识点", close: "关闭", photo: "照片", noA: "作者见来源页", aria: "{n}：照片和介绍" },
    en: { grew: "You grew <b>{n}</b>!", see: "See photo & facts", will: "Learn this topic to grow <b>{n}</b>", willS: "Once it grows, tap the pot to see its photo and facts.", willXs: "Learn it to grow <b>{n}</b>, then tap it for a photo and facts.",
      chip: "🌱 Will grow: {n}", tip: "Learn it to grow: {n}", topic: "From the topic: {t}", open: "Open the topic", close: "Close", photo: "Photo", noA: "author on source page", aria: "{n}: photo and facts" }
  };
  var isXs = !!window.XS_DATA;
  function lang() {
    try { if (isXs) return (typeof uiLang === "function" && uiLang() === "en") ? "en" : "zh"; return window.GardenI18n && window.GardenI18n.ui() === "en" ? "en" : "zh"; } catch (e) { return "zh"; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }); }
  function plantOf(id) {
    var k = PD.map[id]; if (!k) return null; var g = k.split(":")[0], key = k.split(":")[1], G = PD.grades[g]; if (!G || !G.plants[key]) return null;
    return { g: g, key: key, G: G, p: G.plants[key] };
  }
  function nm(P, L) { return L === "en" ? P.p.en : P.p.zh; }

  /* ---------- plant card ---------- */
  var card, lastFocus, onOpenTopic = null;
  function ensureCard() {
    if (card) return card;
    card = document.createElement("div"); card.id = "pl-card"; card.hidden = true;
    card.addEventListener("click", function (e) {
      if (e.target.closest("[data-pl-close]")) { e.preventDefault(); closeCard(); }
      else if (e.target.closest("[data-pl-topic]")) { e.preventDefault(); var f = onOpenTopic; closeCard(); if (f) f(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && card && !card.hidden) { e.stopPropagation(); closeCard(); } }, true);
    document.body.appendChild(card); return card;
  }
  function closeCard() { if (!card) return; card.hidden = true; card.innerHTML = ""; onOpenTopic = null; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }
  function openCard(id, topicName, openTopic) {
    var P = plantOf(id); if (!P) return; var L = lang(), t = TX[L], c = P.p.c, f = P.p.f;
    ensureCard(); lastFocus = document.activeElement; onOpenTopic = openTopic || null;
    var credit = esc(t.photo) + "：" + (c.a ? esc(c.a) : esc(t.noA)) + " · " + (c.lu ? '<a href="' + esc(c.lu) + '" target="_blank" rel="noopener">' + esc(c.l) + "</a>" : esc(c.l)) +
      ' · <a href="' + esc(c.s) + '" target="_blank" rel="noopener">Wikimedia Commons</a>';
    if (L === "en") credit = credit.replace("：", ": ");
    card.innerHTML = '<div class="pl-bg" data-pl-close="1"></div><div class="pl-box" role="dialog" aria-modal="true" aria-labelledby="pl-h">' +
      '<button class="pl-x" type="button" data-pl-close="1" aria-label="' + esc(t.close) + '">×</button>' +
      '<img class="pl-img" src="' + esc(P.p.img) + '" alt="' + esc(nm(P, L)) + '">' +
      '<div class="pl-body"><div class="pl-kick">' + (EMO[P.g] || "🌱") + " " + esc(L === "en" ? P.G.grade.en + " · " + P.G.cat.en : P.G.grade.zh + " · " + P.G.cat.zh) + "</div>" +
      '<h3 id="pl-h">' + esc(nm(P, L)) + "</h3>" + (L === "zh" && !cnOnly() ? '<p class="pl-en">' + esc(P.p.en) + "</p>" : "") +
      "<ul><li>" + esc(L === "en" ? f[1] : f[0]) + "</li><li>" + esc(L === "en" ? f[3] : f[2]) + "</li></ul>" +
      (topicName ? '<p class="pl-topic">' + esc(fill(t.topic, { t: topicName })) + "</p>" : "") +
      '<div class="pl-acts">' + (openTopic ? '<button type="button" data-pl-topic="1">' + esc(t.open) + "</button>" : "") +
      '<button type="button" class="ghost" data-pl-close="1">' + esc(t.close) + "</button></div>" +
      '<p class="pl-credit">' + credit + "</p></div></div>";
    card.hidden = false; var x = card.querySelector(".pl-x"); if (x) x.focus();
  }
  /* Chinese-subject pages: Chinese only (no English second line) */
  function cnOnly() {
    try { if (isXs) return typeof CN_PAGES !== "undefined" && typeof pageSubj !== "undefined" && !!CN_PAGES[pageSubj]; /* zh mode hides the English second line only on 华文/高华 pages, so no .label-en on screen = Chinese-subject page */
      return lang() === "zh" && !!document.querySelector("#garden .plot") && !document.querySelector("#garden .label-en"); } catch (e) { return false; }
  }

  /* ---------- 安安花园 ---------- */
  var skip = false;
  function gardenPass() {
    var L = lang(), t = TX[L];
    document.querySelectorAll("#garden .plot[data-id]").forEach(function (b) {
      var id = b.getAttribute("data-id"), P = plantOf(id); if (!P) return;
      var st = b.classList.contains("conquered") ? "c" : "n", sig = st + L;
      if (b.getAttribute("data-pl") === sig) return; b.setAttribute("data-pl", sig);
      var n = nm(P, L), lab = b.querySelector(".pl-name");
      if (!lab) { lab = document.createElement("span"); lab.className = "pl-name"; var tag = b.querySelector(".tag"); b.insertBefore(lab, tag ? tag.nextSibling : null); }
      if (st === "c") {
        var pl = b.querySelector(".plant");
        if (pl && !pl.querySelector(".pl-photo")) pl.innerHTML = '<img class="pl-photo" src="' + esc(P.p.img) + '" alt="' + esc(n) + '" loading="lazy" decoding="async">';
        lab.textContent = (EMO[P.g] || "🌱") + " " + n; b.title = fill(t.aria, { n: n });
      } else { lab.textContent = "🌱 " + n; b.title = fill(t.tip, { n: n }); }
    });
    document.querySelectorAll("#side .seed-item[data-id]").forEach(function (s) {
      var P = plantOf(s.getAttribute("data-id")); if (!P) return; var sig = L;
      if (s.getAttribute("data-pl") === sig && s.querySelector(".pl-chip")) return; s.setAttribute("data-pl", sig);
      var host = s.children[1] || s, c = host.querySelector(".pl-chip"); if (!c) { c = document.createElement("span"); c.className = "pl-chip"; host.appendChild(c); }
      c.textContent = fill(t.chip, { n: nm(P, L) });
    });
    var mc = document.querySelector("#modal:not([hidden]) .modal-card");
    if (mc && !mc.classList.contains("practice-mode")) {
      var kick = mc.querySelector(".modal-kicker"), m = kick && kick.textContent.match(/\b[A-Z]\d-[A-Z]+-\d+\b/), P2 = m && plantOf(m[0]);
      var plot = m && document.querySelector('#garden .plot[data-id="' + m[0] + '"]');
      var grown = plot ? plot.classList.contains("conquered") : !!mc.querySelector(".status-conquered");
      var sig2 = (m ? m[0] : "") + (grown ? "c" : "n") + L, old = mc.querySelector(".pl-line");
      if (P2 && (!old || old.getAttribute("data-pl") !== sig2)) {
        if (old) old.remove();
        var n2 = nm(P2, L), div = document.createElement("div"); div.className = "pl-line" + (grown ? "" : " locked"); div.setAttribute("data-pl", sig2);
        div.innerHTML = '<img src="' + esc(P2.p.img) + '" alt="" loading="lazy">' + '<div class="tx">' + (grown ? fill(t.grew, { n: esc(n2) }) : fill(t.will, { n: esc(n2) }) + "<small>" + esc(t.willS) + "</small>") + "</div>" +
          (grown ? '<button type="button" data-pl-open="' + esc(m[0]) + '">' + esc(t.see) + "</button>" : "");
        var anchor = mc.querySelector(".modal-status"); if (anchor) anchor.parentNode.insertBefore(div, anchor.nextSibling); else mc.appendChild(div);
      }
    }
  }
  function gardenClick(e) {
    var ob = e.target.closest && e.target.closest("[data-pl-open]");
    if (ob) { e.preventDefault(); e.stopPropagation(); var h = document.querySelector("#md-title"); openCard(ob.getAttribute("data-pl-open"), h ? h.textContent : "", null); return; }
    var b = e.target.closest && e.target.closest("#garden .plot.conquered[data-id]");
    if (!b || skip || !plantOf(b.getAttribute("data-id"))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var lz = b.querySelector(".label-zh");
    openCard(b.getAttribute("data-id"), lz ? lz.textContent : "", function () { skip = true; try { b.click(); } finally { skip = false; } });
  }

  /* ---------- 小树 ---------- */
  function xsPass() {
    var L = lang(), t = TX[L];
    document.querySelectorAll("#detail .pt[data-kp]").forEach(function (r) {
      var id = r.getAttribute("data-kp"), P = plantOf(id); if (!P) return;
      var done = r.getAttribute("data-st") === "done", sig = (done ? "c" : "n") + L;
      if (r.getAttribute("data-pl") === sig) return; r.setAttribute("data-pl", sig);
      var n = nm(P, L), tx = r.querySelector(".t"), lab = r.querySelector(".pl-name");
      if (!lab && tx) { lab = document.createElement("span"); lab.className = "pl-name"; var ct = tx.querySelector(".content"); tx.insertBefore(lab, ct ? ct.nextSibling : tx.firstChild); }
      if (done) {
        r.classList.add("pl-done"); if (lab) lab.textContent = (EMO[P.g] || "🌿") + " " + n;
        if (!r.querySelector(".pl-thumb")) { var bt = document.createElement("button"); bt.type = "button"; bt.className = "pl-thumb"; bt.setAttribute("data-pl-open", id); bt.setAttribute("aria-label", fill(t.aria, { n: n }));
          bt.innerHTML = '<img src="' + esc(P.p.img) + '" alt="" loading="lazy" decoding="async">'; r.insertBefore(bt, r.firstChild); }
      } else if (lab) { lab.textContent = "🌱 " + n; lab.title = fill(t.tip, { n: n }); }
    });
  }
  function xsClick(e) {
    var ob = e.target.closest && (e.target.closest("[data-pl-open]") || e.target.closest("#detail .pt.pl-done .pl-name"));
    if (!ob) return; e.preventDefault(); e.stopPropagation();
    var r = ob.closest(".pt"), id = ob.getAttribute("data-pl-open") || (r && r.getAttribute("data-kp")), ct = r && r.querySelector(".content");
    openCard(id, ct ? ct.textContent : "", null);
  }

  var pass = isXs ? xsPass : gardenPass, queued = false;
  function schedule() { if (queued) return; queued = true; (window.requestAnimationFrame || setTimeout)(function () { queued = false; try { pass(); } catch (e) { if (window.console) console.warn("plants:", e); } }); }
  document.addEventListener("click", isXs ? xsClick : gardenClick, true);
  function start() { pass(); new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); document.addEventListener("garden:lang", schedule); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.GardenPlants = { open: openCard, plantOf: plantOf, refresh: schedule };
})();
