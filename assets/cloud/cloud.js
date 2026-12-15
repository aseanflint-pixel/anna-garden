/* cloud.js — built from cloud-pin.js + cloud-merge.js + cloud-main.js (2026-12-01) */
/* cloud-pin.js — parent PIN hashing shared by both sites (PBKDF2-HMAC-SHA256, random 16-byte salt).
   Record: { v:2, alg:"pbkdf2-sha256", it:<iterations>, salt:<hex>, hash:<hex 32 bytes>, setAt:<ISO>, uid:<account id or null> }
   make(pin) uses WebCrypto (async). verify(pin, rec) is synchronous (pure JS, same maths) because the sites' PIN screens are synchronous;
   it also works offline. Only this hash is ever stored (on the device and in the cloud), never the PIN. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api; else root.CloudPin = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var ITER = 150000, MIN_ITER = 100000;
  var K = new Int32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,
    0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,
    0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,
    0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,
    0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  var W = new Int32Array(64);
  // one SHA-256 compression of the 16 words in m (Int32Array) into state s (Int32Array(8))
  function compress(s, m) {
    var i, a = s[0], b = s[1], c = s[2], d = s[3], e = s[4], f = s[5], g = s[6], h = s[7], t1, t2, x, y;
    for (i = 0; i < 16; i++) W[i] = m[i];
    for (i = 16; i < 64; i++) { x = W[i - 15]; y = W[i - 2];
      W[i] = (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + W[i - 7] + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)) + W[i - 16] | 0; }
    for (i = 0; i < 64; i++) {
      t1 = h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i] | 0;
      t2 = (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c)) | 0;
      h = g; g = f; f = e; e = d + t1 | 0; d = c; c = b; b = a; a = t1 + t2 | 0;
    }
    s[0] = s[0] + a | 0; s[1] = s[1] + b | 0; s[2] = s[2] + c | 0; s[3] = s[3] + d | 0; s[4] = s[4] + e | 0; s[5] = s[5] + f | 0; s[6] = s[6] + g | 0; s[7] = s[7] + h | 0;
  }
  var IV = [0x6a09e667, 0xbb67ae85 | 0, 0x3c6ef372, 0xa54ff53a | 0, 0x510e527f, 0x9b05688c | 0, 0x1f83d9ab, 0x5be0cd19];
  function sha256Bytes(bytes, prefixState, prefixLen) {   // bytes after an optional already-compressed 64-byte prefix
    var s = new Int32Array(prefixState || IV), total = (prefixLen || 0) + bytes.length, n = bytes.length + 9, padLen = Math.ceil(n / 64) * 64;
    var buf = new Uint8Array(padLen); buf.set(bytes); buf[bytes.length] = 0x80;
    var bits = total * 8; buf[padLen - 4] = (bits >>> 24) & 255; buf[padLen - 3] = (bits >>> 16) & 255; buf[padLen - 2] = (bits >>> 8) & 255; buf[padLen - 1] = bits & 255;
    buf[padLen - 5] = Math.floor(bits / 4294967296) & 255;
    var m = new Int32Array(16);
    for (var off = 0; off < padLen; off += 64) { for (var i = 0; i < 16; i++) m[i] = (buf[off + 4 * i] << 24) | (buf[off + 4 * i + 1] << 16) | (buf[off + 4 * i + 2] << 8) | buf[off + 4 * i + 3]; compress(s, m); }
    return s;
  }
  function wordsToBytes(s) { var out = new Uint8Array(32); for (var i = 0; i < 8; i++) { out[4 * i] = s[i] >>> 24; out[4 * i + 1] = (s[i] >>> 16) & 255; out[4 * i + 2] = (s[i] >>> 8) & 255; out[4 * i + 3] = s[i] & 255; } return out; }
  function utf8(str) { if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str); var s = unescape(encodeURIComponent(str)), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function hexToBytes(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(2 * i, 2), 16); return a; }
  function bytesToHex(a) { var s = ""; for (var i = 0; i < a.length; i++) s += (a[i] < 16 ? "0" : "") + a[i].toString(16); return s; }
  /* PBKDF2-HMAC-SHA256, one 32-byte block. Inner/outer key states are precomputed, so each iteration is 2 compressions. */
  function pbkdf2Sync(pin, saltHex, iter) {
    var key = utf8(String(pin)); if (key.length > 64) key = wordsToBytes(sha256Bytes(key));
    var ip = new Uint8Array(64), op = new Uint8Array(64), i, j;
    for (i = 0; i < 64; i++) { ip[i] = (key[i] || 0) ^ 0x36; op[i] = (key[i] || 0) ^ 0x5c; }
    var m = new Int32Array(16);
    function blockState(bytes) { var s = new Int32Array(IV); for (var k = 0; k < 16; k++) m[k] = (bytes[4 * k] << 24) | (bytes[4 * k + 1] << 16) | (bytes[4 * k + 2] << 8) | bytes[4 * k + 3]; compress(s, m); return s; }
    var iS = blockState(ip), oS = blockState(op);
    var salt = hexToBytes(saltHex), first = new Uint8Array(salt.length + 4); first.set(salt); first[salt.length + 3] = 1;
    var u = sha256Bytes(wordsToBytes(sha256Bytes(first, iS, 64)), oS, 64);   // U1
    var t = new Int32Array(u), s = new Int32Array(8);
    // later rounds: message = 32-byte U, padded to one block (length 64+32 bytes = 768 bits)
    var mm = new Int32Array(16); mm[8] = 0x80000000 | 0; mm[15] = 768;
    for (i = 1; i < iter; i++) {
      for (j = 0; j < 8; j++) mm[j] = u[j];
      s.set(iS); compress(s, mm);
      for (j = 0; j < 8; j++) mm[j] = s[j];
      u = new Int32Array(oS); compress(u, mm);
      for (j = 0; j < 8; j++) t[j] ^= u[j];
    }
    return bytesToHex(wordsToBytes(t));
  }
  function randomSalt() {
    var a = new Uint8Array(16), c = typeof crypto !== "undefined" ? crypto : null;
    if (c && c.getRandomValues) c.getRandomValues(a); else for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256);
    return bytesToHex(a);
  }
  function isRecord(r) { return !!(r && r.v === 2 && r.alg === "pbkdf2-sha256" && /^[0-9a-f]{32}$/.test(r.salt || "") && /^[0-9a-f]{64}$/.test(r.hash || "") && Number(r.it) >= MIN_ITER && Number(r.it) <= 2000000); }
  function verify(pin, rec) {
    if (!isRecord(rec) || !/^\d{4}$/.test(String(pin || ""))) return false;
    var h = pbkdf2Sync(String(pin), rec.salt, Number(rec.it)), d = 0;
    for (var i = 0; i < h.length; i++) d |= h.charCodeAt(i) ^ rec.hash.charCodeAt(i);
    return d === 0;
  }
  function make(pin, uid) {
    var salt = randomSalt(), rec = { v: 2, alg: "pbkdf2-sha256", it: ITER, salt: salt, hash: "", setAt: new Date().toISOString(), uid: uid || null };
    var c = typeof crypto !== "undefined" ? crypto : null;
    if (c && c.subtle && c.subtle.importKey) {
      return c.subtle.importKey("raw", utf8(String(pin)), "PBKDF2", false, ["deriveBits"]).then(function (k) {
        return c.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: hexToBytes(salt), iterations: ITER }, k, 256);
      }).then(function (bits) { rec.hash = bytesToHex(new Uint8Array(bits)); return rec; }, function () { rec.hash = pbkdf2Sync(pin, salt, ITER); return rec; });
    }
    rec.hash = pbkdf2Sync(pin, salt, ITER); return Promise.resolve(rec);
  }
  /* Google-only accounts: may a PIN reset that waited for a fresh Google sign-in go to the cloud?
     pend = { uid, before:<last_sign_in_at seen at the reset>, started:<ms when the parent tapped "verify with Google"> }; u = the user as the server
     reports it now (or { id } only, for the quick check before asking the server). Answers "ok", "wrong" (another account), "late" (more than
     REAUTH_MIN minutes since the tap), "stale" (no new sign-in inside the window) or "none" (nothing waiting). */
  var REAUTH_MIN = 10, SKEW = 120000;
  function reauthVerdict(pend, u, now, idOnly) {
    if (!pend || !pend.started || !pend.uid) return "none";
    if (!u || u.id !== pend.uid) return "wrong";
    var win = REAUTH_MIN * 60000;
    if (!(now - pend.started <= win) || now < pend.started - SKEW) return "late";
    if (idOnly) return "ok";
    var at = Date.parse(u.last_sign_in_at || ""), was = Date.parse(pend.before || "") || 0;
    if (!(at > was) || at < pend.started - SKEW || at > now + SKEW || now - at > win) return "stale";
    return "ok";
  }
  return { ITER: ITER, MIN_ITER: MIN_ITER, REAUTH_MIN: REAUTH_MIN, make: make, verify: verify, isRecord: isRecord, pbkdf2Sync: pbkdf2Sync, reauthVerdict: reauthVerdict };
});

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
      { re: /^anna-garden\.p(\d)\.placement\.v1$/, kind: "diag", grade: function (m) { return "P" + m[1]; } },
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
  function mailUrl(k) { return AUTH_URL + "?k=" + k; }   // email links say which email they came from (signup / magic / recovery); same host as the Site URL, so Supabase accepts it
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
    open: function () {}, syncNow: function () { return Promise.resolve(false); }, status: function () { return "off"; },
    pinSaved: function () {}, pinVerified: function () {}   // parent PIN sync hooks (login off or logged out: the PIN stays on this device only)
  };
  if (!enabled) return;

  /* ---------- small helpers ---------- */
  var P = SITE + ".cloud.";                         // own localStorage keys (never synced)
  var K_BASE = P + "base.v1", K_BIND = P + "bind.v1", K_BANNER = P + "banner.v1", K_PLOCK = P + "parentlock.v1";
  var S_RELOAD = P + "reloaded", S_JUST = P + "justsynced", S_OPENIN = P + "openlogin";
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
      "pin.upH": "同步家长 PIN", "pin.upBody": "这台设备设过家长 PIN，账号里还没有。输入这个 PIN 确认后，它会成为账号的家长 PIN，在所有登录这个账号的设备和两个学习网站上通用。", "pin.upBtn": "确认并同步", "pin.later": "以后再说", "pin.label": "家长 PIN（4 位数字）", "pin.wrong": "PIN 不对。还可以试 {n} 次。", "pin.wait": "错太多次了，请 {m} 分钟后再试。", "pin.synced": "家长 PIN 已同步到账号", "pin.loaded": "已载入账号的家长 PIN", "pin.syncLabel": "把新的家长 PIN 同步到账号", "pin.localOnly": "没有确认账号密码：新 PIN 只在这台设备上有效，下次打开会换回账号的家长 PIN。",
      "legal.privacy": "隐私声明", "legal.terms": "使用条款", "pin.gH": "用 Google 确认家长身份", "pin.gBody": "新的家长 PIN 现在只在这台设备上有效。要让它在所有设备上通用，请用家长的 Google 账号（{email}）重新验证一次，并在 {m} 分钟内完成。", "pin.gBtn": "用 Google 验证", "pin.gLater": "先只用在这台设备", "pin.gLocal": "没有用 Google 验证：新 PIN 只在这台设备上有效，下次打开会换回账号的家长 PIN。", "pin.gWrong": "验证用的不是原来的家长账号，新 PIN 没有同步。", "pin.gLate": "Google 验证超过 {m} 分钟，新 PIN 没有同步。请在「我是家长」里再重设一次。", "pin.gStale": "没有完成新的 Google 验证，新 PIN 没有同步。请在「我是家长」里再重设一次。",
      "e.mailfail": "确认邮件没有发出去。请稍后再试；如果一直这样，请联系网站管理员。", "e.redirect": "邮件里的返回地址还没开通。请把这个情况告诉网站管理员。", "e.wait": "操作太快了，请等 {s} 秒再试。", "e.google": "Google 登录还没开通，请先用邮箱登录。",
      "start.h": "免费体验", "start.note": "用 Google 账号开始。选一个年级，点进去就可以做。",
      "up.h": "用邮箱注册", "up.btn": "注册", "up.toIn": "已经有账号？去登录",
      "src.h": "你从哪里知道我们？", "src.opt": "可以不选。选过或跳过以后，不会再问。", "src.skip": "先不填", "src.save": "保存",
      "src.xhs": "小红书", "src.friend": "朋友推荐", "src.school": "学校或老师", "src.search": "搜索引擎", "src.meta": "Facebook / Instagram", "src.whatsapp": "WhatsApp 群", "src.other": "其他", "src.otherPh": "可以写几个字（选填）",
      "up.consent": "我是孩子的家长或监护人。这里只保存学习进度和孩子的小名，不用填真名。",
      "up.sent": "确认邮件已发到 {email}。请打开邮件，点里面的链接，然后回来登录。", "up.sentH": "📬 去邮箱确认", "up.resend": "没收到？重新发送", "up.resent": "已重新发送。",
      "fp.h": "忘记密码", "fp.note": "填写注册邮箱，我们会发一个链接，点开就能设新密码。", "fp.btn": "发送重设链接", "fp.sent": "如果这个邮箱注册过，重设链接已经发过去了。请查收邮件（也看看垃圾邮件）。",
      "back": "← 返回", "close": "关闭", "cancel": "取消", "ok": "好的",
      "acct.h": "我的账号", "acct.kid": "正在学习", "acct.switch": "换一个孩子", "acct.sync": "立即同步", "acct.last": "上次同步：{t}", "acct.never": "还没同步",
      "acct.out": "退出登录", "acct.del": "删除账号和云端数据", "acct.shared": "同一个账号也能在另一个学习网站登录。",
      "kid.h": "谁在这台设备上学习？", "kid.add": "＋ 添加孩子", "kid.name": "孩子的名字", "kid.save": "保存", "kid.none": "还没有孩子档案，先添加一个吧。", "kid.keep": "这台设备上已有的练习记录会在下一步并入这个孩子，不会丢掉。", "kid.max": "最多 10 个孩子档案。", "acct.dash": "家长看板",
      "merge.h": "这台设备上已有学习记录", "merge.body": "这里有 {n} 个知识点的记录还没上云。要并入「{nick}」的云端进度吗？两边都会保留，同一题取更好的成绩。",
      "merge.yes": "合并（推荐）", "merge.no": "不合并，只用云端进度", "merge.noNote": "不合并时，本机记录会另存一份备份，不会删掉。",
      "out.unsaved": "还有记录没上传（可能没联网）。现在退出，本机记录会留在这台设备上。仍要退出吗？", "out.done": "已退出。进度都在云端，下次登录就回来。",
      "pc.h": "家长确认", "pc.body": "「{label}」需要家长确认。请输入家长账号 {email} 的密码。", "pc.btn": "确认", "pc.pin": "改用家长 PIN", "pc.go": "继续", "pc.wrong": "密码不对。还可以试 {n} 次。", "pc.locked": "错太多次了，请 {m} 分钟后再试。",
      "del.h": "删除账号", "del.body": "会永久删除这个账号、所有孩子档案和云端进度，不能恢复。这台设备上的记录会保留。请输入密码，并在下面输入「删除」。", "del.word": "删除", "del.btn": "永久删除", "del.done": "账号和云端数据已删除。",
      "rec.h": "设新密码", "tok.h.signup": "确认邮箱", "tok.b.signup": "点下面的按钮，完成邮箱确认。", "tok.go.signup": "完成确认", "tok.h.magic": "用邮件登录", "tok.b.magic": "点下面的按钮登录。", "tok.go.magic": "登录", "tok.h.recovery": "重设密码", "tok.b.recovery": "点下面的按钮，然后设置新密码。", "tok.go.recovery": "继续", "used.h.signup": "邮箱可能已经确认好了", "used.b.signup": "这个确认链接已经用过了。有些邮箱 App 会先自动打开链接做安全检查，所以你点的时候会显示用过了，但邮箱通常已经确认好。请直接用邮箱和密码登录；如果提示邮箱还没确认，可以在注册页再发一封确认信。", "used.h.magic": "这个登录链接已经用过或过期了", "used.b.magic": "请回到网站再要一个登录链接，或者用密码登录。", "used.h.recovery": "重设密码的链接已经用过或过期了", "used.b.recovery": "请回到网站，在登录框点「忘记密码」再要一封邮件。", "used.go": "去登录", "rec.btn": "保存新密码", "rec.done": "新密码已保存，已经登录。",
      "cb.ok": "🎉 邮箱确认好了，已经登录！", "cb.bad": "这个链接已经用过或过期了。请回到网站重新登录，或者再发一次邮件。", "cb.wait": "正在确认…", "cb.home": "回到花园",
      "toast.loaded": "☁️ 已载入云端进度", "toast.newer": "另一台设备有新进度。", "toast.reload": "刷新", "toast.in": "登录成功", "toast.kid": "现在是「{nick}」在学习",
      "e.cred": "邮箱或密码不对。", "e.unconfirmed": "这个邮箱还没确认。请先去邮箱点确认链接。", "e.exists": "这个邮箱已经注册过了，请直接登录。", "e.weak": "密码太简单了，请至少 8 位，最好有字母和数字。",
      "e.rate": "邮件发得太频繁了，请过一会儿（最长一小时）再试，或联系网站管理员。", "e.notauth": "这个邮箱暂时收不到确认邮件：网站还没开通对外发信，目前只能发给网站管理员的邮箱。请联系网站管理员，或改用 Google 登录（如果已开通）。", "e.email": "请填写正确的邮箱。",
      "e.pwlen": "密码至少 8 位。", "e.pwsame": "两次密码不一样。", "e.consent": "请先勾选家长确认。", "e.net": "连不上服务器，请检查网络后再试。", "e.generic": "出错了：{m}", "e.word": "请输入「删除」。", "e.kid": "请填写名字（最多 20 个字）。", "e.source": "请选一项，或点「先不填」。"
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
      "pin.upH": "Sync the parent PIN", "pin.upBody": "This device has a parent PIN and the account has none yet. Enter it to confirm; it then becomes the account's parent PIN on every device logged in to this account and on both learning sites.", "pin.upBtn": "Confirm and sync", "pin.later": "Not now", "pin.label": "Parent PIN (4 digits)", "pin.wrong": "Wrong PIN. {n} tries left.", "pin.wait": "Too many tries. Please wait {m} minutes.", "pin.synced": "Parent PIN synced to the account", "pin.loaded": "The account's parent PIN is now on this device", "pin.syncLabel": "Sync the new parent PIN to the account", "pin.localOnly": "Account password not confirmed: the new PIN only works on this device and is replaced by the account's PIN next time.",
      "legal.privacy": "Privacy notice", "legal.terms": "Terms of use", "pin.gH": "Confirm with Google", "pin.gBody": "The new parent PIN only works on this device for now. To use it on every device, sign in again with the parent's Google account ({email}) within {m} minutes.", "pin.gBtn": "Verify with Google", "pin.gLater": "Use it on this device only", "pin.gLocal": "Not verified with Google: the new PIN only works on this device and is replaced by the account's PIN next time.", "pin.gWrong": "That was not the same parent account, so the new PIN was not synced.", "pin.gLate": "The Google check took longer than {m} minutes, so the new PIN was not synced. Please reset it again under I'm the parent.", "pin.gStale": "No new Google sign-in was completed, so the new PIN was not synced. Please reset it again under I'm the parent.",
      "e.mailfail": "The confirmation email could not be sent. Please try again later; if it keeps happening, contact the site owner.", "e.redirect": "The return address in the email isn't allowed yet. Please tell the site owner.", "e.wait": "Too fast. Please wait {s} seconds and try again.", "e.google": "Google login isn't switched on yet. Please use email.",
      "start.h": "Try it free", "start.note": "Start with Google. Pick a year, then open a topic.",
      "up.h": "Sign up with email", "up.btn": "Sign up", "up.toIn": "Have an account? Log in",
      "src.h": "How did you hear about us?", "src.opt": "You can skip this. Once you answer or skip, it is not asked again.", "src.skip": "Skip", "src.save": "Save",
      "src.xhs": "Xiaohongshu", "src.friend": "A friend", "src.school": "School or teacher", "src.search": "A search engine", "src.meta": "Facebook or Instagram", "src.whatsapp": "A WhatsApp group", "src.other": "Other", "src.otherPh": "A few words (optional)",
      "up.consent": "I am the child's parent or guardian. Only learning progress and a nickname are saved; no real names.",
      "up.sent": "We sent a confirmation email to {email}. Open it, tap the link, then come back and log in.", "up.sentH": "📬 Check your email", "up.resend": "Didn't get it? Send again", "up.resent": "Sent again.",
      "fp.h": "Forgot password", "fp.note": "Enter your email. We'll send a link to set a new password.", "fp.btn": "Send reset link", "fp.sent": "If this email has an account, a reset link is on its way. Check your inbox (and spam).",
      "back": "← Back", "close": "Close", "cancel": "Cancel", "ok": "OK",
      "acct.h": "My account", "acct.kid": "Learning now", "acct.switch": "Switch child", "acct.sync": "Sync now", "acct.last": "Last sync: {t}", "acct.never": "Not synced yet",
      "acct.out": "Log out", "acct.del": "Delete account and cloud data", "acct.shared": "The same account also works on the other learning site.",
      "kid.h": "Who is learning on this device?", "kid.add": "+ Add a child", "kid.name": "Child's name", "kid.save": "Save", "kid.none": "No child profile yet. Add one first.", "kid.keep": "Practice already saved on this device is merged into this child in the next step, so it is not lost.", "kid.max": "Up to 10 child profiles.", "acct.dash": "Parent dashboard",
      "merge.h": "This device already has progress", "merge.body": "There are records for {n} topics here that aren't in the cloud yet. Add them to {nick}'s cloud progress? Both are kept; for the same question the better result wins.",
      "merge.yes": "Merge (recommended)", "merge.no": "Don't merge, use the cloud only", "merge.noNote": "If you don't merge, this device's records are kept as a backup copy, not deleted.",
      "out.unsaved": "Some records haven't been uploaded yet (maybe offline). If you log out now they stay on this device. Log out anyway?", "out.done": "Logged out. Your progress is in the cloud and comes back when you log in.",
      "pc.h": "Parent check", "pc.body": "\"{label}\" needs a parent. Enter the password of the parent account {email}.", "pc.btn": "Confirm", "pc.pin": "Use the parent PIN instead", "pc.go": "Continue", "pc.wrong": "Wrong password. {n} tries left.", "pc.locked": "Too many tries. Please wait {m} minutes.",
      "del.h": "Delete account", "del.body": "This permanently deletes the account, every child profile and all cloud progress. It can't be undone. Records on this device are kept. Enter your password and type DELETE below.", "del.word": "DELETE", "del.btn": "Delete forever", "del.done": "Account and cloud data deleted.",
      "rec.h": "Set a new password", "tok.h.signup": "Confirm your email", "tok.b.signup": "Tap the button below to finish confirming your email.", "tok.go.signup": "Confirm", "tok.h.magic": "Log in by email", "tok.b.magic": "Tap the button below to log in.", "tok.go.magic": "Log in", "tok.h.recovery": "Reset your password", "tok.b.recovery": "Tap the button below, then choose a new password.", "tok.go.recovery": "Continue", "used.h.signup": "Your email is probably confirmed already", "used.b.signup": "This confirmation link was already used. Some email apps open links by themselves to check them for safety, so it shows as used when you tap it, but the email is usually confirmed. Please log in with your email and password; if it says the email isn't confirmed yet, you can send a new confirmation email from the sign-up screen.", "used.h.magic": "This login link was already used or has expired", "used.b.magic": "Go back to the site and ask for a new login link, or log in with your password.", "used.h.recovery": "This password reset link was already used or has expired", "used.b.recovery": "Go back to the site and tap Forgot password on the login screen to get a new email.", "used.go": "Go to login", "rec.btn": "Save new password", "rec.done": "New password saved. You're logged in.",
      "cb.ok": "🎉 Email confirmed. You're logged in!", "cb.bad": "This link was already used or has expired. Go back to the site and log in, or send the email again.", "cb.wait": "Checking…", "cb.home": "Back to the garden",
      "toast.loaded": "☁️ Cloud progress loaded", "toast.newer": "Another device has newer progress.", "toast.reload": "Refresh", "toast.in": "Logged in", "toast.kid": "{nick} is learning now",
      "e.cred": "Wrong email or password.", "e.unconfirmed": "This email isn't confirmed yet. Tap the link in the confirmation email first.", "e.exists": "This email already has an account. Please log in.", "e.weak": "That password is too weak. Use 8+ characters with letters and numbers.",
      "e.rate": "Too many emails. Please try again a bit later (up to an hour) or contact the site owner.", "e.notauth": "This address can't get emails from the site yet (it can only email its owner for now). Please contact the site owner, or use Google login if it is available.", "e.email": "Please enter a valid email.",
      "e.pwlen": "The password needs 8+ characters.", "e.pwsame": "The two passwords are different.", "e.consent": "Please tick the parent box first.", "e.net": "Can't reach the server. Check the connection and try again.", "e.generic": "Something went wrong: {m}", "e.word": "Please type DELETE.", "e.kid": "Please enter a name (up to 20 characters).", "e.source": "Choose one, or tap Skip."
    }
  };
  var THEME_TX = {
    treasure: {
      zh: { "chip.out": "🔐 登录", "chip.in": "💎 {nick}", "chip.inNoKid": "💎 已登录", "title": "💰 小金库云端保险箱", "sub.in": "登录以后，换手机、换电脑，小金库和衣橱都还在。", "banner": "💰 登录后，换设备小金库和衣橱也不会丢。", "cb.home": "回到学习页面" },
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
    if (/students_limit|at most 10|maximum of 10|too many children|child profiles/.test(m)) return T("kid.max");
    if (/redirect/.test(m)) return T("e.redirect");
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
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = DIR + "cloud.css?v=20261215e"; l.setAttribute("data-cloud-css", "1"); document.head.appendChild(l);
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
  var SOURCE_OK = { xhs: 1, friend: 1, school: 1, search: 1, meta: 1, whatsapp: 1, other: 1, skip: 1 };
  function sourceSet(u) { var s = u && u.user_metadata && u.user_metadata.source; return !!(s && SOURCE_OK[s]); }
  function sourceOtherText() { var t = val("source_other"); return t ? String(t).slice(0, 80) : ""; }
  async function writeSource(code, other) {
    var data = { source: code, source_other: code === "other" ? other : "" };
    var r = await client.auth.updateUser({ data: data });
    if (r.error) throw r.error;
    if (r.data && r.data.user && state.session) state.session = Object.assign({}, state.session, { user: r.data.user });
    else {
      var s = await client.auth.getSession();
      if (s.data && s.data.session) state.session = s.data.session;
    }
  }
  function noPassword(u) { var p = u && u.app_metadata && u.app_metadata.providers; return !!(p && p.length && p.indexOf("email") < 0); }
  /* links to privacy.html / terms.html at the site root, only where the site config says the pages exist (anna-garden, Lu t142u) */
  function legalLinks() {
    if (!C.LEGAL_LINKS || ["in", "up", "consent", "account", "ml", "source"].indexOf(view) < 0) return "";
    return "<p class=\"cloud-legal\"><a href=\"" + esc(ROOT + "privacy.html") + "\" target=\"_blank\" rel=\"noopener\">" + esc(T("legal.privacy")) + "</a> · <a href=\"" + esc(ROOT + "terms.html") + "\" target=\"_blank\" rel=\"noopener\">" + esc(T("legal.terms")) + "</a></p>";
  }
  function googleBlock() { return googleOn ? btn("google", T("g.btn"), "google google-main") + "<div class=\"cloud-or\"><span>" + esc(T("or")) + "</span></div>" : ""; }
  function sourceFields() {
    var codes = ["xhs", "friend", "school", "search", "meta", "whatsapp", "other"];
    var radios = codes.map(function (c) {
      return "<label class=\"cloud-opt\"><input type=\"radio\" name=\"source\" value=\"" + c + "\"><span>" + esc(T("src." + c)) + "</span></label>";
    }).join("");
    return "<fieldset class=\"cloud-source\"><legend>" + esc(T("src.h")) + "</legend><p class=\"cloud-small\">" + esc(T("src.opt")) + "</p>" + radios +
      "<label class=\"cloud-f cloud-other\"><span>" + esc(T("src.otherPh")) + "</span><input name=\"source_other\" type=\"text\" maxlength=\"80\" autocomplete=\"off\"></label></fieldset>";
  }
  function pickedSource(blankIsSkip) {
    var c = val("source");
    if (!c) return blankIsSkip ? "skip" : "";
    return SOURCE_OK[c] && c !== "skip" ? c : "";
  }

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
    if (!sourceSet(user())) { openSheet("source"); setChip(); return; }   // asked once; an answer or a skip is stored on the account and not asked again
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
    try { window.dispatchEvent(new CustomEvent("bloom:student")); } catch (e) {}
    if (cleared) { closeSheet(); await syncNow(true, true); reloading = true; location.reload(); return; }   // the page still holds the other child's record in memory
    setChip();
    var n = hasBase ? 0 : localSummary();
    if (n > 0) { openSheet("merge", { n: n }); return; }
    closeSheet();
    if (!fromLoad) toast(T("toast.kid", { nick: s.nickname }));
    await syncNow(true);
    await pinSync();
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
    await pinSync();
    try { window.dispatchEvent(new CustomEvent("bloom:student")); } catch (e) {}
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
    if (pcResolve) { var prev = pcResolve; pcResolve = null; prev("cancel"); }
    return new Promise(function (res) { pcResolve = res; openSheet("parent", { label: label || "", tap: !!(opts && opts.tap), noPin: !!(opts && opts.noPin) }); });
  };
  function finishParent(v) { var r = pcResolve; pcResolve = null; closeSheet(); if (r) r(v); }

  /* ---------- parent PIN sync (one PIN per parent account, both sites) ----------
     Cloud copy: site_state rows (site "account", storage_key "parent-pin") under every child of the account, so no new table is needed and the
     existing owner-only RLS applies. Only the PBKDF2 record from cloud-pin.js is stored. On this device the record replaces the site's own
     PIN record (the site checks v2 records with CloudPin.verify, offline too). Wrong-PIN counting and the 5-minute lock stay per device. */
  var PIN_SITE = "account", PIN_KEYNAME = "parent-pin", S_PINLATER = P + "pinlater";
  var CP = window.CloudPin;
  function sitePin() { return window.CloudSitePin || null; }
  function localPinKey() { var sp = sitePin(); return (sp && sp.key) || C.PIN_KEY || null; }
  function readLocalPin() { var k = localPinKey(); return k ? jget(k) : null; }
  function writeLocalPin(rec) { var k = localPinKey(); if (k) lsSet(k, JSON.stringify(rec)); }
  function sameRec(a, b) { return !!(a && b && a.salt === b.salt && a.hash === b.hash); }
  function newer(a, b) { return String(a && a.setAt || "") > String(b && b.setAt || ""); }
  async function pushPin(rec) {
    var u = user(); if (!u || !CP || !CP.isRecord(rec)) return false;
    if (!state.students.length) { try { await loadStudents(); } catch (e) { return false; } }
    if (!state.students.length) return false;
    var data = { v: 2, alg: rec.alg, it: rec.it, salt: rec.salt, hash: rec.hash, setAt: rec.setAt, uid: u.id };
    var rows = state.students.map(function (s) { return { student_id: s.id, owner_id: u.id, site: PIN_SITE, storage_key: PIN_KEYNAME, part: "", data: data }; });
    var r = await client.from(T_STATE).upsert(rows, { onConflict: "student_id,site,storage_key,part" });
    if (r.error) { if (window.console) console.warn("cloud pin:", r.error.message); return false; }
    state.cloudPin = data; return true;
  }
  /* Google-only accounts (no password): a 我是家长 reset is kept here, NOT in the site's PIN slot as an account record, until the parent signs in
     with Google again. On the way back the server copy of the user must be the same id, with a sign-in newer than before the reset, inside REAUTH_MIN. */
  var K_PINPEND = P + "pinpending.v1", REAUTH_MIN = (CP && CP.REAUTH_MIN) || 10;
  function readPend() { var x = jget(K_PINPEND); return x && x.uid && CP && CP.isRecord(x.rec) ? x : null; }
  function verdictToast(v) { lsDel(K_PINPEND); if (v === "wrong") toast(T("pin.gWrong")); else if (v === "late") toast(T("pin.gLate", { m: REAUTH_MIN })); else if (v === "stale") toast(T("pin.gStale")); }
  function dropBadPend(u) {   // at page start: another account or too late needs no server call
    var pend = readPend(); if (!pend || !pend.started) return;
    var v = CP.reauthVerdict(pend, u, Date.now(), true); if (v !== "ok") verdictToast(v);
  }
  async function checkReauth(u) {
    var pend = readPend(); if (!pend || !pend.started) return false;
    var v = CP.reauthVerdict(pend, u, Date.now(), true); if (v !== "ok") { verdictToast(v); return false; }
    var g = await client.auth.getUser(); if (g.error || !g.data || !g.data.user) return "wait";   // offline: try again later (the window still applies)
    v = CP.reauthVerdict(pend, g.data.user, Date.now(), false);
    if (v !== "ok") { verdictToast(v); return false; }
    lsDel(K_PINPEND); writeLocalPin(pend.rec);
    return true;
  }
  var pinBusy = null;
  function pinSync() { if (!pinBusy) pinBusy = doPinSync().catch(function (e) { if (window.console) console.warn("cloud pin:", e && e.message || e); }).then(function () { pinBusy = null; }); return pinBusy; }
  async function doPinSync() {
    var u = user(); if (!u || !CP || !localPinKey()) return;
    var re = await checkReauth(u);
    if (re === "wait") return;   // keep the pending PIN and this device's PIN as they are until the server can be asked
    if (re === true) { if (!state.students.length) { try { await loadStudents(); } catch (e) {} } if (await pushPin(readLocalPin())) toast(T("pin.synced")); state.pinChecked = true; return; }
    var r = await client.from(T_STATE).select("student_id,data").eq("site", PIN_SITE).eq("storage_key", PIN_KEYNAME);
    if (r.error) return;   // offline: the record cached on this device keeps working
    var cloud = null; (r.data || []).forEach(function (x) { if (CP.isRecord(x.data) && (!cloud || newer(x.data, cloud))) cloud = x.data; });
    state.cloudPin = cloud; state.pinChecked = true;
    var local = readLocalPin(), mine = CP.isRecord(local) && local.uid === u.id;
    if (cloud) {
      if (mine && newer(local, cloud) && !sameRec(local, cloud)) { await pushPin(local); return; }   // changed here while offline
      if (!sameRec(local, cloud)) { writeLocalPin(cloud); toast(T("pin.loaded")); }                 // the account's PIN becomes this device's PIN
      var have = {}; (r.data || []).forEach(function (x) { if (sameRec(x.data, cloud)) have[x.student_id] = 1; });
      if (!state.students.length) { try { await loadStudents(); } catch (e) {} }
      if (state.students.some(function (s) { return !have[s.id]; })) await pushPin(cloud);         // a child added later gets the copy too
      return;
    }
    if (mine) { await pushPin(local); return; }                                                      // set while logged in, upload didn't happen yet
    if (local && sitePin() && sitePin().verify) {                                                    // a PIN chosen on this device before login: confirm it first
      var later = null; try { later = SS.getItem(S_PINLATER); } catch (e) {}
      if (later !== u.id && (!sheet || sheet.hidden)) openSheet("pin-up");
    }
  }
  API.client = function () { return client; };
  API.student = function () { return state.student; };
  API.ready = function () { return !!state.ready; };
  API.pinSaved = function (pin, via) {
    if (!API.signedIn() || !CP) return;
    (async function () {
      if (via === "phrase" && noPassword(user())) {   // no password to ask for: the new PIN waits on this device until a fresh Google sign-in (see checkReauth)
        var u0 = user(), pend = { uid: u0.id, rec: await CP.make(pin, u0.id), before: u0.last_sign_in_at || "", t: Date.now(), started: 0 };
        lsSet(K_PINPEND, JSON.stringify(pend)); openSheet("pin-g"); return;
      }
      if (via === "phrase") {   // 我是家长 is printed on the page, so a phrase reset only reaches the account after the account password
        var ok = await API.confirmParent(T("pin.syncLabel"), { noPin: true });
        if (ok !== "ok") { toast(T("pin.localOnly")); return; }
      }
      var rec = await CP.make(pin, user().id); writeLocalPin(rec);
      if (await pushPin(rec)) toast(T("pin.synced"));
    })().catch(function (e) { if (window.console) console.warn("cloud pin:", e && e.message || e); });
  };
  API.pinVerified = function (pin) {   // the old-style device PIN was just typed correctly: if the account has no PIN yet, it becomes the account's PIN
    if (!API.signedIn() || !CP || !state.pinChecked || state.cloudPin) return;
    var local = readLocalPin(); if (CP.isRecord(local) && local.uid === user().id) return;
    CP.make(pin, user().id).then(function (rec) { writeLocalPin(rec); return pushPin(rec); }).then(function (ok) { if (ok) toast(T("pin.synced")); }).catch(function () {});
  };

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
  function bannerMarkup() {
    return "<span>" + esc(T("banner")) + "</span><button type=\"button\" class=\"cloud-banner-go\">" + esc(T("banner.go")) + "</button><button type=\"button\" class=\"cloud-banner-x\" aria-label=\"" + esc(T("close")) + "\">×</button>";
  }
  function refreshBanner() {
    var el = document.querySelector(".cloud-banner");
    if (el) el.innerHTML = bannerMarkup();
  }
  function banner() {
    if (AUTH_PAGE || window.BLOOM_PAGE || user() || document.getElementById("visit") || /^#(p=|diag|parent)/.test(location.hash)) return;
    var b = jget(K_BANNER); if (b && b.until > Date.now()) return;
    var el = document.createElement("div"); el.className = "cloud-banner"; el.setAttribute("data-cloud-theme", THEME); el.setAttribute("role", "status");
    el.innerHTML = bannerMarkup();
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
      case "in": return langRow() + "<h3>" + esc(T("in.h")) + "</h3>" + (googleOn ? "<p class=\"cloud-note\">" + esc(T("start.note")) + "</p>" : "<p class=\"cloud-note\">" + esc(T("sub.in")) + "</p>") + googleBlock() + field("email", T("email"), "email", "email") + field("pw", T("pw"), "password", "current-password") +
        btn("signin", T("in.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-ml", T("in.magic")) + link("go-up", T("in.toUp")) + link("go-fp", T("in.forgot")) + "</div>";
      case "ml": return "<h3>" + esc(T("ml.h")) + "</h3><p class=\"cloud-note\">" + esc(T("ml.note")) + "</p>" + field("email", T("email"), "email", "email") + btn("magic", T("ml.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("back")) + "</div>";
      case "consent": return "<h3>" + esc(T("cs.h")) + "</h3><p class=\"cloud-note\">" + esc(T("cs.body")) + "</p><p class=\"cloud-email\">" + esc(u ? u.email : "") + "</p>" +
        "<label class=\"cloud-check\"><input type=\"checkbox\" name=\"consent\"><span>" + esc(T("up.consent")) + "</span></label>" + btn("consent-ok", T("cs.btn"), "primary") + "<div class=\"cloud-links\">" + link("consent-no", T("cs.no")) + "</div>";
      case "pin-up": return "<h3>" + esc(T("pin.upH")) + "</h3><p class=\"cloud-note\">" + esc(T("pin.upBody")) + "</p>" + field("pin", T("pin.label"), "password", "off", " inputmode=\"numeric\" maxlength=\"4\" pattern=\"[0-9]*\"") +
        btn("pin-up-ok", T("pin.upBtn"), "primary") + "<div class=\"cloud-links\">" + link("pin-later", T("pin.later")) + "</div>";
      case "pin-g": return "<h3>" + esc(T("pin.gH")) + "</h3><p class=\"cloud-note\">" + esc(T("pin.gBody", { email: u ? u.email : "", m: REAUTH_MIN })) + "</p>" +
        btn("pin-g-go", T("pin.gBtn"), "primary") + "<div class=\"cloud-links\">" + link("pin-g-later", T("pin.gLater")) + "</div>";
      case "setpw": return "<h3>" + esc(T("acct.setpw")) + "</h3>" + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") + btn("setpw-ok", T("rec.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-acct", T("cancel")) + "</div>";
      case "up": return langRow() + "<h3>" + esc(T(googleOn ? "start.h" : "up.h")) + "</h3>" + (googleOn ? "<p class=\"cloud-note\">" + esc(T("start.note")) + "</p>" : "") + googleBlock() +
        (googleOn ? "<h3 class=\"cloud-subh\">" + esc(T("up.h")) + "</h3>" : "") + field("email", T("email"), "email", "email") + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") +
        sourceFields() + "<label class=\"cloud-check\"><input type=\"checkbox\" name=\"consent\"><span>" + esc(T("up.consent")) + "</span></label>" + btn("signup", T("up.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("up.toIn")) + "</div>";
      case "source": return langRow() + sourceFields() + btn("source-ok", T("src.save"), "primary") + "<div class=\"cloud-links\">" + link("source-skip", T("src.skip")) + "</div>";
      case "sent": return "<h3>" + esc(T("up.sentH")) + "</h3><p class=\"cloud-note\">" + esc(T("up.sent", { email: a.email || "" })) + "</p>" + btn("go-in", T("in.btn"), "primary") + "<div class=\"cloud-links\">" + link("resend", T("up.resend")) + "</div>";
      case "fp": return "<h3>" + esc(T("fp.h")) + "</h3><p class=\"cloud-note\">" + esc(T("fp.note")) + "</p>" + field("email", T("email"), "email", "email") + btn("forgot", T("fp.btn"), "primary") + "<div class=\"cloud-links\">" + link("go-in", T("back")) + "</div>";
      case "kids": return "<h3>" + esc(T("kid.h")) + "</h3>" + (state.students.length ? kidList() : "<p class=\"cloud-note\">" + esc(T("kid.none")) + "</p><p class=\"cloud-note\">" + esc(T("kid.keep")) + "</p>") +
        (state.students.length < 10 ? "<div class=\"cloud-add\">" + field("nick", T("kid.name"), "text", "off", " maxlength=\"20\"") + btn("addkid", T("kid.save"), state.students.length ? "" : "primary") + "</div>" : "<p class=\"cloud-note\">" + esc(T("kid.max")) + "</p>") +
        (state.student ? "<div class=\"cloud-links\">" + link("go-acct", T("back")) + "</div>" : "");
      case "merge": return "<h3>" + esc(T("merge.h")) + "</h3><p class=\"cloud-note\">" + esc(T("merge.body", { n: a.n, nick: state.student ? state.student.nickname : "" })) + "</p>" +
        btn("merge-yes", T("merge.yes"), "primary") + btn("merge-no", T("merge.no")) + "<p class=\"cloud-small\">" + esc(T("merge.noNote")) + "</p>";
      case "account": return "<h3>" + esc(T("acct.h")) + "</h3><p class=\"cloud-email\">" + esc(u ? u.email : "") + "</p>" +
        "<div class=\"cloud-row\"><span>" + esc(T("acct.kid")) + "</span><strong>" + esc(state.student ? state.student.nickname : "—") + "</strong>" + link("go-kids", T("acct.switch")) + "</div>" +
        "<p class=\"cloud-small\">" + esc(state.lastSync ? T("acct.last", { t: fmtTime(state.lastSync) }) : T("acct.never")) + (state.status === "offline" ? " · " + esc(T("chip.off")) : "") + "</p>" +
        "<a class=\"cloud-btn\" href=\"" + esc(ROOT + "parent.html") + "\">" + esc(T("acct.dash")) + "</a>" + btn("sync", T("acct.sync"), "primary") + btn("signout", T("acct.out")) + "<p class=\"cloud-small\">" + esc(T("acct.multi")) + " " + esc(T("acct.shared")) + "</p><div class=\"cloud-links\">" + link("go-setpw", T("acct.setpw")) + link("go-del", T("acct.del"), "danger") + "</div>";
      case "parent": var lk = plock(), wait = Math.ceil((lk.until - Date.now()) / 60000);
        return "<h3>" + esc(T("pc.h")) + "</h3><p class=\"cloud-note\">" + esc(T("pc.body", { label: a.label || "", email: u ? u.email : "" })) + "</p>" + field("pw", T("pw"), "password", "current-password") + (a.noPin ? "" : "<p class=\"cloud-small\">" + esc(T("pc.nopw")) + "</p>") +
          (wait > 0 ? "<p class=\"cloud-msg\">" + esc(T("pc.locked", { m: wait })) + "</p>" : "") + btn("pc-ok", T("pc.btn"), "primary") + "<div class=\"cloud-links\">" + (a.noPin ? "" : link("pc-pin", T("pc.pin"))) + link("pc-cancel", T("cancel")) + "</div>";
      case "pc-go": return "<h3>✅ " + esc(T("pc.h")) + "</h3><p class=\"cloud-note\">" + esc(a.label || "") + "</p>" + btn("pc-go", T("pc.go"), "primary") + "<div class=\"cloud-links\">" + link("pc-cancel", T("cancel")) + "</div>";
      case "del": var np = noPassword(u); return "<h3>" + esc(T("del.h")) + "</h3><p class=\"cloud-note\">" + esc(T(np ? "del.bodyG" : "del.body")) + "</p>" + (np ? "" : field("pw", T("pw"), "password", "current-password")) + field("word", "", "text", "off") +
        btn("del-ok", T("del.btn"), "danger") + "<div class=\"cloud-links\">" + link("go-acct", T("cancel")) + "</div>";
      case "tok": return "<h3>" + esc(T("tok.h." + a.kind)) + "</h3><p class=\"cloud-note\">" + esc(T("tok.b." + a.kind)) + "</p>" + btn("tok-go", T("tok.go." + a.kind), "primary");
      case "used": return "<h3>" + esc(T("used.h." + a.kind)) + "</h3><p class=\"cloud-note\">" + esc(T("used.b." + a.kind)) + "</p>" + btn("go-login", T("used.go"), "primary");
      case "rec": return "<h3>" + esc(T("rec.h")) + "</h3>" + field("pw", T("pw.new"), "password", "new-password", " minlength=\"8\"") + field("pw2", T("pw2"), "password", "new-password", " minlength=\"8\"") + btn("rec-ok", T("rec.btn"), "primary");
      case "cb": return "<h3>" + esc(a.title || "") + "</h3>" + (a.text ? "<p class=\"cloud-note\">" + esc(a.text) + "</p>" : "") + (a.home ? "<a class=\"cloud-btn primary\" href=\"" + esc(returnUrl() || ROOT + "index.html") + "\">" + esc(T("cb.home")) + "</a>" : "");
    }
    return "";
  }
  function renderSheet() {
    if (!sheet) return;
    var keep = {}, radios = {}; sheet.querySelectorAll("input[name]").forEach(function (i) { if (i.type === "radio") { if (i.checked) radios[i.name] = i.value; } else keep[i.name] = i.type === "checkbox" ? i.checked : i.value; });
    var card = "<div class=\"cloud-card\" role=\"dialog\" aria-modal=\"true\" aria-label=\"" + esc(T("title")) + "\">" +
      (AUTH_PAGE || view === "source" ? "" : "<button type=\"button\" class=\"cloud-x\" data-act=\"close\" aria-label=\"" + esc(T("close")) + "\">×</button>") +
      "<div class=\"cloud-head\">" + esc(T("title")) + "</div><div class=\"cloud-body\">" + authLang() + body() +
      (msg ? "<p class=\"cloud-msg" + (msgOk ? " ok" : "") + "\" role=\"alert\">" + esc(msg) + "</p>" : "") + legalLinks() + "</div></div>";
    sheet.innerHTML = (AUTH_PAGE ? "" : "<div class=\"cloud-backdrop\" data-act=\"close\"></div>") + card;
    sheet.querySelectorAll("input[name]").forEach(function (i) { if (i.type === "radio") { if (radios[i.name] === i.value) i.checked = true; } else if (keep[i.name] !== undefined) { if (i.type === "checkbox") i.checked = keep[i.name]; else i.value = keep[i.name]; } });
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
  function val(n) {
    var list = sheet ? sheet.querySelectorAll("[name=\"" + n + "\"]") : [];
    if (!list.length) return "";
    var i = list[0];
    if (i.type === "radio") { for (var k = 0; k < list.length; k++) if (list[k].checked) return list[k].value; return ""; }
    return i.type === "checkbox" ? i.checked : String(i.value || "").trim();
  }
  function say(m, ok) { msg = m || ""; msgOk = !!ok; renderSheet(); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  async function run(fn) { if (busy) return; busy = true; renderSheet(); try { await fn(); } catch (e) { msg = errText(e); msgOk = false; } busy = false; if (sheet && !sheet.hidden) renderSheet(); }
  function doClose() { if (view === "pin-g") { lsDel(K_PINPEND); closeSheet(); toast(T("pin.gLocal")); return; } if (view === "parent" || view === "pc-go") return finishParent("cancel"); if (view === "merge" || view === "consent" || view === "source") return; closeSheet(); }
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
    if (act === "pin-later") { try { SS.setItem(S_PINLATER, user() ? user().id : "1"); } catch (e) {} return closeSheet(); }
    if (act === "pin-up-ok") return run(async function () {
      var sp = sitePin(); if (!sp) return closeSheet();
      var pin = val("pin"), r = sp.verify(pin);
      if (!r || !r.ok) { var inp = sheet.querySelector("[name=pin]"); if (inp) inp.value = ""; throw F(r && r.why === "wait" ? T("pin.wait", { m: Math.ceil((r.wait || 300) / 60) }) : T("pin.wrong", { n: r && r.left != null ? r.left : 0 })); }
      var rec = await CP.make(pin, user().id); writeLocalPin(rec);
      if (!(await pushPin(rec))) throw F(T("e.net"));
      closeSheet(); toast(T("pin.synced"));
    });
    if (act === "go-setpw") return openSheet("setpw");
    if (act === "go-login") { try { SS.setItem(S_OPENIN, "1"); } catch (e) {} location.href = returnUrl() || ROOT + "index.html"; return; }
    if (act === "tok-go") return run(async function () {   // the one-time token is used only here, on a real tap (mail apps' link checkers don't tap)
      var a = viewArg || {}, vt = a.kind === "recovery" ? "recovery" : "email";
      var r = await client.auth.verifyOtp({ token_hash: a.th, type: vt });
      if (r.error || !r.data || !r.data.session) {
        if (r.error && !/expired|invalid|otp|not found|403|already/i.test(String(r.error.code || "") + " " + String(r.error.message || ""))) throw r.error;
        var s0 = await client.auth.getSession(); state.session = s0.data && s0.data.session;
        if (state.session && a.kind !== "recovery") return landed(a.kind);
        return openSheet("used", { kind: a.kind });
      }
      state.session = r.data.session;
      if (a.kind === "recovery") return openSheet("rec");
      landed(a.kind);
    });
    if (act === "pin-g-later") { lsDel(K_PINPEND); closeSheet(); toast(T("pin.gLocal")); return; }
    if (act === "pin-g-go") return run(async function () {
      var pend = readPend(); if (!pend || !user() || pend.uid !== user().id) { closeSheet(); return; }
      pend.started = Date.now(); lsSet(K_PINPEND, JSON.stringify(pend)); rememberReturn();
      var r = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: AUTH_URL, queryParams: { prompt: "select_account" } } });
      if (r.error) { lsDel(K_PINPEND); throw r.error; }
    });
    if (act === "google") return run(async function () {
      rememberReturn();
      var r = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: AUTH_URL, queryParams: { prompt: "select_account" } } });
      if (r.error) throw r.error;
    });
    if (act === "magic") return run(async function () {
      var em = val("email"); if (!validEmail(em)) throw F(T("e.email"));
      rememberReturn();
      var r = await client.auth.signInWithOtp({ email: em, options: { emailRedirectTo: mailUrl("magic"), shouldCreateUser: true } });
      if (r.error) throw r.error; say(T("ml.sent", { email: em }), true);
    });
    if (act === "consent-ok") return run(async function () {
      if (!val("consent")) throw F(T("e.consent"));
      var r = await client.auth.updateUser({ data: { parent_consent_at: new Date().toISOString() } }); if (r.error) throw r.error;
      var s = await client.auth.getSession(); state.session = s.data && s.data.session;
      if (state.session && !consented(state.session.user) && r.data && r.data.user) state.session = Object.assign({}, state.session, { user: r.data.user });
      closeSheet(); await afterSignIn(false);
    });
    if (act === "source-ok") return run(async function () {
      var code = pickedSource(false); if (!code) throw F(T("e.source"));
      await writeSource(code, sourceOtherText());
      closeSheet(); await afterSignIn(false);
    });
    if (act === "source-skip") return run(async function () {
      await writeSource("skip", "");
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
      var src = pickedSource(true);
      var meta = { parent_consent_at: new Date().toISOString(), source: src, source_other: src === "other" ? sourceOtherText() : "" };
      var r = await client.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: mailUrl("signup"), data: meta } });
      if (r.error) throw r.error;
      if (r.data && r.data.user && Array.isArray(r.data.user.identities) && r.data.user.identities.length === 0) throw F(T("e.exists"));   // Supabase hides existing accounts this way
      if (r.data && r.data.session) { state.session = r.data.session; state.ready = true; setChip(); closeSheet(); await afterSignIn(false); return; }   // projects without email confirmation
      openSheet("sent", { email: em });
    });
    if (act === "resend") return run(async function () {
      var r = await client.auth.resend({ type: "signup", email: (viewArg && viewArg.email) || "", options: { emailRedirectTo: mailUrl("signup") } });
      if (r.error) throw r.error; say(T("up.resent"), true);
    });
    if (act === "forgot") return run(async function () {
      var em = val("email"); if (!validEmail(em)) throw F(T("e.email"));
      var r = await client.auth.resetPasswordForEmail(em, { redirectTo: mailUrl("recovery") });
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
  function relang() { setChip(); refreshBanner(); if (sheet && !sheet.hidden) renderSheet(); }
  document.addEventListener("garden:lang", relang);
  function authLang() {
    if (!AUTH_PAGE) return "";
    return sheetLang();
  }
  function sheetLang() {
    var en = lang() === "en";
    return "<div class=\"cloud-lang\" role=\"group\"><button type=\"button\" data-lang=\"zh\" aria-pressed=\"" + (!en) + "\">中文</button><button type=\"button\" data-lang=\"en\" aria-pressed=\"" + en + "\">English</button></div>";
  }
  function langRow() { return AUTH_PAGE ? "" : sheetLang(); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang]");
    if (!b) return;
    if (!window.GardenI18n) {
      var v = b.getAttribute("data-lang") === "en" ? "en" : "zh";
      try { localStorage.setItem("anna-garden.lang.v1", v); } catch (err) {}
      document.documentElement.lang = v === "en" ? "en" : "zh-Hans";
    }
    setTimeout(relang, 0);
  });
  // subject tabs change html[lang] without a garden:lang event (华文 pages stay Chinese); keep the banner with the language on screen
  if (window.MutationObserver) new MutationObserver(relang).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  window.addEventListener("online", function () { syncNow(false); if (user() && state.student) pinSync(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && pushTimer) { clearTimeout(pushTimer); firstDirtyAt = 0; syncNow(false); } });

  function linkKind(k, type) { return k === "signup" || k === "magic" || k === "recovery" ? k : type === "recovery" ? "recovery" : type === "magiclink" ? "magic" : "signup"; }
  function emailLinkLanding(get) {   // confirm / magic / recovery link (implicit hash, token_hash, or PKCE code). A plain visit has none of these.
    return !!(get("token_hash") || get("code") || get("access_token") || get("refresh_token") || get("error") || get("error_description") || get("error_code") || get("type") || get("k"));
  }
  function landed(kind) {   // signed in from an email link: back to the page that asked (same device), else a "done" card
    var ret = returnUrl();
    if (ret) { openSheet("cb", { title: T("cb.back") }); lsDel(K_RET); setTimeout(function () { location.replace(ret); }, 600); return; }
    openSheet("cb", { title: T(kind === "signup" ? "cb.ok" : "cb.in"), home: true });
  }
  async function startAuthPage() {
    var h = new URLSearchParams(START_HASH.slice(1)), q = new URLSearchParams(START_SEARCH);
    var get = function (k) { return h.get(k) || q.get(k); };
    var type = get("type"), err = get("error_description") || get("error"), th = get("token_hash"), kind = linkKind(get("k"), type);
    if (th) {   // new-style link (email template with {{ .TokenHash }}): wait for a tap before using the token
      state.ready = true;
      return openSheet("tok", { th: th, kind: type === "recovery" ? "recovery" : kind });
    }
    if (!emailLinkLanding(get)) {   // opened directly, or the saved session has expired: login options, not "this confirmation link was already used"
      openSheet("in");
      var s1 = null; try { s1 = (await client.auth.getSession()).data.session; } catch (e) {}
      state.session = s1; state.ready = true;
      if (s1 && view === "in") openSheet("cb", { title: T("cb.in"), home: true });
      return;
    }
    openSheet("cb", { title: T("cb.wait") });
    if (err) {
      var ec = get("error_code") || "";
      var s0 = null; try { s0 = (await client.auth.getSession()).data.session; } catch (e) {}
      state.session = s0; state.ready = true;
      if (s0 && kind !== "recovery") return openSheet("cb", { title: T("cb.in"), home: true });   // already signed in on this browser
      if (/otp|expired|invalid|access_denied|used/i.test(ec + " " + err)) return openSheet("used", { kind: kind });   // e.g. a mail app's link checker opened the link first
      openSheet("cb", { title: T("cb.fail"), text: err, home: true }); return;
    }
    var recovery = type === "recovery";
    client.auth.onAuthStateChange(function (ev) { if (ev === "PASSWORD_RECOVERY") recovery = true; });
    var r = await client.auth.getSession();
    state.session = r.data && r.data.session; state.ready = true;
    if (!state.session) { openSheet("used", { kind: kind }); return; }
    if (recovery) return openSheet("rec");
    landed(type === "signup" ? "signup" : "in");
  }
  async function start() {
    injectCss();
    if (!window.supabase && typeof window.__CLOUD_CLIENT_FACTORY__ !== "function") await loadScript(DIR + "supabase.js?v=2.119.2");
    client = makeClient();
    if (AUTH_PAGE) return startAuthPage();
    if (/(^#|&)token_hash=/.test(START_HASH)) { location.replace(AUTH_URL + START_HASH); return; }   // a template link that fell back to the Site URL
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
    if (state.session && CP) dropBadPend(user());
    var openIn = null; try { openIn = SS.getItem(S_OPENIN); SS.removeItem(S_OPENIN); } catch (e) {}
    if (state.session) await afterSignIn(true); else if (openIn) openSheet("in"); else banner();
    try { window.dispatchEvent(new CustomEvent("bloom:ready")); } catch (e) {}
  }
  function boot() { start().catch(function (e) { if (window.console) console.warn("cloud:", e && e.message || e); state.status = "offline"; setChip(); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
