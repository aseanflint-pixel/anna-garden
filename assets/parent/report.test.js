"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var R = require("./report.js");

test("weak topics come from the current progress marks", function () {
  var report = R.summarise({
    topics: [
      { id: "P4-MA-16", subject: "math", grade: "P4", name_zh: "分数的加法与减法", name_en: "Fractions" },
      { id: "P4-MA-01", subject: "math", grade: "P4", name_zh: "十万以内的数", name_en: "Numbers" }
    ],
    progress: [
      { kp_id: "P4-MA-16", subject: "MA", grade: "P4", mastered: false, score: 1, answered: 6, data: { m: { a: "wrong", b: "wrong", c: "wrong", d: "wrong", e: "partial", f: "right" } } },
      { kp_id: "P4-MA-01", subject: "MA", grade: "P4", mastered: true, score: 5, answered: 5, data: { m: { a: "right", b: "right", c: "right", d: "right", e: "right" } } }
    ]
  });
  assert.equal(R.nextStep(report).id, "P4-MA-16");
  assert.ok(R.nextStep(report).accuracy < 0.3);
  assert.equal(report.bloomed, 1);
  assert.equal(report.subjects[0].subject, "math");
  assert.equal(R.practiceHref("P4", "P4-MA-16"), "index.html#topic=P4-MA-16&practice=1");
});

test("two scored check-ups say whether that subject is slipping", function () {
  var report = R.summarise({
    topics: [{ id: "P4-MA-16", subject: "math", grade: "P4", name_zh: "分数", name_en: "Fractions" }],
    progress: [{ kp_id: "P4-MA-16", subject: "MA", grade: "P4", mastered: false, score: 1, answered: 4, data: { m: { a: "wrong", b: "wrong", c: "wrong", d: "right" } } }],
    diagnostics: [{
      data: {
        attempts: [
          { subj: "math", finished: 1000, items: [{ pm: "right" }, { pm: "right" }, { pm: "right" }, { pm: "wrong" }] },
          { subj: "math", finished: 5000, items: [{ pm: "wrong" }, { pm: "wrong" }, { pm: "wrong" }, { pm: "partial" }] }
        ]
      }
    }]
  });
  var next = R.nextStep(report);
  assert.equal(next.direction, "down");
  assert.ok(next.priorAccuracy > 0.7);
  assert.equal(report.checkups[0].pct < report.checkups[1].pct, true);
  assert.equal(report.subjects[0].direction, "down");
});

test("easy on the ladder is not mastered", function () {
  var report = R.summarise({
    diagnostics: [{
      data: {
        kind: "placement",
        attempts: [
          { finished: 1, skills: [{ topic_id: "P3-MA-103", reached: "easy", mastered: true }] },
          { finished: 2, skills: [{ topic_id: "P3-MA-103", reached: "easy", mastered: false }, { topic_id: "P3-MA-104", reached: "hard", mastered: true }] }
        ]
      }
    }]
  });
  assert.equal(report.placement.latest.skills[0].reached, "easy");
  assert.equal(R.isMastered(report.placement.latest.skills[0]), false);
  assert.equal(R.isMastered(report.placement.latest.skills[1]), true);
  assert.equal(R.levelLine("easy", "en"), "OK on easy, stuck at medium");
  assert.equal(R.levelLine("hard", "zh").indexOf("学会了") >= 0, true);
});

test("a check-up with no stored right or wrong has no percentage", function () {
  var rows = R.checkupsOf([{ data: { attempts: [{ subj: "english", finished: 9, items: [{ q: "x", resp: { pick: 1 } }] }] } }]);
  assert.equal(rows[0].pct, null);
  assert.equal(rows[0].n, 1);
});
