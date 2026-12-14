/* Turn the rows already stored in progress and diagnostic_results into a parent summary.
   No network. Practice accuracy is the current mark (the garden only keeps the latest one).
   A check-up trend exists when two check-ups in the same subject have a stored right/wrong. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.BloomReport = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var PREFIX = { MA: "math", SC: "science", EN: "english", CL: "chinese", HCL: "higher_chinese" };
  var SUBJECT_NAME = {
    math: ["数学", "Maths"], science: ["科学", "Science"], english: ["英文", "English"],
    chinese: ["华文", "Chinese"], higher_chinese: ["高级华文", "Higher Chinese"]
  };
  var GRADE_PAGE = { P1: "p1.html", P2: "p2.html", P3: "p3.html", P4: "index.html", P5: "p5.html", P6: "p6.html" };
  var RANK = { right: 1, partial: 0.5, wrong: 0 };

  function normalSubject(s) {
    var u = String(s || "").trim();
    if (!u) return "";
    var up = u.toUpperCase();
    return PREFIX[up] || u.toLowerCase();
  }
  function subjectOfTopic(id) {
    var m = /^P\d-([A-Z]+)-/.exec(String(id || ""));
    return m ? (PREFIX[m[1]] || m[1].toLowerCase()) : "";
  }
  function gradeOfTopic(id) {
    var m = /^(P\d)-/.exec(String(id || ""));
    return m ? m[1] : "";
  }
  function subjectLabel(id, lang) {
    var pair = SUBJECT_NAME[normalSubject(id)] || SUBJECT_NAME[subjectOfTopic(id)];
    return pair ? pair[lang === "en" ? 1 : 0] : String(id || "");
  }
  function practiceHref(grade, topicId) {
    var page = GRADE_PAGE[grade] || GRADE_PAGE[gradeOfTopic(topicId)] || "index.html";
    return page + "#topic=" + encodeURIComponent(topicId) + "&practice=1";
  }
  function credit(result) { return Object.prototype.hasOwnProperty.call(RANK, result) ? RANK[result] : null; }

  function tally(list) {
    var scored = 0, sum = 0;
    list.forEach(function (result) {
      var c = credit(result);
      if (c === null) return;
      scored += 1;
      sum += c;
    });
    return { scored: scored, credit: sum, accuracy: scored ? sum / scored : null };
  }
  function marksOfRow(row) {
    var d = row && row.data && typeof row.data === "object" ? row.data : {};
    var list = [];
    var marks = d.m && typeof d.m === "object" ? d.m : {};
    Object.keys(marks).forEach(function (qid) { list.push(marks[qid]); });
    var open = d.o && typeof d.o === "object" ? d.o : {};
    Object.keys(open).forEach(function (qid) { if (open[qid]) list.push(open[qid].status); });
    if (list.length) return tally(list);
    var answered = Number(row && row.answered) || 0;
    if (answered > 0) {
      var score = Number(row.score) || 0;
      return { scored: answered, credit: score, accuracy: score / answered };
    }
    return { scored: 0, credit: 0, accuracy: null };
  }
  function resultOfItem(it) {
    if (!it) return null;
    if (credit(it.pm) !== null) return it.pm;
    if (credit(it.result) !== null) return it.result;
    return null;
  }
  function checkupsOf(rows) {
    var out = [];
    (rows || []).forEach(function (row) {
      var attempts = row && row.data && Array.isArray(row.data.attempts) ? row.data.attempts : [];
      attempts.forEach(function (a) {
        if (!a || !a.finished || a.skills) return;
        var t = tally((a.items || []).map(resultOfItem));
        out.push({
          subject: normalSubject(a.subj || a.subject || ""),
          finished: a.finished,
          pct: t.accuracy == null ? null : Math.round(t.accuracy * 100),
          accuracy: t.accuracy,
          n: Array.isArray(a.items) ? a.items.length : 0
        });
      });
    });
    out.sort(function (a, b) { return (b.finished || 0) - (a.finished || 0); });
    return out;
  }
  function directionOf(latest, prior) {
    if (latest == null || prior == null) return "";
    if (latest < prior - 0.08) return "down";
    if (latest > prior + 0.08) return "up";
    return "flat";
  }
  function needsWork(topic) {
    if (topic.scored < 2 || topic.accuracy == null) return false;
    if (topic.accuracy < 0.6) return true;
    return !topic.mastered && topic.accuracy < 0.75;
  }

  function placementOf(rows) {
    var attempts = [];
    (rows || []).forEach(function (row) {
      var d = row && row.data;
      if (!d || d.kind !== "placement" || !Array.isArray(d.attempts)) return;
      d.attempts.forEach(function (a) { if (a && a.finished) attempts.push(a); });
    });
    attempts.sort(function (a, b) { return (b.finished || 0) - (a.finished || 0); });
    return { latest: attempts[0] || null, previous: attempts[1] || null };
  }
  function levelLine(reached, lang) {
    var zh = { none: "简单这一阶没过", easy: "简单可以，停在中等", medium: "中等可以，停在难", hard: "难的也过了，学会了" };
    var en = { none: "Not yet past easy", easy: "OK on easy, stuck at medium", medium: "OK on medium, stuck at hard", hard: "Hard passed, mastered" };
    var table = lang === "en" ? en : zh;
    return table[reached] || table.none;
  }
  function summarise(opts) {
    opts = opts || {};
    var index = {};
    (opts.topics || []).forEach(function (t) { if (t && t.id) index[t.id] = t; });
    var map = {};
    function slot(id) {
      if (!map[id]) {
        var t = index[id] || {};
        map[id] = {
          id: id,
          name_zh: t.name_zh || id,
          name_en: t.name_en || id,
          subject: normalSubject(t.subject) || subjectOfTopic(id),
          grade: t.grade || gradeOfTopic(id),
          scored: 0, credit: 0, accuracy: null, mastered: false,
          recentScored: 0, direction: "", priorAccuracy: null, weeks: {}
        };
      }
      return map[id];
    }
    (opts.progress || []).forEach(function (row) {
      if (!row || !row.kp_id || String(row.kp_id).charAt(0) === "_") return;
      var s = slot(row.kp_id);
      var t = marksOfRow(row);
      s.scored = t.scored;
      s.credit = t.credit;
      s.accuracy = t.accuracy;
      if (row.mastered === true || Number(row.score) >= 5) s.mastered = true;
      if (row.subject) s.subject = normalSubject(row.subject) || s.subject;
      if (row.grade) s.grade = row.grade;
    });
    var checkups = checkupsOf(opts.diagnostics || []);
    var placement = placementOf(opts.diagnostics || []);
    var bySub = {};
    checkups.forEach(function (c) {
      if (!c.subject || c.accuracy == null) return;
      (bySub[c.subject] = bySub[c.subject] || []).push(c);
    });
    var subjectTrend = {};
    Object.keys(bySub).forEach(function (sid) {
      var list = bySub[sid].slice().sort(function (a, b) { return a.finished - b.finished; });
      if (list.length < 2) return;
      var prev = list[list.length - 2], last = list[list.length - 1];
      subjectTrend[sid] = { direction: directionOf(last.accuracy, prev.accuracy), prior: prev.accuracy, latest: last.accuracy };
    });
    var topics = Object.keys(map).map(function (id) {
      var s = map[id];
      var tr = subjectTrend[s.subject];
      if (tr) { s.direction = tr.direction; s.priorAccuracy = tr.prior; }
      return s;
    });
    var subjects = {};
    topics.forEach(function (s) {
      var k = s.subject || "_";
      if (!subjects[k]) subjects[k] = { subject: k, scored: 0, credit: 0, bloomed: 0, topics: 0, direction: "", priorAccuracy: null };
      var g = subjects[k];
      g.topics += 1;
      g.scored += s.scored;
      g.credit += s.credit;
      if (s.mastered) g.bloomed += 1;
    });
    Object.keys(subjects).forEach(function (k) {
      var g = subjects[k];
      g.accuracy = g.scored ? g.credit / g.scored : null;
      var tr = subjectTrend[k];
      if (tr) { g.direction = tr.direction; g.priorAccuracy = tr.prior; g.latestAccuracy = tr.latest; }
    });
    var weak = topics.filter(needsWork).sort(function (a, b) {
      return a.accuracy - b.accuracy || b.scored - a.scored;
    });
    return {
      topics: topics,
      subjects: Object.keys(subjects).map(function (k) { return subjects[k]; }).sort(function (a, b) {
        return (a.accuracy == null ? 1 : a.accuracy) - (b.accuracy == null ? 1 : b.accuracy);
      }),
      needsWork: weak,
      checkups: checkups,
      placement: placement,
      trend: [],
      bloomed: topics.filter(function (s) { return s.mastered; }).length,
      attemptCount: topics.reduce(function (n, s) { return n + s.scored; }, 0)
    };
  }
  function nextStep(report) {
    var list = report && report.needsWork;
    return list && list.length ? list[0] : null;
  }

  return {
    normalSubject: normalSubject, subjectOfTopic: subjectOfTopic, subjectLabel: subjectLabel,
    practiceHref: practiceHref, marksOfRow: marksOfRow, checkupsOf: checkupsOf,
    summarise: summarise, nextStep: nextStep, needsWork: needsWork,
    placementOf: placementOf, levelLine: levelLine, isMastered: function (s) { return !!(s && s.reached === "hard"); }
  };
});
