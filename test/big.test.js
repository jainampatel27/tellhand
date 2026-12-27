const { test } = require("node:test");
const assert = require("node:assert/strict");
const { BigWords, fits, hold, lead } = require("../app/big");

function setup({ leftOut = true } = {}) {
  const calls = [];
  let visible = false;
  let destroyed = false;
  const win = {
    isDestroyed: () => destroyed,
    isVisible: () => visible,
    setBounds: (bounds) => calls.push(["bounds", bounds]),
    setContentProtection: (on) => calls.push(["protect", on]),
    showInactive: () => {
      visible = true;
      calls.push(["show"]);
    },
    hide: () => {
      visible = false;
      calls.push(["hide"]);
    },
    webContents: { send: (...message) => calls.push(message) },
  };
  const words = new BigWords({
    win,
    bounds: () => "screen",
    leftOut: () => leftOut,
  });
  return { words, calls, destroy: () => (destroyed = true) };
}

test("only a short answer without a question or address leaves the bar", () => {
  assert.ok(fits("You’re **$205** over, mostly on groceries."));
  assert.ok(!fits("Which budget do you mean?"));
  assert.ok(!fits("See https://example.com"));
  assert.ok(!fits("One\nTwo"));
  assert.ok(!fits("a".repeat(91)));
});

test("a longer answer shows its first sentence, without marks", () => {
  assert.equal(
    lead("You’re **$205 over** in December. Two rows explain it.\n1. Food"),
    "You’re $205 over in December.",
  );
  assert.equal(lead("## Budget\nMore"), "Budget");
  assert.equal(lead("预算超了。看两行。\n更多"), "预算超了。");
  for (const text of ["word ".repeat(60), "字".repeat(200)]) {
    const short = lead(text);
    assert.ok(short.length <= 120 && short.length > 100 && /…$/.test(short));
  }
});

test("words stay long enough to read and never for long", () => {
  assert.equal(hold("Done"), 2000);
  assert.equal(hold("a".repeat(500)), 8000);
});

test("words are kept out of pictures before they appear, then fade", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { words, calls } = setup();
  assert.equal(words.answer("Saved."), true);
  assert.deepEqual(calls, [
    ["bounds", "screen"],
    ["protect", true],
    ["show"],
    ["words", "Saved."],
  ]);
  calls.length = 0;
  t.mock.timers.tick(2000);
  assert.deepEqual(calls, [["words", ""]]);
  t.mock.timers.tick(450);
  assert.deepEqual(calls.slice(1), [["hide"], ["clear"]]);
});

test("new words replace a fade that has started", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { words, calls } = setup();
  words.answer("You’re over");
  t.mock.timers.tick(2300);
  words.answer("You’re over budget");
  calls.length = 0;
  t.mock.timers.tick(1000);
  assert.deepEqual(calls, []);
  words.clear();
});

test("Stop clears words at once and leaves no timer behind", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { words, calls } = setup();
  words.answer("Saved.");
  calls.length = 0;
  words.clear();
  assert.deepEqual(calls, [["hide"], ["clear"]]);
  t.mock.timers.tick(10000);
  assert.equal(calls.length, 2);
});

test("the bar keeps the text if pictures would include the window", () => {
  const { words, calls } = setup({ leftOut: false });
  assert.equal(words.answer("Saved."), false);
  assert.ok(!calls.some(([name]) => name === "words"));
});

test("empty words and a closed window show nothing", () => {
  const { words, calls, destroy } = setup();
  assert.equal(words.answer(" "), false);
  destroy();
  assert.equal(words.answer("Saved."), false);
  words.clear();
  assert.deepEqual(calls, []);
});
