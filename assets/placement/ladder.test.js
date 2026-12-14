"use strict";
var test = require("node:test");
var assert = require("node:assert/strict");
var L = require("./ladder.js");

function spec() {
  return { id: "p3-math", perLevel: 2, skills: [{ topic_id: "add" }, { topic_id: "sub" }] };
}
function climb(run, rights) {
  rights.forEach(function (ok) { L.answer(run, ok ? "right" : "wrong", 1000); });
}

test("failing easy never counts as mastered", function () {
  var run = L.begin(spec(), 1);
  L.arm(run, ["a", "b"]);
  climb(run, [true, false]);
  var skill = run.skills.add;
  assert.equal(skill.reached, "none");
  assert.equal(L.isMastered(skill), false);
  assert.equal(L.line("easy", "en"), "OK on easy, stuck at medium");
  assert.equal(L.line("easy", "zh").indexOf("学会") < 0, true);
});

test("passing easy then failing medium stays at easy and is not mastered", function () {
  var run = L.begin(spec(), 1);
  L.arm(run, ["a", "b"]);
  climb(run, [true, true]);
  assert.equal(run.skills.add.reached, "easy");
  assert.equal(L.isMastered(run.skills.add), false);
  assert.equal(L.levelName(run), "medium");
  L.arm(run, ["c", "d"]);
  climb(run, [true, false]);
  assert.equal(run.skills.add.reached, "easy");
  assert.equal(L.isMastered(run.skills.add), false);
  assert.equal(L.topic(run), "sub");
});

test("mastered only after both hard questions are right", function () {
  var run = L.begin(spec(), 1);
  ["easy", "medium", "hard"].forEach(function () {
    L.arm(run, ["q1", "q2"]);
    climb(run, [true, true]);
  });
  assert.equal(run.skills.add.reached, "hard");
  assert.equal(L.isMastered(run.skills.add), true);
  assert.equal(L.topic(run), "sub");
  var snap = L.snapshot(run);
  assert.equal(snap.skills[0].mastered, true);
  assert.equal(snap.skills[1].mastered, false);
  assert.equal(snap.skills[1].reached, "none");
});

test("one right and one wrong does not climb", function () {
  var run = L.begin(spec(), 1);
  L.arm(run, ["a", "b"]);
  var mid = L.answer(run, "right", 1);
  assert.equal(mid.advanced, false);
  var done = L.answer(run, "wrong", 2);
  assert.equal(done.passed, false);
  assert.equal(done.reached, "none");
  assert.equal(done.mastered, false);
});
