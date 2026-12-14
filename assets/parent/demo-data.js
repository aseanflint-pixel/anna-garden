/* Sample rows in the same shape as progress and diagnostic_results. Not a real child.
   小芽's fraction topic is the weak one, and the maths check-up has dropped. */
(function () {
  "use strict";
  function marks(list) {
    var m = {};
    list.forEach(function (result, i) { m["q" + i] = result; });
    return m;
  }
  function row(id, subject, grade, list, bloomed) {
    var credit = list.reduce(function (n, r) { return n + (r === "right" ? 1 : r === "partial" ? 0.5 : 0); }, 0);
    return { kp_id: id, subject: subject, grade: grade, mastered: !!bloomed, score: bloomed ? 5 : credit, answered: list.length, data: { m: marks(list) } };
  }
  var R = "right", W = "wrong", P = "partial";
  var names = {
    "P4-MA-16": ["分数的加法与减法", "Fractions: Addition and Subtraction", "math", "P4"],
    "P4-MA-14": ["带分数与假分数", "Mixed Numbers and Improper Fractions", "math", "P4"],
    "P4-MA-15": ["一组中的几分之几", "Fraction of a Set", "math", "P4"],
    "P4-MA-01": ["十万以内的数", "Numbers up to 100 000", "math", "P4"],
    "P4-SC-01": ["物质循环：物质", "Cycles in Matter and Water", "science", "P4"],
    "P4-SC-04": ["人体系统：消化系统", "Digestive system", "science", "P4"],
    "P4-EN-01": ["时态", "Tenses", "english", "P4"],
    "P4-EN-03": ["主谓一致", "Subject–verb agreement", "english", "P4"],
    "P4-CL-18": ["词语选择", "Choose the correct word", "chinese", "P4"],
    "P4-CL-17": ["辨字", "Choose the correct character", "chinese", "P4"],
    "P2-MA-103": ["三位数的加法和减法", "Adding and subtracting 3 digits", "math", "P2"],
    "P2-MA-101": ["一千以内的数", "Numbers up to 1000", "math", "P2"],
    "P2-EN-101": ["拼写", "Spelling", "english", "P2"],
    "P2-CL-101": ["识字与词语", "Characters and words", "chinese", "P2"]
  };
  function topics(ids) {
    return ids.map(function (id) {
      var n = names[id];
      return { id: id, name_zh: n[0], name_en: n[1], subject: n[2], grade: n[3] };
    });
  }
  function pm(list) { return list.map(function (r) { return { pm: r }; }); }
  var now = Date.now();
  var sprout = {
    topics: topics(["P4-MA-16", "P4-MA-14", "P4-MA-15", "P4-MA-01", "P4-SC-01", "P4-SC-04", "P4-EN-01", "P4-EN-03", "P4-CL-18", "P4-CL-17"]),
    progress: [
      row("P4-MA-16", "MA", "P4", [W, W, W, W, P, R], false),
      row("P4-MA-14", "MA", "P4", [W, W, W, R], false),
      row("P4-MA-15", "MA", "P4", [W, R, W], false),
      row("P4-SC-01", "SC", "P4", [W, R, W, W], false),
      row("P4-CL-18", "CL", "P4", [W, W, R], false),
      row("P4-MA-01", "MA", "P4", [R, R, R, R, R], true),
      row("P4-SC-04", "SC", "P4", [R, R, R, R, P], true),
      row("P4-EN-01", "EN", "P4", [R, R, R, R], true),
      row("P4-EN-03", "EN", "P4", [R, R, W, R], false),
      row("P4-CL-17", "CL", "P4", [R, R, R, P], true)
    ],
    diagnostics: [{
      grade: "P4",
      data: {
        attempts: [
          { subj: "math", finished: now - 20 * 86400000, items: pm([R, R, R, W]) },
          { subj: "english", finished: now - 18 * 86400000, items: pm([R, R, R, P]) },
          { subj: "math", finished: now - 6 * 86400000, items: pm([W, W, W, P]) }
        ]
      }
    }, {
      grade: "P3",
      data: {
        kind: "placement",
        spec: "p3-math",
        attempts: [
          { finished: now - 14 * 86400000, skills: [
            { topic_id: "P3-MA-103", reached: "none", mastered: false },
            { topic_id: "P3-MA-104", reached: "easy", mastered: false },
            { topic_id: "P3-MA-106", reached: "medium", mastered: false },
            { topic_id: "P3-MA-107", reached: "none", mastered: false }
          ] },
          { finished: now - 1 * 86400000, skills: [
            { topic_id: "P3-MA-103", reached: "easy", mastered: false },
            { topic_id: "P3-MA-104", reached: "hard", mastered: true },
            { topic_id: "P3-MA-106", reached: "medium", mastered: false },
            { topic_id: "P3-MA-107", reached: "none", mastered: false },
            { topic_id: "P3-MA-108", reached: "easy", mastered: false },
            { topic_id: "P3-MA-116", reached: "none", mastered: false },
            { topic_id: "P3-MA-110", reached: "medium", mastered: false },
            { topic_id: "P3-MA-117", reached: "hard", mastered: true }
          ] }
        ]
      }
    }]
  };
  var tree = {
    topics: topics(["P2-MA-103", "P2-MA-101", "P2-EN-101", "P2-CL-101"]),
    progress: [
      row("P2-MA-103", "MA", "P2", [W, W, W, P], false),
      row("P2-EN-101", "EN", "P2", [W, R, W, W], false),
      row("P2-MA-101", "MA", "P2", [R, R, R, R], true),
      row("P2-CL-101", "CL", "P2", [R, R, P, R], true)
    ],
    diagnostics: [{
      grade: "P2",
      data: { attempts: [
        { subj: "math", finished: now - 12 * 86400000, items: pm([R, R, W]) },
        { subj: "math", finished: now - 2 * 86400000, items: pm([W, W, W]) }
      ] }
    }]
  };
  window.BloomDemo = {
    sample: true,
    children: [
      { id: "demo-sprout", nickname: "小芽", avatar: "🌱", grade: "P4" },
      { id: "demo-tree", nickname: "阿树", avatar: "🌳", grade: "P2" }
    ],
    pack: function (id) { return id === "demo-tree" ? tree : sprout; }
  };
})();
