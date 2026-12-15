/* 种植类别（安安花园 / 小树）：每个年级种一类植物，每个知识点对应一种植物。
   图标是 assets/plant-icons.js 里的扁平矢量，和花园的花是一套画法。不显示照片。
   资料：window.PLANTS_DATA（assets/plants-data.js）。不改任何进度数据。 */
(function () {
  "use strict";
  var PD = window.PLANTS_DATA; if (!PD || !window.PlantIcons) return;
  var TX = {
    zh: { grew: "你种出了 <b>{n}</b>！", see: "看介绍", will: "学会这个知识点，就能种出 <b>{n}</b>", willS: "种出来后点花盆，就能看到它的介绍。", willXs: "学会后就能种出 <b>{n}</b>，到时点它可以看介绍。",
      chip: "学会后种出：{n}", tip: "学会后会种出：{n}", topic: "来自知识点：{t}", open: "看知识点", close: "关闭", aria: "{n}：介绍" },
    en: { grew: "You grew <b>{n}</b>!", see: "See the facts", will: "Learn this topic to grow <b>{n}</b>", willS: "Once it grows, tap the pot to read about it.", willXs: "Learn it to grow <b>{n}</b>, then tap it to read about it.",
      chip: "Will grow: {n}", tip: "Learn it to grow: {n}", topic: "From the topic: {t}", open: "Open the topic", close: "Close", aria: "{n}: facts" }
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
  function motionOk() { try { return !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return true; } }
  function badge(P, opts) { opts = opts || {}; opts.grade = P.g; return PlantIcons.badge(P.key, opts); }
  function mini(P) { return PlantIcons.mini(P.key, P.g); }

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
    var P = plantOf(id); if (!P) return; var L = lang(), t = TX[L], f = P.p.f;
    ensureCard(); lastFocus = document.activeElement; onOpenTopic = openTopic || null;
    card.innerHTML = '<div class="pl-bg" data-pl-close="1"></div><div class="pl-box" role="dialog" aria-modal="true" aria-labelledby="pl-h">' +
      '<button class="pl-x" type="button" data-pl-close="1" aria-label="' + esc(t.close) + '">×</button>' +
      '<div class="pl-hero">' + badge(P, { card: true }) + "</div>" +
      '<div class="pl-body"><div class="pl-kick">' + mini(P) + " " + esc(L === "en" ? P.G.grade.en + " · " + P.G.cat.en : P.G.grade.zh + " · " + P.G.cat.zh) + "</div>" +
      '<h3 id="pl-h">' + esc(nm(P, L)) + "</h3>" + (L === "zh" && !cnOnly() ? '<p class="pl-en">' + esc(P.p.en) + "</p>" : "") +
      "<ul><li>" + esc(L === "en" ? f[1] : f[0]) + "</li><li>" + esc(L === "en" ? f[3] : f[2]) + "</li></ul>" +
      (topicName ? '<p class="pl-topic">' + esc(fill(t.topic, { t: topicName })) + "</p>" : "") +
      '<div class="pl-acts">' + (openTopic ? '<button type="button" data-pl-topic="1">' + esc(t.open) + "</button>" : "") +
      '<button type="button" class="ghost" data-pl-close="1">' + esc(t.close) + "</button></div></div></div>";
    card.hidden = false; var x = card.querySelector(".pl-x"); if (x) x.focus();
  }
  /* Chinese-subject pages: Chinese only (no English second line) */
  function cnOnly() {
    try { if (isXs) return typeof CN_PAGES !== "undefined" && typeof pageSubj !== "undefined" && !!CN_PAGES[pageSubj]; /* zh mode hides the English second line only on 华文/高华 pages, so no .label-en on screen = Chinese-subject page */
      return lang() === "zh" && !!document.querySelector("#garden .plot") && !document.querySelector("#garden .label-en"); } catch (e) { return false; }
  }

  /* ---------- 安安花园 ---------- */
  var skip = false, primed = false, known = {};
  function gardenPass() {
    var L = lang(), t = TX[L];
    var plots = document.querySelectorAll("#garden .plot[data-id]");
    var priming = !primed && plots.length > 0;
    plots.forEach(function (b) {
      var id = b.getAttribute("data-id"), P = plantOf(id); if (!P) return;
      var st = b.classList.contains("conquered") ? "c" : "n", sig = st + L;
      if (b.getAttribute("data-pl") === sig) return; b.setAttribute("data-pl", sig);
      var n = nm(P, L), lab = b.querySelector(".pl-name");
      if (!lab) { lab = document.createElement("span"); lab.className = "pl-name"; var tag = b.querySelector(".tag"); b.insertBefore(lab, tag ? tag.nextSibling : null); }
      var fresh = st === "c" && !priming && !known[id] && motionOk();
      if (st === "c") known[id] = 1;
      var plant = b.querySelector(".plant");
      if (st === "c" && plant) {
        plant.innerHTML = badge(P, { plot: true, fresh: fresh });
        if (fresh) { var spark = plant.querySelector(".pl-spark"); setTimeout(function () { if (spark && spark.parentNode) spark.parentNode.removeChild(spark); }, 900); }
        lab.innerHTML = mini(P) + " " + esc(n); b.title = fill(t.aria, { n: n });
      } else { lab.innerHTML = mini(P) + " " + esc(n); b.title = fill(t.tip, { n: n }); }
    });
    if (priming) primed = true;
    document.querySelectorAll("#side .seed-item[data-id]").forEach(function (s) {
      var P = plantOf(s.getAttribute("data-id")); if (!P) return; var sig = L;
      if (s.getAttribute("data-pl") === sig && s.querySelector(".pl-chip")) return; s.setAttribute("data-pl", sig);
      var host = s.children[1] || s, c = host.querySelector(".pl-chip"); if (!c) { c = document.createElement("span"); c.className = "pl-chip"; host.appendChild(c); }
      c.innerHTML = mini(P) + " " + esc(fill(t.chip, { n: nm(P, L) }));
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
        div.innerHTML = badge(P2, { muted: !grown }) + '<div class="tx">' + (grown ? fill(t.grew, { n: esc(n2) }) : fill(t.will, { n: esc(n2) }) + "<small>" + esc(t.willS) + "</small>") + "</div>" +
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
        r.classList.add("pl-done"); if (lab) lab.innerHTML = mini(P) + " " + esc(n);
        if (!r.querySelector(".pl-thumb")) { var bt = document.createElement("button"); bt.type = "button"; bt.className = "pl-thumb"; bt.setAttribute("data-pl-open", id); bt.setAttribute("aria-label", fill(t.aria, { n: n }));
          bt.innerHTML = badge(P, {}); r.insertBefore(bt, r.firstChild); }
      } else if (lab) { lab.innerHTML = mini(P) + " " + esc(n); lab.title = fill(t.tip, { n: n }); }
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
