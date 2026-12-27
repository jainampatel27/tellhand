const { test } = require("node:test");
const assert = require("node:assert/strict");

// Each test file runs in its own process, so the platform override stays here.
Object.defineProperty(process, "platform", { value: "darwin" });
const { local, validate } = require("../app/commands");
const { cost } = require("../app/controls/cost");
const { macSound, sounds } = require("../app/mac-sound");

test("a Mac changes the volume with fixed lines and nothing else", async () => {
  for (const name of sounds) {
    const calls = [];
    await macSound(name, async (...call) => calls.push(call));
    const [[file, args, options]] = calls;
    assert.equal(file, "/usr/bin/osascript");
    assert.equal(args.length, 2);
    assert.match(args[1], /^set volume output (?:volume|muted) \(/);
    assert.deepEqual(options.env, {});
  }
  for (const name of ["__proto__", 'volumeup" & quit', "nexttrack"])
    await assert.rejects(macSound(name, assert.fail), /Unsupported shortcut/);
  await assert.rejects(
    macSound("volumeup", async () => {
      throw Error("/Users/private");
    }),
    { message: "Tellhand couldn’t change the volume." },
  );
});

test("a Mac accepts only the names it can carry out", () => {
  const step = local("turn up the volume", "en", "darwin");
  assert.deepEqual(validate([step]), [{ action: "press", text: "volumeup" }]);
  assert.equal(cost(step, { platform: "darwin" }), null);
  for (const text of ["minimizewindow", "nexttrack", "shift+volumeup"])
    assert.throws(
      () => validate([{ action: "press", text }]),
      /Unsupported shortcut/,
    );
});
