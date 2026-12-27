const { execFile } = require("node:child_process");
const { promisify } = require("node:util");

// A Mac has no key code for its volume keys. These fixed lines ask the system,
// and nothing a person says or an AI writes becomes part of them.
const now = "(output volume of (get volume settings))";
const lines = {
  volumeup: "set volume output volume (" + now + " + 10)",
  volumedown: "set volume output volume (" + now + " - 10)",
  volumemute:
    "set volume output muted (not (output muted of (get volume settings)))",
};
async function macSound(name, run = promisify(execFile)) {
  if (!Object.hasOwn(lines, name)) throw Error("Unsupported shortcut");
  try {
    await run("/usr/bin/osascript", ["-e", lines[name]], {
      env: {},
      timeout: 3000,
    });
  } catch {
    throw Error("Tellhand couldn’t change the volume.");
  }
}
module.exports = { macSound, sounds: Object.keys(lines) };
