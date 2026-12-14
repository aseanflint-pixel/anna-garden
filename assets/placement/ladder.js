/* Adaptive ladder for one placement (摸底卷).
   A skill starts at easy. Two right answers pass the level and climb one step.
   Any miss stops that skill. Mastered means hard was passed. Easy alone is never mastered. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PlacementLadder = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var LEVELS = ["easy", "medium", "hard"];
  var RANK = { none: 0, easy: 1, medium: 2, hard: 3 };

  function blank(topicId) {
    return { topic_id: topicId, reached: "none", mastered: false, levels: {} };
  }
  function begin(spec, now) {
    var skills = (spec && spec.skills) || [];
    return {
      id: "pl" + (now || Date.now()).toString(36),
      spec: spec && spec.id || "",
      started: now || Date.now(),
      finished: null,
      perLevel: spec && spec.perLevel || 2,
      levels: LEVELS.slice(),
      order: skills.map(function (s) { return s.topic_id; }),
      cursor: 0,
      level: 0,
      qIndex: 0,
      queued: [],
      skills: {}
    };
  }
  function topic(run) {
    if (!run || run.finished || run.cursor >= run.order.length) return null;
    return run.order[run.cursor];
  }
  function levelName(run) { return run.levels[run.level] || "easy"; }
  function rec(run, id) { return run.skills[id] || (run.skills[id] = blank(id)); }
  /* Mastered is only hard. A stored flag cannot promote an easier level. */
  function isMastered(skill) { return !!(skill && skill.reached === "hard"); }

  function arm(run, questionIds) {
    run.queued = (questionIds || []).slice(0, run.perLevel);
    run.qIndex = 0;
    return run.queued.slice();
  }
  function currentQuestion(run) {
    if (!run || run.finished) return null;
    return run.queued[run.qIndex] || null;
  }
  /* Record the answer to the question that is on screen. Returns { advanced, passed, finished }. */
  function answer(run, result, now) {
    var id = topic(run);
    if (!id) return { finished: true };
    var lv = levelName(run);
    var skill = rec(run, id);
    var bucket = skill.levels[lv] || (skill.levels[lv] = { asked: 0, right: 0 });
    bucket.asked += 1;
    if (result === "right") bucket.right += 1;
    run.qIndex += 1;
    if (run.qIndex < run.queued.length && run.qIndex < run.perLevel) return { advanced: false, finished: false };
    var passed = bucket.asked >= run.perLevel && bucket.right >= run.perLevel;
    var finished = false;
    if (passed) {
      skill.reached = lv;
      skill.mastered = lv === "hard";
      if (lv === "hard") { run.cursor += 1; run.level = 0; }
      else run.level += 1;
    } else {
      skill.mastered = false;
      run.cursor += 1;
      run.level = 0;
    }
    run.queued = [];
    run.qIndex = 0;
    if (run.cursor >= run.order.length) { run.finished = now || Date.now(); finished = true; }
    return { advanced: true, passed: passed, finished: finished, reached: skill.reached, mastered: isMastered(skill) };
  }
  function snapshot(run) {
    return {
      id: run.id,
      spec: run.spec,
      started: run.started,
      finished: run.finished,
      skills: run.order.map(function (id) {
        var s = run.skills[id] || blank(id);
        return { topic_id: id, reached: s.reached, mastered: isMastered(s), levels: s.levels };
      })
    };
  }
  function rank(reached) { return RANK[reached] != null ? RANK[reached] : 0; }
  function line(reached, lang) {
    var zh = {
      none: "简单这一阶没过",
      easy: "简单可以，停在中等",
      medium: "中等可以，停在难",
      hard: "难的也过了，学会了"
    };
    var en = {
      none: "Not yet past easy",
      easy: "OK on easy, stuck at medium",
      medium: "OK on medium, stuck at hard",
      hard: "Hard passed, mastered"
    };
    var table = lang === "en" ? en : zh;
    return table[reached] || table.none;
  }

  return {
    LEVELS: LEVELS, begin: begin, topic: topic, levelName: levelName, arm: arm,
    currentQuestion: currentQuestion, answer: answer, snapshot: snapshot,
    isMastered: isMastered, rank: rank, line: line
  };
});
