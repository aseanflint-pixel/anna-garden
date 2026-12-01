/* cloud.js — built from cloud-merge.js + cloud-main.js (2026-12-01) */
/* cloud-merge.js — pure helpers for cloud progress sync (no network, no DOM).
   Used by cloud.js in the browser and by the Node unit tests.
   - classify(site, key): which localStorage keys are synced, and how
   - merge3(kind, base, local, remote, hint): three-way merge. With no base (first login) it is a union.
     Conflicts keep the higher mastery (right > partial > wrong > pending, mastered true wins, later time wins).
   - split / join: one stored value <-> rows for the Supabase tables (one progress row per knowledge point). */
(function (root, factory) {
  var M = factory();
  if (typeof module === "object" && module.exports) module.exports = M; else root.CloudMerge = M;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var RANK = { right: 3, partial: 2, wrong: 1, pending: 0 };
  var ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
  var BAD = { "__proto__": 1, "constructor": 1, "prototype": 1 };
  var MAX_HIST = 30;
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isObj(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function stable(v) {
    if (Array.isArray(v)) return "[" + v.map(function (x) { return x === undefined ? "null" : stable(x); }).join(",") + "]";
    if (isObj(v)) return "{" + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ":" + stable(v[k]); }).join(",") + "}";
    return v === undefined ? "null" : JSON.stringify(v);
  }
  function eq(a, b) { if (a === b) return true; if (a === undefined || b === undefined) return false; return stable(a) === stable(b); }
  function clone(v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
  function rank(s) { return typeof s === "string" && has(RANK, s) ? RANK[s] : -1; }

  /* ---------- which keys sync ---------- */
  var SITES = {
    "anna-garden": [
      { re: /^anna-garden\.(?:p(\d)\.)?progress\.v1$/, kind: "progress", grade: function (m) { return m[1] ? "P" + m[1] : "P4"; } },
      { re: /^anna-garden\.(?:p(\d)\.)?diag\.v1$/, kind: "diag", grade: function (m) { return m[1] ? "P" + m[1] : "P4"; } },
      { re: /^anna-garden\.p(\d)\.watched\.v1$/, kind: "state", grade: function (m) { return "P" + m[1]; } }
    ],
    "xiaoshu-sec1": [
      { re: /^xiaoshu-mockup\.progress\.v1$/, kind: "progress", grade: function () { return "S1"; } },
      { re: /^xiaoshu-mockup\.diag\.v1$/, kind: "diag", grade: function () { return "S1"; } }
    ]
  };
  function classify(site, key) {
    var list = SITES[site] || [];
    for (var i = 0; i < list.length; i++) { var m = list[i].re.exec(String(key)); if (m) return { kind: list[i].kind, grade: list[i].grade(m) }; }
    return null;
  }

  /* ---------- knowledge-point helpers ---------- */
  function qidKp(qid) {   // OS1HI001-01 -> S1-HI-001 ; OP3EN117-06 -> P3-EN-117
    var m = /^O([PS]\d)([A-Z]+)(\d+)-\d+/.exec(String(qid));
    return m ? m[1] + "-" + m[2] + "-" + m[3] : "_other";
  }
  function subjectOf(kp) { var m = /^[PS]\d-([A-Z]+)-/.exec(String(kp)); return m ? m[1] : "_"; }
  function credit(s) { return s === "right" ? 1 : s === "partial" ? 0.5 : 0; }

  /* ---------- merge ---------- */
  function pickOpen(l, r) {   // one open answer is one unit: never mix the text of one with the mark of the other
    var a = rank(l && l.status), b = rank(r && r.status);
    if (a !== b) return a > b ? l : r;
    var tl = String((l && (l.checkedAt || l.at)) || ""), tr = String((r && (r.checkedAt || r.at)) || "");
    return tr > tl ? r : l;
  }
  function unionAttempts(b, l, r) {
    var byId = {}, order = [];
    function idOf(a) { return a && a.id != null ? "id:" + a.id : "j:" + stable(a); }
    function add(list, prefer) {
      (Array.isArray(list) ? list : []).forEach(function (a) {
        var k = idOf(a);
        if (!has(byId, k)) { byId[k] = a; order.push(k); }
        else if (prefer || (!byId[k].finished && a && a.finished)) byId[k] = a;
      });
    }
    add(r, false); add(l, true);
    var out = order.map(function (k) { return clone(byId[k]); });
    out.sort(function (x, y) { return (Number(x && x.finished) || 0) - (Number(y && y.finished) || 0); });
    return out.slice(-MAX_HIST);
  }
  function leaf(l, r) {
    if (typeof l === "string" && typeof r === "string") {
      if (rank(l) >= 0 && rank(r) >= 0) return rank(l) >= rank(r) ? l : r;
      if (ISO.test(l) && ISO.test(r)) return l >= r ? l : r;
      return l;
    }
    if (typeof l === "boolean" && typeof r === "boolean") return l || r;
    if (typeof l === "number" && typeof r === "number") return Math.max(l, r);
    return l;
  }
  function isEmptyVal(kind, v) {
    if (v === undefined || v === null) return true;
    if (!isObj(v)) return false;
    var n = function (o) { return isObj(o) && Object.keys(o).length > 0; };
    if (kind === "progress") return !n(v.topics) && !n(v.marks) && !n(v.open);
    if (kind === "diag") return !(Array.isArray(v.attempts) && v.attempts.length) && !v.current;
    return Object.keys(v).length === 0;
  }
  function rulesFor(kind, hint) {
    return function (path, b, l, r) {
      if (path.length === 0 && kind === "progress" && isObj(l) && isObj(r) && l.bank && r.bank && l.bank !== r.bank) {
        // two different question banks: keep the one this page uses (hint), else the one with data, else this device's
        if (hint) return { value: clone(l.bank === hint ? l : r.bank === hint ? r : l) };
        if (isEmptyVal(kind, l) && !isEmptyVal(kind, r)) return { value: clone(r) };
        return { value: clone(l) };
      }
      if (path.length === 2 && path[0] === "open" && isObj(l) && isObj(r)) return { value: clone(pickOpen(l, r)) };
      if (kind === "diag" && path.length === 1 && path[0] === "attempts") return { value: unionAttempts(b, l, r) };
      if (kind === "diag" && path.length === 1 && path[0] === "current") return { value: clone(l) };   // a test in progress on this device
      return null;
    };
  }
  function m3(b, l, r, path, rules) {
    if (eq(l, r)) return clone(l);
    if (eq(l, b)) return clone(r);          // only the cloud changed
    if (eq(r, b)) return clone(l);          // only this device changed (also: deleted here)
    if (l === undefined) return clone(r);   // deleted here but changed there: keep (no data loss)
    if (r === undefined) return clone(l);
    var sp = rules(path, b, l, r);
    if (sp) return sp.value;
    if (isObj(l) && isObj(r)) {
      var out = {}, bb = isObj(b) ? b : undefined, keys = {};
      Object.keys(l).forEach(function (k) { keys[k] = 1; }); Object.keys(r).forEach(function (k) { keys[k] = 1; });
      Object.keys(keys).forEach(function (k) {
        if (has(BAD, k)) return;
        var v = m3(bb ? bb[k] : undefined, l[k], r[k], path.concat(k), rules);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    return clone(leaf(l, r));
  }
  /* base: the value both sides agreed on at the last sync (undefined on the first login → union) */
  function merge3(kind, base, local, remote, hint) { return m3(base, local, remote, [], rulesFor(kind, hint || null)); }
  /* a reset (重置进度) on this device: the record was non-empty at the last sync and is empty now */
  function isReset(kind, base, local) { return kind === "progress" && base !== undefined && local !== undefined && !isEmptyVal(kind, base) && isEmptyVal(kind, local); }

  /* ---------- rows <-> values ---------- */
  function kpStats(d) {
    var marks = {}, open = isObj(d.o) ? d.o : {};
    if (d.t && isObj(d.t.marks)) Object.keys(d.t.marks).forEach(function (q) { marks[q] = d.t.marks[q]; });
    if (isObj(d.m)) Object.keys(d.m).forEach(function (q) { marks[q] = d.m[q]; });
    var ids = {}; Object.keys(marks).forEach(function (q) { ids[q] = 1; }); Object.keys(open).forEach(function (q) { ids[q] = 1; });
    var score = 0, answered = 0;
    Object.keys(ids).forEach(function (q) {
      var s = isObj(open[q]) ? open[q].status : marks[q];
      if (s && s !== "pending") answered++;
      score += credit(s);
    });
    var mastered = score >= 5;   /* learned = 5 right (部分对 = ½); an old 我学会了 flag (d.t.mastered) is kept in data but not counted (button removed 2026-12-01) */
    return { score: Math.round(score * 10) / 10, answered: answered, mastered: mastered };
  }
  /* returns { progress: [...], state: [...], diag: [...] } rows without student/owner ids */
  function split(site, key, value) {
    var c = classify(site, key), out = { progress: [], state: [], diag: [] };
    if (!c || value === undefined) return out;
    if (c.kind === "diag") {
      var at = Array.isArray(value && value.attempts) ? value.attempts : [];
      var last = at.reduce(function (n, a) { return Math.max(n, Number(a && a.finished) || 0); }, 0);
      out.diag.push({ site: site, storage_key: key, grade: c.grade, attempts: at.length, last_at: last ? new Date(last).toISOString() : null, data: isObj(value) ? value : { value: value } });
      return out;
    }
    if (c.kind === "state" || !isObj(value)) { out.state.push({ site: site, storage_key: key, part: "", data: isObj(value) ? value : { value: value } }); return out; }
    var kps = {}, meta = {}, shape = [];
    function kp(id) { if (!has(kps, id)) kps[id] = {}; return kps[id]; }
    Object.keys(value).forEach(function (k) {
      var v = value[k];
      if ((k === "topics" || k === "marks" || k === "open") && isObj(v)) {
        shape.push(k);
        Object.keys(v).forEach(function (id) {
          if (has(BAD, id)) return;
          if (k === "topics") kp(id).t = v[id];
          else if (k === "marks") { var a = kp(qidKp(id)); (a.m = a.m || {})[id] = v[id]; }
          else { var rec = v[id] || {}, tid = typeof rec.topic === "string" && rec.topic ? rec.topic : typeof rec.kp === "string" && rec.kp ? rec.kp : qidKp(id); /* garden open answers carry topic, xiaoshu ones carry kp */ var b = kp(tid); (b.o = b.o || {})[id] = v[id]; }
        });
      } else meta[k] = v;
    });
    meta._shape = shape;
    out.state.push({ site: site, storage_key: key, part: "_meta", data: meta });
    Object.keys(kps).forEach(function (id) {
      var st = kpStats(kps[id]);
      out.progress.push({ site: site, storage_key: key, grade: c.grade, subject: subjectOf(id), kp_id: id.slice(0, 40), mastered: st.mastered, score: st.score, answered: st.answered, data: kps[id] });
    });
    return out;
  }
  /* rows (already filtered to one storage_key) -> value; undefined when the cloud has nothing */
  function join(site, key, rows) {
    var c = classify(site, key); if (!c) return undefined;
    var P = rows.progress || [], S = rows.state || [], D = rows.diag || [];
    if (c.kind === "diag") return D.length ? clone(D[0].data) : undefined;
    if (c.kind === "state") { var s0 = S.filter(function (r) { return r.part === ""; })[0]; return s0 ? clone(s0.data) : undefined; }
    var metaRow = S.filter(function (r) { return r.part === "_meta"; })[0];
    if (!metaRow && !P.length) { var plain = S.filter(function (r) { return r.part === ""; })[0]; return plain ? clone(plain.data) : undefined; }
    var meta = clone(metaRow ? metaRow.data : {}) || {}, shape = Array.isArray(meta._shape) ? meta._shape : [];
    delete meta._shape;
    var v = meta;
    shape.forEach(function (k) { v[k] = {}; });
    P.forEach(function (row) {
      var d = row.data || {};
      if (d.t !== undefined) { (v.topics = v.topics || {})[row.kp_id] = clone(d.t); }
      if (isObj(d.m)) Object.keys(d.m).forEach(function (q) { (v.marks = v.marks || {})[q] = clone(d.m[q]); });
      if (isObj(d.o)) Object.keys(d.o).forEach(function (q) { (v.open = v.open || {})[q] = clone(d.o[q]); });
    });
    return v;
  }
  function rowKey(table, r) { return table + "|" + r.storage_key + "|" + (table === "progress" ? r.kp_id : table === "state" ? r.part : ""); }
  /* what to upload: rows that are new or changed, and rows to delete */
  function diffRows(want, have) {
    var H = {}, W = {}, up = { progress: [], state: [], diag: [] }, del = { progress: [], state: [], diag: [] };
    ["progress", "state", "diag"].forEach(function (t) {
      (have[t] || []).forEach(function (r) { H[rowKey(t, r)] = r; });
      (want[t] || []).forEach(function (r) {
        var k = rowKey(t, r); W[k] = 1; var h = H[k];
        if (!h || !eq(h.data, r.data) || (t === "progress" && (h.mastered !== r.mastered || Number(h.score) !== Number(r.score) || h.answered !== r.answered))) up[t].push(r);
      });
      (have[t] || []).forEach(function (r) { if (!W[rowKey(t, r)]) del[t].push(r); });
    });
    return { up: up, del: del };
  }
  function countKps(kind, v) {
    if (!isObj(v)) return 0;
    if (kind === "progress") { var s = {}; ["topics"].forEach(function (k) { if (isObj(v[k])) Object.keys(v[k]).forEach(function (id) { s[id] = 1; }); });
      if (isObj(v.marks)) Object.keys(v.marks).forEach(function (q) { s[qidKp(q)] = 1; });
      if (isObj(v.open)) Object.keys(v.open).forEach(function (q) { s[(v.open[q] && (v.open[q].topic || v.open[q].kp)) || qidKp(q)] = 1; });
      return Object.keys(s).length; }
    if (kind === "diag") return Array.isArray(v.attempts) ? v.attempts.length : 0;
    return Object.keys(v).length;
  }
  return { classify: classify, merge3: merge3, isReset: isReset, isEmptyVal: isEmptyVal, split: split, join: join, diffRows: diffRows, eq: eq, stable: stable, qidKp: qidKp, subjectOf: subjectOf, countKps: countKps, SITES: SITES };
});

/* cloud-main.js — email sign-up / password login / email-link login / Google login (when switched on) / cloud progress sync for the learning sites.
   Feature flag: assets/cloud/cloud-config.js. With SUPABASE_URL or SUPABASE_ANON_KEY empty this file does nothing at all
   (no login button, no banner, no network, no change to localStorage) and the site behaves exactly as before.
   Built into assets/cloud/cloud.js together with cloud-merge.js (see build.sh). */
(function () {
  "use strict";
  var C = window.CLOUD_CONFIG || {};
  var SB_URL = String(C.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  var SB_KEY = String(C.SUPABASE_ANON_KEY || "").trim();
  var SITE = String(C.SITE || "anna-garden");
  var THEME = C.THEME === "treasure" ? "treasure" : "garden";
  var AUTH_PAGE = window.CLOUD_AUTH_PAGE === true;
  var M = window.CloudMerge;
  var me = document.currentScript && document.currentScript.src ? document.currentScript.src : location.href;
  var DIR = new URL(".", me).href;                 // .../assets/cloud/
  var ROOT = new URL("../../", me).href;           // site root
  var AUTH_URL = ROOT + "auth.html";
  var START_HASH = location.hash, START_SEARCH = location.search;   // read before the auth library tidies the address bar

  function looksSecret(k) {
    if (/^sb_secret_/i.test(k)) return true;
    var p = k.split(".");
    if (p.length === 3) { try { var j = JSON.parse(atob(p[1].replace(/-/g, "+").replace(/_/g, "/"))); return j && j.role !== "anon"; } catch (e) { return true; } }
    return false;
  }
  var enabled = !!(SB_URL && SB_KEY && M) && /^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost)(:\d+)?)/.test(SB_URL);
  if (enabled && looksSecret(SB_KEY)) {
    enabled = false;
    if (window.console) console.error("cloud: this key is not a publishable/anon key. Never put a secret or service_role key in a web page. Login stays off.");
  }
  var API = window.CloudAuth = {
    enabled: enabled,
    signedIn: function () { return false; },
    confirmParent: function () { return Promise.resolve("pin"); },
    open: function () {}, syncNow: function () { return Promise.resolve(false); }, status: function () { return "off"; }
  };
  if (!enabled) return;

  /* ---------- small helpers ---------- */
  var P = SITE + ".cloud.";                         // own localStorage keys (never synced)
  var K_BASE = P + "base.v1", K_BIND = P + "bind.v1", K_BANNER = P + "banner.v1", K_PLOCK = P + "parentlock.v1";
  var S_RELOAD = P + "reloaded", S_JUST = P + "justsynced";
  var LS = window.localStorage, SS = window.sessionStorage;
  var rawSet = Storage.prototype.setItem, rawGet = Storage.prototype.getItem, rawRemove = Storage.prototype.removeItem;
  function lsGet(k) { try { return rawGet.call(LS, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { rawSet.call(LS, k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { rawRemove.call(LS, k); } catch (e) {} }
  function jget(k) { try { var v = lsGet(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function readLocal(k) { var v = lsGet(k); if (v == null) return undefined; try { return JSON.parse(v); } catch (e) { return undefined; } }
  function syncedKeys() { var out = []; try { for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (M.classify(SITE, k)) out.push(k); } } catch (e) {} return out; }

  /* ---------- language: follows the page (Chinese-subject pages stay Chinese) ---------- */
  function lang() {
    try { if (window.I18N && typeof I18N.ui === "function") return I18N.ui() === "en" ? "en" : "zh"; } catch (e) {}
    try { if (typeof uiLang === "function") return uiLang() === "en" ? "en" : "zh"; } catch (e) {}
    return /^en/i.test(document.documentElement.lang || "") ? "en" : "zh";
  }
  var TX = {
    zh: {
      "chip.out": "☁️ 登录", "chip.in": "☁️ {nick}", "chip.inNoKid": "☁️ 已登录", "chip.sync": "同步中…", "chip.off": "离线",
      "title": "🌱 花园云端存档", "sub.in": "登录以后，换手机、换电脑也能接着种花。",
      "banner": "🌱 登录后，换手机、换电脑也能接着种花。", "banner.go": "登录 / 注册",
      "email": "邮箱", "pw": "密码", "pw2": "再输一次密码", "pw.new": "新密码（至少 8 位）", "show": "显示", "hide": "隐藏",
      "in.h": "家长登录", "in.btn": "登录", "in.toUp": "还没有账号？用邮箱注册", "in.forgot": "忘记密码？", "in.magic": "不用密码，用邮件链接登录", "or": "或者",
      "g.btn": "用 Google 账号登录", "ml.h": "用邮件链接登录", "ml.note": "填写邮箱，我们会发一封带登录链接的邮件，点链接就登录了，不用记密码。第一次用的邮箱会自动建好账号。", "ml.btn": "发送登录链接",
      "ml.sent": "登录链接已发到 {email}。请打开邮件点链接（几分钟内没收到，看看垃圾邮件）。", "cs.h": "家长确认", "cs.body": "第一次用这个账号，请先确认：", "cs.btn": "确认并继续", "cs.no": "不同意，退出登录",
      "pc.nopw": "用 Google 或邮件链接登录、还没设过密码的，请用家长 PIN，或者在「我的账号」里设一个密码。", "acct.setpw": "设置或修改密码", "acct.pwdone": "新密码已保存。", "acct.multi": "可以在多台设备上同时登录同一个账号。",
      "del.bodyG": "会永久删除这个账号、所有孩子档案和云端进度，不能恢复。这台设备上的记录会保留。请在下面输入「删除」。", "cb.in": "✅ 已经登录！", "cb.fail": "登录没有完成。可以回到网站再试一次。", "cb.back": "正在回到网站…",
      "e.mailfail": "确认邮件没有发出去。网站还没开通对外发信，目前只能发给网站管理员的邮箱，而且每小时只能发很少几封。请稍后再试，或联系网站管理员。", "e.wait": "操作太快了，请等 {s} 秒再试。", "e.google": "Google 登录还没开通，请先用邮箱登录。",
      "up.h": "用邮箱注册", "up.btn": "注册", "up.toIn": "已经有账号？去登录",
      "up.consent": "我是孩子的家长或监护人。这里只保存学习进度和孩子的小名，不用填真名。",
      "up.sent": "确认邮件已发到 {email}。请打开邮件，点里面的链接，然后回来登录。", "up.sentH": "📬 去邮箱确认", "up.resend": "没收到？重新发送", "up.resent": "已重新发送。",
      "fp.h": "忘记密码", "fp.note": "填写注册邮箱，我们会发一个链接，点开就能设新密码。", "fp.btn": "发送重设链接", "fp.sent": "如果这个邮箱注册过，重设链接已经发过去了。请查收邮件（也看看垃圾邮件）。",
      "back": "← 返回", "close": "关闭", "cancel": "取消", "ok": "好的",
      "acct.h": "我的账号", "acct.kid": "正在学习", "acct.switch": "换一个孩子", "acct.sync": "立即同步", "acct.last": "上次同步：{t}", "acct.never": "还没同步",
      "acct.out": "退出登录", "acct.del": "删除账号和云端数据", "acct.shared": "同一个账号也能在另一个学习网站登录。",
      "kid.h": "谁在这台设备上学习？", "kid.add": "＋ 添加孩子", "kid.name": "孩子的小名（不用真名）", "kid.save": "保存", "kid.none": "还没有孩子档案，先添加一个吧。", "kid.max": "最多 10 个孩子档案。",
      "merge.h": "这台设备上已有学习记录", "merge.body": "这里有 {n} 个知识点的记录还没上云。要并入「{nick}」的云端进度吗？两边都会保留，同一题取更好的成绩。",
      "merge.yes": "合并（推荐）", "merge.no": "不合并，只用云端进度", "merge.noNote": "不合并时，本机记录会另存一份备份，不会删掉。",
      "out.unsaved": "还有记录没上传（可能没联网）。现在退出，本机记录会留在这台设备上。仍要退出吗？", "out.done": "已退出。进度都在云端，下次登录就回来。",
      "pc.h": "家长确认", "pc.body": "「{label}」需要家长确认。请输入家长账号 {email} 的密码。", "pc.btn": "确认", "pc.pin": "改用家长 PIN", "pc.go": "继续", "pc.wrong": "密码不对。还可以试 {n} 次。", "pc.locked": "错太多次了，请 {m} 分钟后再试。",
      "del.h": "删除账号", "del.body": "会永久删除这个账号、所有孩子档案和云端进度，不能恢复。这台设备上的记录会保留。请输入密码，并在下面输入「删除」。", "del.word": "删除", "del.btn": "永久删除", "del.done": "账号和云端数据已删除。",
      "rec.h": "设新密码", "rec.btn": "保存新密码", "rec.done": "新密码已保存，已经登录。",
      "cb.ok": "🎉 邮箱确认好了，已经登录！", "cb.bad": "这个链接已经用过或过期了。请回到网站重新登录，或者再发一次邮件。", "cb.wait": "正在确认…", "cb.home": "回到花园",
      "toast.loaded": "☁️ 已载入云端进度", "toast.newer": "另一台设备有新进度。", "toast.reload": "刷新", "toast.in": "登录成功", "toast.kid": "现在是「{nick}」在学习",
      "e.cred": "邮箱或密码不对。", "e.unconfirmed": "这个邮箱还没确认。请先去邮箱点确认链接。", "e.exists": "这个邮箱已经注册过了，请直接登录。", "e.weak": "密码太简单了，请至少 8 位，最好有字母和数字。",
      "e.rate": "邮件发得太频繁了：网站目前每小时只能发很少几封邮件。请过一小时再试，或联系网站管理员。", "e.notauth": "这个邮箱暂时收不到确认邮件：网站还没开通对外发信，目前只能发给网站管理员的邮箱。请联系网站管理员，或改用 Google 登录（如果已开通）。", "e.email": "请填写正确的邮箱。",
      "e.pwlen": "密码至少 8 位。", "e.pwsame": "两次密码不一样。", "e.consent": "请先勾选家长确认。", "e.net": "连不上服务器，请检查网络后再试。", "e.generic": "出错了：{m}", "e.word": "请输入「删除」。", "e.kid": "请填写小名（最多 20 个字）。"
    },
    en: {
      "chip.out": "☁️ Log in", "chip.in": "☁️ {nick}", "chip.inNoKid": "☁️ Signed in", "chip.sync": "Syncing…", "chip.off": "Offline",
      "title": "🌱 Garden cloud save", "sub.in": "Log in and keep growing on any phone or computer.",
      "banner": "🌱 Log in to keep growing on any phone or computer.", "banner.go": "Log in / Sign up",
      "email": "Email", "pw": "Password", "pw2": "Password again", "pw.new": "New password (8+ characters)", "show": "Show", "hide": "Hide",
      "in.h": "Parent login", "in.btn": "Log in", "in.toUp": "No account yet? Sign up with email", "in.forgot": "Forgot password?", "in.magic": "No password: log in with an email link", "or": "or",
      "g.btn": "Continue with Google", "ml.h": "Log in with an email link", "ml.note": "Enter your email and we'll send a login link. Tap it and you're in, no password needed. A new email gets an account automatically.", "ml.btn": "Send login link",
      "ml.sent": "A login link was sent to {email}. Open the email and tap the link (check spam if it hasn't arrived in a few minutes).", "cs.h": "Parent check", "cs.body": "First time with this account. Please confirm:", "cs.btn": "Confirm and continue", "cs.no": "I don't agree, log out",
      "pc.nopw": "Logged in with Google or an email link and never set a password? Use the parent PIN, or set a password under My account.", "acct.setpw": "Set or change password", "acct.pwdone": "New password saved.", "acct.multi": "You can be logged in on several devices at the same time.",
      "del.bodyG": "This permanently deletes the account, every child profile and all cloud progress. It can't be undone. Records on this device are kept. Type DELETE below.", "cb.in": "✅ You're logged in!", "cb.fail": "Login didn't finish. Go back to the site and try again.", "cb.back": "Going back to the site…",
      "e.mailfail": "The confirmation email could not be sent. The site can only email its owner for now, and only a few emails per hour. Please try later or contact the site owner.", "e.wait": "Too fast. Please wait {s} seconds and try again.", "e.google": "Google login isn't switched on yet. Please use email.",
      "up.h": "Sign up with email", "up.btn": "Sign up", "up.toIn": "Have an account? Log in",
      "up.consent": "I am the child's parent or guardian. Only learning progress and a nickname are saved; no real names.",
      "up.sent": "We sent a confirmation email to {email}. Open it, tap the link, then come back and log in.", "up.sentH": "📬 Check your email", "up.resend": "Didn't get it? Send again", "up.resent": "Sent again.",
      "fp.h": "Forgot password", "fp.note": "Enter your email. We'll send a link to set a new password.", "fp.btn": "Send reset link", "fp.sent": "If this email has an account, a reset link is on its way. Check your inbox (and spam).",
      "back": "← Back", "close": "Close", "cancel": "Cancel", "ok": "OK",
      "acct.h": "My account", "acct.kid": "Learning now", "acct.switch": "Switch child", "acct.sync": "Sync now", "acct.last": "Last sync: {t}", "acct.never": "Not synced yet",
      "acct.out": "Log out", "acct.del": "Delete account and cloud data", "acct.shared": "The same account also works on the other learning site.",
      "kid.h": "Who is learning on this device?", "kid.add": "+ Add a child", "kid.name": "Child's nickname (no real name)", "kid.save": "Save", "kid.none": "No child profile yet. Add one first.", "kid.max": "Up to 10 child profiles.",
      "merge.h": "This device already has progress", "merge.body": "There are records for {n} topics here that aren't in the cloud yet. Add them to {nick}'s cloud progress? Both are kept; for the same question the better result wins.",
      "merge.yes": "Merge (recommended)", "merge.no": "Don't merge, use the cloud only", "merge.noNote": "If you don't merge, this device's records are kept as a backup copy, not deleted.",
      "out.unsaved": "Some records haven't been uploaded yet (maybe offline). If you log out now they stay on this device. Log out anyway?", "out.done": "Logged out. Your progress is in the cloud and comes back when you log in.",
      "pc.h": "Parent check", "pc.body": "\"{label}\" needs a parent. Enter the password of the parent account {email}.", "pc.btn": "Confirm", "pc.pin": "Use the parent PIN instead", "pc.go": "Continue", "pc.wrong": "Wrong password. {n} tries left.", "pc.locked": "Too many tries. Please wait {m} minutes.",
      "del.h": "Delete account", "del.body": "This permanently deletes the account, every child profile and all cloud progress. It can't be undone. Records on this device are kept. Enter your password and type DELETE below.", "del.word": "DELETE", "del.btn": "Delete forever", "del.done": "Account and cloud data deleted.",
      "rec.h": "Set a new password", "rec.btn": "Save new password", "rec.done": "New password saved. You're logged in.",
      "cb.ok": "🎉 Email confirmed. You're logged in!", "cb.bad": "This link was already used or has expired. Go back to the site and log in, or send the email again.", "cb.wait": "Checking…", "cb.home": "Back to the garden",
      "toast.loaded": "☁️ Cloud progress loaded", "toast.newer": "Another device has newer progress.", "toast.reload": "Refresh", "toast.in": "Logged in", "toast.kid": "{nick} is learning now",
      "e.cred": "Wrong email or password.", "e.unconfirmed": "This email isn't confirmed yet. Tap the link in the confirmation email first.", "e.exists": "This email already has an account. Please log in.", "e.weak": "That password is too weak. Use 8+ characters with letters and numbers.",
      "e.rate": "Too many emails: the site can only send a few emails per hour for now. Please try again in an hour or contact the site owner.", "e.notauth": "This address can't get emails from the site yet (it can only email its owner for now). Please contact the site owner, or use Google login if it is available.", "e.email": "Please enter a valid email.",
      "e.pwlen": "The password needs 8+ characters.", "e.pwsame": "The two passwords are different.", "e.consent": "Please tick the parent box first.", "e.net": "Can't reach the server. Check the connection and try again.", "e.generic": "Something went wrong: {m}", "e.word": "Please type DELETE.", "e.kid": "Please enter a nickname (up to 20 characters)."
    }
  };
  var THEME_TX = {
    treasure: {
      zh: { "chip.out": "🔐 登录", "chip.in": "💎 {nick}", "chip.inNoKid": "💎 已登录", "title": "💰 小金库云端保险箱", "sub.in": "登录以后，换手机、换电脑，小金库和衣橱都还在。", "banner": "💰 登录后，换设备小金库和衣橱也不会丢。", "cb.home": "回到小树的页面" },
      en: { "chip.out": "🔐 Log in", "chip.in": "💎 {nick}", "chip.inNoKid": "💎 Signed in", "title": "💰 Treasury cloud safe", "sub.in": "Log in and your treasury and wardrobe follow you to any device.", "banner": "💰 Log in so your treasury and wardrobe never get lost.", "cb.home": "Back to the site" }
    }
  };
  function T(k, vars) {
    var L = lang(), th = THEME_TX[THEME] && THEME_TX[THEME][L], s = (th && th[k] !== undefined) ? th[k] : (TX[L][k] !== undefined ? TX[L][k] : TX.zh[k]);
    if (s === undefined) return k;
    return String(s).replace(/\{(\w+)\}/g, function (m, n) { return vars && vars[n] !== undefined ? vars[n] : m; });
  }
  function F(t) { var e = new Error(t); e.friendly = t; return e; }
  function errText(e) {
    if (e && e.friendly) return e.friendly;
    var m = String((e && (e.code || "")) + " " + (e && e.message || e || "")).toLowerCase();
    if (/invalid login credentials|invalid_credentials/.test(m)) return T("e.cred");
    if (/email not confirmed|email_not_confirmed/.test(m)) return T("e.unconfirmed");
    if (/already registered|user_already_exists|already been registered/.test(m)) return T("e.exists");
    if (/weak|password should|weak_password/.test(m)) return T("e.weak");
    var w = /only request this after (\d+) seconds?/.exec(m); if (w) return T("e.wait", { s: w[1] });
    if (/rate limit|over_email_send_rate_limit|too many|429/.test(m)) return T("e.rate");
    if (/error sending|sending (confirmation|magic link|recovery)|smtp|unexpected_failure.*mail/.test(m)) return T("e.mailfail");
    if (/provider is not enabled|unsupported provider|validation_failed.*provider/.test(m)) return T("e.google");
    if (/not authorized|email_address_not_authorized/.test(m)) return T("e.notauth");
    if (/invalid.*email|email_address_invalid|validate email/.test(m)) return T("e.email");
    if (/failed to fetch|network|load failed|fetch/.test(m)) return T("e.net");
    return T("e.generic", { m: (e && e.message) || String(e) });
  }

  /* ---------- watch the page's own writes (keys it uses are "touched": their copy in memory may be newer than the cloud) ---------- */
  var touched = {}, reloading = false, pushTimer = null, firstDirtyAt = 0;
  Storage.prototype.getItem = function (k) { if (this === LS && M.classify(SITE, k)) touched[k] = 1; return rawGet.apply(this, arguments); };
  Storage.prototype.setItem = function (k, v) {
    if (this === LS && M.classify(SITE, k)) { touched[k] = 1; if (reloading) return; var r = rawSet.apply(this, arguments); onDirty(); return r; }
    return rawSet.apply(this, arguments);
  };
  Storage.prototype.removeItem = function (k) {
    if (this === LS && M.classify(SITE, k)) { touched[k] = 1; if (reloading) return; var r = rawRemove.apply(this, arguments); onDirty(); return r; }
    return rawRemove.apply(this, arguments);
  };
  function onDirty() {
    if (!state.student) return;
    var now = Date.now(); if (!firstDirtyAt) firstDirtyAt = now;
    clearTimeout(pushTimer);
    var wait = Math.max(0, Math.min(2500, 15000 - (now - firstDirtyAt)));   // 2.5 s after the last change, at most 15 s after the first
    pushTimer = setTimeout(function () { firstDirtyAt = 0; syncNow(false); }, wait);
    setChip();
  }

  /* ---------- state ---------- */
  var client = null, state = { session: null, students: [], student: null, status: "idle", lastSync: 0, ready: false, skipLocal: null };
  function user() { return state.session && state.session.user ? state.session.user : null; }
  function readBind() { var b = jget(K_BIND); return b && typeof b === "object" ? b : null; }
  function writeBind(b) { if (b) lsSet(K_BIND, JSON.stringify(b)); else lsDel(K_BIND); }
  function readBase(uid, sid) { var b = jget(K_BASE); return b && b.uid === uid && b.sid === sid && b.keys && typeof b.keys === "object" ? b : { uid: uid, sid: sid, keys: {} }; }
  function hintFor(key) { try { if (typeof PROGRESS_KEY === "string" && PROGRESS_KEY === key && typeof BANK_EPOCH === "string") return BANK_EPOCH; } catch (e) {} return null; }

  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.async = true; s.onload = res; s.onerror = function () { rej(new Error("load " + src)); }; document.head.appendChild(s); });
  }
  function injectCss() {
    if (document.querySelector("link[data-cloud-css]")) return;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = DIR + "cloud.css?v=20261130a"; l.setAttribute("data-cloud-css", "1"); document.head.appendChild(l);
  }
  function makeClient() {
    if (typeof window.__CLOUD_CLIENT_FACTORY__ === "function") return window.__CLOUD_CLIENT_FACTORY__(SB_URL, SB_KEY);   // tests only
    return window.supabase.createClient(SB_URL, SB_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: AUTH_PAGE, flowType: "implicit", storageKey: "learning-sites.auth.v1" }
    });
  }

  /* ---------- cloud reads / writes ---------- */
  var T_PROG = "progress", T_STATE = "site_state", T_DIAG = "diagnostic_results";
  async function selectAll(table, sid) {
    var out = [], from = 0;
    for (;;) {
      var r = await client.from(table).select("*").eq("student_id", sid).eq("site", SITE).order("storage_key").range(from, from + 999);
      if (r.error) throw r.error;
      out = out.concat(r.data || []);
      if (!r.data || r.data.length < 1000) return out;
      from += 1000;
    }
  }
  async function pullAll(sid) {
    var res = await Promise.all([selectAll(T_PROG, sid), selectAll(T_STATE, sid), selectAll(T_DIAG, sid)]);
    return { progress: res[0], state: res[1], diag: res[2] };
  }
  function byKey(rows) {
    var out = {};
    ["progress", "state", "diag"].forEach(function (t) { rows[t].forEach(function (r) { var o = out[r.storage_key] = out[r.storage_key] || { progress: [], state: [], diag: [] }; o[t].push(r); }); });
    return out;
  }
  function chunks(a, n) { var out = []; for (var i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }
  async function upload(diff, sid, uid) {
    var map = { progress: [T_PROG, "student_id,site,storage_key,kp_id", ["site", "storage_key", "grade", "subject", "kp_id", "mastered", "score", "answered", "data"]],
      state: [T_STATE, "student_id,site,storage_key,part", ["site", "storage_key", "part", "data"]],
      diag: [T_DIAG, "student_id,site,storage_key", ["site", "storage_key", "grade", "attempts", "last_at", "data"]] };
    for (var t in map) {
      var rows = diff.up[t].map(function (r) { var o = { student_id: sid, owner_id: uid }; map[t][2].forEach(function (c) { o[c] = r[c]; }); return o; });
      var parts = chunks(rows, 300);
      for (var i = 0; i < parts.length; i++) { var u = await client.from(map[t][0]).upsert(parts[i], { onConflict: map[t][1] }); if (u.error) throw u.error; }
      var dels = {}; diff.del[t].forEach(function (r) { (dels[r.storage_key] = dels[r.storage_key] || []).push(t === "progress" ? r.kp_id : t === "state" ? r.part : null); });
      for (var k in dels) {
        if (t === "diag") { var d0 = await client.from(T_DIAG).delete().eq("student_id", sid).eq("site", SITE).eq("storage_key", k); if (d0.error) throw d0.error; continue; }
        var col = t === "progress" ? "kp_id" : "part", ids = chunks(dels[k], 100);
        for (var j = 0; j < ids.length; j++) { var d = await client.from(map[t][0]).delete().eq("student_id", sid).eq("site", SITE).eq("storage_key", k).in(col, ids[j]); if (d.error) throw d.error; }
      }
    }
  }

  /* ---------- the sync ---------- */
  var syncing = null, again = false;
  function syncNow(initial, force) {
    if (!state.student || !user()) return Promise.resolve(false);
    if (syncing) { if (initial) return syncing.then(function () { return syncNow(initial, force); }); again = true; return syncing; }
    syncing = doSync(!!initial, !!force).then(function (ok) { syncing = null; if (again) { again = false; return syncNow(false); } return ok; });
    return syncing;
  }
  async function doSync(initial, force) {
    var uid = user().id, sid = state.student.id;
    state.status = "syncing"; setChip();
    try {
      var remote = await pullAll(sid), RK = byKey(remote), base = readBase(uid, sid);
      var keys = {}; syncedKeys().forEach(function (k) { keys[k] = 1; }); Object.keys(RK).forEach(function (k) { if (M.classify(SITE, k)) keys[k] = 1; }); Object.keys(base.keys).forEach(function (k) { keys[k] = 1; });
      var want = { progress: [], state: [], diag: [] }, writes = {}, newBase = {}, touchedChanged = false;
      Object.keys(keys).forEach(function (key) {
        var c = M.classify(SITE, key); if (!c) return;
        var L = state.skipLocal && state.skipLocal[key] ? undefined : readLocal(key);
        var R = M.join(SITE, key, RK[key] || {}), B = base.keys[key];
        var V = M.isReset(c.kind, B, L) ? L : M.merge3(c.kind, B, L, R, hintFor(key));
        if (V === undefined) return;
        var rows = M.split(SITE, key, V);
        want.progress = want.progress.concat(rows.progress); want.state = want.state.concat(rows.state); want.diag = want.diag.concat(rows.diag);
        if (!M.eq(V, L)) { writes[key] = V; if (touched[key]) touchedChanged = true; }
        newBase[key] = V;
      });
      await upload(M.diffRows(want, remote), sid, uid);
      // apply to this device. A key the page holds in memory can only be replaced by reloading the page.
      var rl = {}; try { rl = JSON.parse(SS.getItem(S_RELOAD) || "{}") || {}; } catch (e) {}
      var recent = Number(rl.t) > Date.now() - 20000 ? Number(rl.n) || 0 : 0;   // loop guard: at most 2 automatic reloads in 20 s
      var canReload = initial && touchedChanged && (force || recent < 2);
      Object.keys(writes).forEach(function (key) {
        if (touched[key] && !canReload) { var L0 = state.skipLocal && state.skipLocal[key] ? undefined : readLocal(key); if (L0 !== undefined) newBase[key] = L0; else delete newBase[key]; return; }
        lsSet(key, JSON.stringify(writes[key]));
      });
      lsSet(K_BASE, JSON.stringify({ uid: uid, sid: sid, keys: newBase }));
      state.skipLocal = null;
      state.status = "ok"; state.lastSync = Date.now(); setChip(); renderSheetIfOpen();
      if (canReload) { reloading = true; try { SS.setItem(S_RELOAD, JSON.stringify({ t: Date.now(), n: recent + 1 })); SS.setItem(S_JUST, "1"); } catch (e) {} location.reload(); return true; }
      if (touchedChanged && !initial) toast(T("toast.newer"), T("toast.reload"), function () { location.reload(); });
      return true;
    } catch (e) {
      state.status = "offline"; setChip();
      if (window.console) console.warn("cloud sync:", e && e.message || e);
      clearTimeout(pushTimer); pushTimer = setTimeout(function () { syncNow(false); }, 30000);
      return false;
    }
  }

  /* ---------- sign-in methods: Google (only when switched on in Supabase), email link; consent; return address ---------- */
  var K_RET = "learning-sites.auth.return.v1", googleOn = null;
  function checkGoogle() {
    if (googleOn !== null) return Promise.resolve(googleOn);
    try { var c = SS.getItem(P + "google"); if (c === "1" || c === "0") { googleOn = c === "1"; return Promise.resolve(googleOn); } } catch (e) {}
    return fetch(SB_URL + "/auth/v1/settings", { headers: { apikey: SB_KEY } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      googleOn = !!(j && j.external && j.external.google); try { SS.setItem(P + "google", googleOn ? "1" : "0"); } catch (e) {}
      if (googleOn && (view === "in" || view === "up")) renderSheet(); return googleOn;
    }).catch(function () { return false; });
  }
  function rememberReturn() { lsSet(K_RET, JSON.stringify({ u: location.href.split("#")[0], t: Date.now() })); }
  function returnUrl() {
    var r = jget(K_RET); if (!r || !r.u || Date.now() - Number(r.t) > 3600000) return null;
    try { var x = new URL(r.u); return x.origin === location.origin ? x.href : null; } catch (e) { return null; }
  }
  function consented(u) { return !!(u && u.user_metadata && u.user_metadata.parent_consent_at); }
  function noPassword(u) { var p = u && u.app_metadata && u.app_metadata.providers; return !!(p && p.length && p.indexOf("email") < 0); }
  function googleBlock() { return googleOn ? btn("google", T("g.btn"), "google") + "<div class=\"cloud-or\"><span>" + esc(T("or")) + "</span></div>" : ""; }

  /* ---------- account flow ---------- */
  async function loadStudents() {
    var r = await client.from("students").select("id,nickname,avatar,created_at").order("created_at");
    if (r.error) throw r.error;
    state.students = r.data || [];
    return state.students;
  }
  function localSummary() {
    var n = 0; syncedKeys().forEach(function (k) { var c = M.classify(SITE, k); if (c.kind === "progress") n += M.countKps(c.kind, readLocal(k)); });
    return n;
  }
  async function afterSignIn(fromLoad) {
    if (!consented(user())) { openSheet("consent"); setChip(); return; }   // first login by Google or email link (or an account made before consent was recorded)
    try { await loadStudents(); } catch (e) { state.status = "offline"; setChip(); return; }
    var u = user(), bind = readBind(), pick = null;
    if (bind && bind.uid === u.id) pick = state.students.filter(function (s) { return s.id === bind.sid; })[0] || null;
    if (!pick && state.students.length) {
      // a new device for this site: pick the child only when exactly one child already has records on this site (else ask)
      try {
        var r = await client.from(T_STATE).select("student_id").eq("site", SITE).limit(1000);
        var ids = {}; (r.data || []).forEach(function (x) { ids[x.student_id] = 1; });
        var withData = state.students.filter(function (s) { return ids[s.id]; });
        if (!r.error && withData.length === 1) pick = withData[0];
      } catch (e) {}
    }
    if (!pick) { openSheet("kids"); setChip(); return; }
    await chooseStudent(pick, fromLoad);
  }
  async function chooseStudent(s, fromLoad) {
    var u = user(), bind = readBind(), base = jget(K_BASE);
    var switching = bind && (bind.uid !== u.id || bind.sid !== s.id);
    var hasBase = base && base.uid === u.id && base.sid === s.id;
    var cleared = false;
    if (switching && bind.uid === u.id && hasBaseFor(bind)) {
      // same account, another child on this device: upload the current child's last changes, then start from that child's cloud record.
      // Only clear this device when that upload worked; otherwise the records stay and are offered as a merge.
      var ok = state.student && state.student.id === bind.sid ? await syncNow(false) : false;
      if (ok) { reloading = true; syncedKeys().forEach(function (k) { lsDel(k); }); cleared = true; }
      lsDel(K_BASE); hasBase = false;
    }
    state.student = s; writeBind({ uid: u.id, sid: s.id, nick: s.nickname });
    if (cleared) { closeSheet(); await syncNow(true, true); reloading = true; location.reload(); return; }   // the page still holds the other child's record in memory
    setChip();
    var n = hasBase ? 0 : localSummary();
    if (n > 0) { openSheet("merge", { n: n }); return; }
    closeSheet();
    if (!fromLoad) toast(T("toast.kid", { nick: s.nickname }));
    await syncNow(true);
  }
  function hasBaseFor(b) { var x = jget(K_BASE); return !!(x && x.uid === b.uid && x.sid === b.sid); }
  async function doMerge(yes) {
    if (!yes) {   // keep a backup copy of this device's records, then use the cloud only
      var skip = {};
      syncedKeys().forEach(function (k) { var v = lsGet(k); if (v != null) { lsSet(k + ".before-cloud.v1", v); skip[k] = 1; } });
      state.skipLocal = skip;
    }
    closeSheet();
    await syncNow(true, true);
  }
  async function logout() {
    var ok = state.student ? await syncNow(false) : true;
    if (!ok && !window.confirm(T("out.unsaved"))) return;
    try { await client.auth.signOut({ scope: "local" }); } catch (e) {}
    if (ok) { syncedKeys().forEach(function (k) { lsDel(k); }); }   // the cloud has it all; a shared device keeps nothing of this child
    lsDel(K_BASE); writeBind(null);
    state.session = null; state.student = null; state.students = [];
    reloading = true;
    try { SS.setItem(S_JUST, "out"); } catch (e) {}
    location.reload();
  }

  /* ---------- parent check by account password (used by 重置进度 / 导入进度) ---------- */
  var pcResolve = null;
  function plock() { var o = jget(K_PLOCK) || {}; return { fails: Number(o.fails) || 0, until: Number(o.until) || 0 }; }
  API.signedIn = function () { return !!(user() && state.ready); };
  API.status = function () { return state.status; };
  API.syncNow = function () { return syncNow(false); };
  API.open = function (view) { openSheet(view || (user() ? "account" : "in")); };
  /* resolves "ok" (password right), "pin" (parent chose the PIN screen) or "cancel".
     opts.tap: finish with one more tap, so the next step (opening the phone's file chooser for 导入进度) runs inside a real tap */
  API.confirmParent = function (label, opts) {
    if (!API.signedIn() || noPassword(user())) return Promise.resolve("pin");
    return new Promise(function (res) { pcResolve = res; openSheet("parent", { label: label || "", tap: !!(opts && opts.tap) }); });
  };
  function finishParent(v) { var r = pcResolve; pcResolve = null; closeSheet(); if (r) r(v); }

  /* ---------- UI: chip, banner, sheet, toast ---------- */
  var focusedView = null, chip = null, sheet = null, view = null, viewArg = null, msg = "", msgOk = false, busy = false;
  function chipText() {
    if (!user()) return T("chip.out");
    var s = state.status === "syncing" ? " · " + T("chip.sync") : state.status === "offline" ? " · " + T("chip.off") : "";
    return (state.student ? T("chip.in", { nick: state.student.nickname }) : T("chip.inNoKid")) + s;
  }
  function setChip() { if (chip) { chip.textContent = chipText(); chip.setAttribute("data-status", user() ? state.status : "out"); } }
  function mount() {
    if (AUTH_PAGE) return;
    if (!chip) { chip = document.createElement("button"); chip.type = "button"; chip.className = "cloud-chip"; chip.setAttribute("data-cloud-theme", THEME);
      chip.addEventListener("click", function () { API.open(); }); }
    setChip();
    var m = C.MOUNT || {}, host = m.selector ? document.querySelector(m.selector) : null;
    if (host && !host.contains(chip) && !(m.after && host.nextSibling === chip)) {
      var before = m.before ? host.querySelector(m.before) : null;
      if (m.after) host.parentNode.insertBefore(chip, host.nextSibling);
      else if (before) host.insertBefore(chip, before); else host.appendChild(chip);
      chip.classList.remove("cloud-chip-float");
    } else if (!host && !chip.parentNode) { chip.classList.add("cloud-chip-float"); document.body.appendChild(chip); }
  }
  function banner() {
    if (AUTH_PAGE || user() || /^#(p=|diag|parent)/.test(location.hash)) return;
    var b = jget(K_BANNER); if (b && b.until > Date.now()) return;
    var el = document.createElement("div"); el.className = "cloud-banner"; el.setAttribute("data-cloud-theme", THEME); el.setAttribute("role", "status");
    el.innerHTML = "<span>" + esc(T("banner")) + "</span><button type=\"button\" class=\"cloud-banner-go\">" + esc(T("banner.go")) + "</button><button type=\"button\" class=\"cloud-banner-x\" aria-label=\"" + esc(T("close")) + "\">×</button>";
    el.addEventListener("click", function (e) {
      if (e.target.closest(".cloud-banner-go")) { el.remove(); API.open("in"); }
      else if (e.target.closest(".cloud-banner-x")) { el.remove(); lsSet(K_BANNER, JSON.stringify({ until: Date.now() + 14 * 864e5 })); }
    });
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 15000);
  }
  var toastEl = null, toastTimer = null;
  function toast(text, actLabel, act) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "cloud-toast"; toastEl.setAttribute("data-cloud-theme", THEME); toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = "<span>" + esc(text) + "</span>" + (actLabel ? "<button type=\"button\">" + esc(actLabel) + "</button>" : "");
    var b = toastEl.querySelector("button"); if (b) b.onclick = function () { toastEl.hidden = true; act(); };
    toastEl.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, actLabel ? 9000 : 3000);
  }
  function field(name, label, type, ac, extra) {
    var pw = type === "password";
    return "<label class=\"cloud-f\"><span>" + esc(label) + "</span><span class=\"cloud-in-wrap\"><input name=\"" + name + "\" type=\"" + type + "\" autocomplete=\"" + ac + "\"" + (extra || "") + (type === "email" ? " inputmode=\"email\" autocapitalize=\"off\" spellcheck=\"false\"" : "") + ">" +
      (pw ? "<button type=\"button\" class=\"cloud-eye\" data-eye=\"" + name + "\">" + esc(T("show")) + "</button>" : "") + "</span></label>";
  }
  function link(act, text, cls) { return "<button type=\"button\" class=\"cloud-link " + (cls || "") + "\" data-act=\"" + act + "\">" + esc(text) + "</button>"; }
  function btn(act, text, cls) { return "<button type=\"button\" class=\"cloud-btn " + (cls || "") + "\" data-act=\"" + act + "\"" + (busy ? " disabled" : "") + ">" + esc(text) + "</button>"; }
  function kidList() {
    return "<div class=\"cloud-kids\">" + state.students.map(function (s) {
      var on = state.student && state.student.id === s.id;
      return "<button type=\"button\" class=\"cloud-kid" + (on ? " on" : "") + "\" data-kid=\"" + esc(s.id) + "\"><span class=\"cloud-kid-av\">" + esc(s.avatar || (THEME === "treasure" ? "💎" : "🌱")) + "</span>" + esc(s.nickname) + "</button>";
    }).join("") + "</div>";
  }
  function fmtTime(ms) { try { return new Intl.DateTimeFormat(lang() === "en" ? "en-GB" : "zh-CN", { timeZone: "Asia/Singapore", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms)); } catch (e) { return new Date(ms).toISOString(); } }
  function body() {
    var u = user(), a = viewArg || {};
    switch (view) {
      case "in": return "<h3>" + esc(T("in.h")) + "</h3><p class=\"cloud-note\">" + esc(T("sub.in")) + "</p>" + googleBlock() + field("email", T("email"), "email", "email") + field("pw", T("pw"), "password", "current-password") +
        btn("signin", T("in.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-ml", T("in.magic")) + link("go-up", T("in.toUp")) + link("go-fp", T("in.forgot")) + "</div>";
      case "ml": return "<h3>" + esc(T("ml.h")) + "</h3><p class=\"cloud-note\">" + esc(T("ml.note")) + "</p>" + field("email", T("email"), "email", "email") + btn("magic", T("ml.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("back")) + "</div>";
      case "consent": return "<h3>" + esc(T("cs.h")) + "</h3><p class=\"cloud-note\">" + esc(T("cs.body")) + "</p><p class=\"cloud-email\">" + esc(u ? u.email : "") + "</p>" +
        "<label class=\"cloud-check\"><input type=\"checkbox\" name=\"consent\"><span>" + esc(T("up.consent")) + "</span></label>" + btn("consent-ok", T("cs.btn"), "primary") + "<div class=\"cloud-links\">" + link("consent-no", T("cs.no")) + "</div>";
      case "setpw": return "<h3>" + esc(T("acct.setpw")) + "</h3>" + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") + btn("setpw-ok", T("rec.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-acct", T("cancel")) + "</div>";
      case "up": return "<h3>" + esc(T("up.h")) + "</h3>" + googleBlock() + field("email", T("email"), "email", "email") + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") +
        "<label class=\"cloud-check\"><input type=\"checkbox\" name=\"consent\"><span>" + esc(T("up.consent")) + "</span></label>" + btn("signup", T("up.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("up.toIn")) + "</div>";
      case "sent": return "<h3>" + esc(T("up.sentH")) + "</h3><p class=\"cloud-note\">" + esc(T("up.sent", { email: a.email || "" })) + "</p>" + btn("go-in", T("in.btn"), "primary") + "<div class=\"cloud-links\">" + link("resend", T("up.resend")) + "</div>";
      case "fp": return "<h3>" + esc(T("fp.h")) + "</h3><p class=\"cloud-note\">" + esc(T("fp.note")) + "</p>" + field("email", T("email"), "email", "email") + btn("forgot", T("fp.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("back")) + "</div>";
      case "kids": return "<h3>" + esc(T("kid.h")) + "</h3>" + (state.students.length ? kidList() : "<p class=\"cloud-note\">" + esc(T("kid.none")) + "</p>") +
        (state.students.length < 10 ? "<div class=\"cloud-add\">" + field("nick", T("kid.name"), "text", "off", " maxlength=\"20\"") + btn("addkid", T("kid.save"), state.students.length ? "" : "primary") + "</div>" : "<p class=\"cloud-note\">" + esc(T("kid.max")) + "</p>") +
        (state.student ? "<div class=\"cloud-links\">" + link("go-acct", T("back")) + "</div>" : "");
      case "merge": return "<h3>" + esc(T("merge.h")) + "</h3><p class=\"cloud-note\">" + esc(T("merge.body", { n: a.n, nick: state.student ? state.student.nickname : "" })) + "</p>" +
        btn("merge-yes", T("merge.yes"), "primary") + btn("merge-no", T("merge.no")) + "<p class=\"cloud-small\">" + esc(T("merge.noNote")) + "</p>";
      case "account": return "<h3>" + esc(T("acct.h")) + "</h3><p class=\"cloud-email\">" + esc(u ? u.email : "") + "</p>" +
        "<div class=\"cloud-row\"><span>" + esc(T("acct.kid")) + "</span><strong>" + esc(state.student ? state.student.nickname : "—") + "</strong>" + link("go-kids", T("acct.switch")) + "</div>" +
        "<p class=\"cloud-small\">" + esc(state.lastSync ? T("acct.last", { t: fmtTime(state.lastSync) }) : T("acct.never")) + (state.status === "offline" ? " · " + esc(T("chip.off")) : "") + "</p>" +
        btn("sync", T("acct.sync"), "primary") + btn("signout", T("acct.out")) + "<p class=\"cloud-small\">" + esc(T("acct.multi")) + " " + esc(T("acct.shared")) + "</p><div class=\"cloud-links\">" + link("go-setpw", T("acct.setpw")) + link("go-del", T("acct.del"), "danger") + "</div>";
      case "parent": var lk = plock(), wait = Math.ceil((lk.until - Date.now()) / 60000);
        return "<h3>" + esc(T("pc.h")) + "</h3><p class=\"cloud-note\">" + esc(T("pc.body", { label: a.label || "", email: u ? u.email : "" })) + "</p>" + field("pw", T("pw"), "password", "current-password") + "<p class=\"cloud-small\">" + esc(T("pc.nopw")) + "</p>" +
          (wait > 0 ? "<p class=\"cloud-msg\">" + esc(T("pc.locked", { m: wait })) + "</p>" : "") + btn("pc-ok", T("pc.btn"), "primary") + "<div class=\"cloud-links\">" + link("pc-pin", T("pc.pin")) + link("pc-cancel", T("cancel")) + "</div>";
      case "pc-go": return "<h3>✅ " + esc(T("pc.h")) + "</h3><p class=\"cloud-note\">" + esc(a.label || "") + "</p>" + btn("pc-go", T("pc.go"), "primary") + "<div class=\"cloud-links\">" + link("pc-cancel", T("cancel")) + "</div>";
      case "del": var np = noPassword(u); return "<h3>" + esc(T("del.h")) + "</h3><p class=\"cloud-note\">" + esc(T(np ? "del.bodyG" : "del.body")) + "</p>" + (np ? "" : field("pw", T("pw"), "password", "current-password")) + field("word", "", "text", "off") +
        btn("del-ok", T("del.btn"), "danger") + "<div class=\"cloud-links\">" + link("go-acct", T("cancel")) + "</div>";
      case "rec": return "<h3>" + esc(T("rec.h")) + "</h3>" + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") + btn("rec-ok", T("rec.btn"), "primary");
      case "cb": return "<h3>" + esc(a.title || "") + "</h3>" + (a.text ? "<p class=\"cloud-note\">" + esc(a.text) + "</p>" : "") + (a.home ? "<a class=\"cloud-btn primary\" href=\"" + esc(returnUrl() || ROOT + "index.html") + "\">" + esc(T("cb.home")) + "</a>" : "");
    }
    return "";
  }
  function renderSheet() {
    if (!sheet) return;
    var keep = {}; sheet.querySelectorAll("input[name]").forEach(function (i) { keep[i.name] = i.type === "checkbox" ? i.checked : i.value; });
    var card = "<div class=\"cloud-card\" role=\"dialog\" aria-modal=\"true\" aria-label=\"" + esc(T("title")) + "\">" +
      (AUTH_PAGE ? "" : "<button type=\"button\" class=\"cloud-x\" data-act=\"close\" aria-label=\"" + esc(T("close")) + "\">×</button>") +
      "<div class=\"cloud-head\">" + esc(T("title")) + "</div><div class=\"cloud-body\">" + body() +
      (msg ? "<p class=\"cloud-msg" + (msgOk ? " ok" : "") + "\" role=\"alert\">" + esc(msg) + "</p>" : "") + "</div></div>";
    sheet.innerHTML = (AUTH_PAGE ? "" : "<div class=\"cloud-backdrop\" data-act=\"close\"></div>") + card;
    sheet.querySelectorAll("input[name]").forEach(function (i) { if (keep[i.name] !== undefined) { if (i.type === "checkbox") i.checked = keep[i.name]; else i.value = keep[i.name]; } });
    if (focusedView !== view) { focusedView = view; var f = sheet.querySelector("input:not([type=checkbox])"); if (f && !f.value && !AUTH_PAGE) setTimeout(function () { if (document.activeElement === document.body || !document.activeElement) try { f.focus({ preventScroll: true }); } catch (e) {} }, 40); }
  }
  function renderSheetIfOpen() { if (sheet && !sheet.hidden && view === "account") renderSheet(); }
  function openSheet(v, arg) {
    if (!sheet) {
      sheet = document.createElement("div"); sheet.className = "cloud-sheet" + (AUTH_PAGE ? " cloud-page" : ""); sheet.setAttribute("data-cloud-theme", THEME);
      sheet.addEventListener("click", onSheetClick); sheet.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") { e.preventDefault(); var p = sheet.querySelector(".cloud-btn.primary, .cloud-btn.danger"); if (p) p.click(); } else if (e.key === "Escape" && !AUTH_PAGE) doClose(); });
      (document.getElementById("cloud-auth-root") || document.body).appendChild(sheet);
    }
    if (view !== v) { msg = ""; sheet.innerHTML = ""; }
    view = v; viewArg = arg || null; sheet.hidden = false;
    if ((v === "in" || v === "up") && googleOn === null) checkGoogle();
    if (!AUTH_PAGE) document.documentElement.classList.add("cloud-open");
    renderSheet();
  }
  function closeSheet() { if (sheet) { sheet.hidden = true; sheet.innerHTML = ""; } view = null; focusedView = null; msg = ""; document.documentElement.classList.remove("cloud-open"); }
  function val(n) { var i = sheet && sheet.querySelector("[name=\"" + n + "\"]"); return i ? (i.type === "checkbox" ? i.checked : String(i.value || "").trim()) : ""; }
  function say(m, ok) { msg = m || ""; msgOk = !!ok; renderSheet(); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  async function run(fn) { if (busy) return; busy = true; renderSheet(); try { await fn(); } catch (e) { msg = errText(e); msgOk = false; } busy = false; if (sheet && !sheet.hidden) renderSheet(); }
  function doClose() { if (view === "parent" || view === "pc-go") return finishParent("cancel"); if (view === "merge" || view === "consent") return; closeSheet(); }
  function onSheetClick(e) {
    var eye = e.target.closest && e.target.closest("[data-eye]");
    if (eye) { var i = sheet.querySelector("[name=\"" + eye.dataset.eye + "\"]"); var show = i.type === "password"; i.type = show ? "text" : "password"; eye.textContent = T(show ? "hide" : "show"); return; }
    var k = e.target.closest && e.target.closest("[data-kid]");
    if (k) { var s = state.students.filter(function (x) { return x.id === k.dataset.kid; })[0]; if (s) run(function () { return chooseStudent(s, false); }); return; }
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b) return;
    var act = b.dataset.act;
    if (act === "close") return doClose();
    if (act === "go-in") return openSheet("in");
    if (act === "go-up") return openSheet("up");
    if (act === "go-fp") return openSheet("fp");
    if (act === "go-acct") return openSheet("account");
    if (act === "go-kids") return run(async function () { await loadStudents(); openSheet("kids"); });
    if (act === "go-del") return openSheet("del");
    if (act === "go-ml") return openSheet("ml");
    if (act === "go-setpw") return openSheet("setpw");
    if (act === "google") return run(async function () {
      rememberReturn();
      var r = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: AUTH_URL, queryParams: { prompt: "select_account" } } });
      if (r.error) throw r.error;
    });
    if (act === "magic") return run(async function () {
      var em = val("email"); if (!validEmail(em)) throw F(T("e.email"));
      rememberReturn();
      var r = await client.auth.signInWithOtp({ email: em, options: { emailRedirectTo: AUTH_URL, shouldCreateUser: true } });
      if (r.error) throw r.error; say(T("ml.sent", { email: em }), true);
    });
    if (act === "consent-ok") return run(async function () {
      if (!val("consent")) throw F(T("e.consent"));
      var r = await client.auth.updateUser({ data: { parent_consent_at: new Date().toISOString() } }); if (r.error) throw r.error;
      var s = await client.auth.getSession(); state.session = s.data && s.data.session;
      if (state.session && !consented(state.session.user) && r.data && r.data.user) state.session = Object.assign({}, state.session, { user: r.data.user });
      closeSheet(); await afterSignIn(false);
    });
    if (act === "consent-no") return run(async function () {
      try { await client.auth.signOut({ scope: "local" }); } catch (e) {}
      state.session = null; state.student = null; setChip(); closeSheet();
    });
    if (act === "setpw-ok") return run(async function () {
      var pw = val("pw"); if (pw.length < 8) throw F(T("e.pwlen")); if (pw !== val("pw2")) throw F(T("e.pwsame"));
      var r = await client.auth.updateUser({ password: pw }); if (r.error) throw r.error;
      openSheet("account"); toast(T("acct.pwdone"));
    });
    if (act === "signin") return run(async function () {
      var em = val("email"), pw = val("pw");
      if (!validEmail(em)) throw F(T("e.email"));
      var r = await client.auth.signInWithPassword({ email: em, password: pw });
      if (r.error) throw r.error;
      state.session = r.data.session; state.ready = true; setChip(); toast(T("toast.in"));
      closeSheet(); await afterSignIn(false);
    });
    if (act === "signup") return run(async function () {
      var em = val("email"), pw = val("pw");
      if (!validEmail(em)) throw F(T("e.email"));
      if (pw.length < 8) throw F(T("e.pwlen"));
      if (pw !== val("pw2")) throw F(T("e.pwsame"));
      if (!val("consent")) throw F(T("e.consent"));
      var r = await client.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: AUTH_URL, data: { parent_consent_at: new Date().toISOString() } } });
      if (r.error) throw r.error;
      if (r.data && r.data.user && Array.isArray(r.data.user.identities) && r.data.user.identities.length === 0) throw F(T("e.exists"));   // Supabase hides existing accounts this way
      if (r.data && r.data.session) { state.session = r.data.session; state.ready = true; setChip(); closeSheet(); await afterSignIn(false); return; }   // projects without email confirmation
      openSheet("sent", { email: em });
    });
    if (act === "resend") return run(async function () {
      var r = await client.auth.resend({ type: "signup", email: (viewArg && viewArg.email) || "", options: { emailRedirectTo: AUTH_URL } });
      if (r.error) throw r.error; say(T("up.resent"), true);
    });
    if (act === "forgot") return run(async function () {
      var em = val("email"); if (!validEmail(em)) throw F(T("e.email"));
      var r = await client.auth.resetPasswordForEmail(em, { redirectTo: AUTH_URL });
      if (r.error) throw r.error; say(T("fp.sent"), true);
    });
    if (act === "addkid") return run(async function () {
      var n = val("nick"); if (!n || n.length > 20) throw F(T("e.kid"));
      var r = await client.from("students").insert({ nickname: n, owner_id: user().id }).select("id,nickname,avatar,created_at").single();
      if (r.error) throw r.error;
      await loadStudents();
      await chooseStudent(r.data, false);
    });
    if (act === "merge-yes") return run(function () { return doMerge(true); });
    if (act === "merge-no") return run(function () { return doMerge(false); });
    if (act === "sync") return run(async function () { var ok = await syncNow(false); if (!ok) throw F(T("e.net")); });
    if (act === "signout") return run(logout);
    if (act === "pc-pin") return finishParent("pin");
    if (act === "pc-go") return finishParent("ok");
    if (act === "pc-cancel") return finishParent("cancel");
    if (act === "pc-ok") return run(async function () {
      var lk = plock(); if (lk.until > Date.now()) throw F(T("pc.locked", { m: Math.ceil((lk.until - Date.now()) / 60000) }));
      var r = await client.auth.signInWithPassword({ email: user().email, password: val("pw") });
      if (r.error) {
        var f = lk.fails + 1;
        if (f >= 5) { lsSet(K_PLOCK, JSON.stringify({ fails: 0, until: Date.now() + 5 * 60000 })); throw F(T("pc.locked", { m: 5 })); }
        lsSet(K_PLOCK, JSON.stringify({ fails: f, until: 0 })); throw F(T("pc.wrong", { n: 5 - f }));
      }
      lsDel(K_PLOCK); state.session = r.data.session;
      if (viewArg && viewArg.tap) openSheet("pc-go", viewArg); else finishParent("ok");
    });
    if (act === "del-ok") return run(async function () {
      if (val("word") !== T("del.word") && val("word") !== "删除" && val("word").toUpperCase() !== "DELETE") throw F(T("e.word"));
      if (!noPassword(user())) { var r = await client.auth.signInWithPassword({ email: user().email, password: val("pw") }); if (r.error) throw r.error; }
      var d = await client.rpc("delete_my_account"); if (d.error) throw d.error;
      try { await client.auth.signOut({ scope: "local" }); } catch (e) {}
      lsDel(K_BASE); writeBind(null); state.session = null; state.student = null; setChip();
      openSheet("cb", { title: T("del.done") });
    });
    if (act === "rec-ok") return run(async function () {
      var pw = val("pw"); if (pw.length < 8) throw F(T("e.pwlen")); if (pw !== val("pw2")) throw F(T("e.pwsame"));
      var r = await client.auth.updateUser({ password: pw }); if (r.error) throw r.error;
      openSheet("cb", { title: T("rec.done"), home: true });
    });
  }

  /* ---------- start ---------- */
  function relang() { setChip(); if (sheet && !sheet.hidden) renderSheet(); }
  document.addEventListener("garden:lang", relang);
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-lang]")) setTimeout(relang, 0); });
  window.addEventListener("online", function () { syncNow(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && pushTimer) { clearTimeout(pushTimer); firstDirtyAt = 0; syncNow(false); } });

  async function startAuthPage() {
    var h = new URLSearchParams(START_HASH.slice(1)), q = new URLSearchParams(START_SEARCH);
    var type = h.get("type") || q.get("type"), err = h.get("error_description") || q.get("error_description") || h.get("error") || q.get("error");
    openSheet("cb", { title: T("cb.wait") });
    if (err) { var ec = h.get("error_code") || q.get("error_code") || ""; openSheet("cb", { title: /otp|expired|invalid/i.test(ec + " " + err) ? T("cb.bad") : T("cb.fail"), text: /otp|expired/i.test(ec) ? "" : err, home: true }); return; }
    var recovery = type === "recovery";
    client.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") recovery = true; });
    var r = await client.auth.getSession();
    state.session = r.data && r.data.session; state.ready = true;
    if (!state.session) { openSheet("cb", { title: T("cb.bad"), home: true }); return; }
    if (recovery) return openSheet("rec");
    var ret = returnUrl();   // email link or Google opened on the device that asked for it: go straight back to that page
    if (ret) { openSheet("cb", { title: T("cb.back") }); lsDel(K_RET); setTimeout(function () { location.replace(ret); }, 600); return; }
    openSheet("cb", { title: T(type === "signup" ? "cb.ok" : "cb.in"), home: true });
  }
  async function start() {
    injectCss();
    if (!window.supabase && typeof window.__CLOUD_CLIENT_FACTORY__ !== "function") await loadScript(DIR + "supabase.js?v=2.119.2");
    client = makeClient();
    if (AUTH_PAGE) return startAuthPage();
    mount();
    if (C.MOUNT && C.MOUNT.watch) new MutationObserver(function () {   // pages that redraw their header (xiaoshu route()): put the chip back into the visible header
      var h = document.querySelector(C.MOUNT.selector);
      if (chip && h && !h.contains(chip) && !(C.MOUNT.after && h.nextSibling === chip)) mount();
    }).observe(document.body, { childList: true, subtree: true });
    var r = await client.auth.getSession();
    state.session = r.data && r.data.session; state.ready = true;
    client.auth.onAuthStateChange(function (ev, s) { state.session = s; if (ev === "SIGNED_OUT") { state.student = null; } setChip(); });
    setChip();
    var just = null; try { just = SS.getItem(S_JUST); SS.removeItem(S_JUST); } catch (e) {}
    if (just === "1") toast(T("toast.loaded")); else if (just === "out") toast(T("out.done"));
    if (state.session) await afterSignIn(true); else banner();
  }
  function boot() { start().catch(function (e) { if (window.console) console.warn("cloud:", e && e.message || e); state.status = "offline"; setChip(); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
