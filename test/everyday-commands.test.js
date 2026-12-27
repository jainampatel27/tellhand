const { test } = require("node:test");
const assert = require("node:assert/strict");

// The names of the Windows actions are only accepted on Windows. Each test file
// runs in its own process, so the platform override stays here.
Object.defineProperty(process, "platform", { value: "win32" });
const { local, LocalCommands, validate } = require("../app/commands");
const { sites } = require("../app/launch-list");
const { complete } = require("../app/complete");
const { cost } = require("../app/controls/cost");
const { keyNames } = require("../app/controls/question");

const press = (text) => ({ action: "press", text });

test("everyday words for editing use each system's own shortcut", () => {
  for (const [input, mac, other] of [
    ["Copy this.", "primary+c", "primary+c"],
    ["paste it", "primary+v", "primary+v"],
    ["undo that", "primary+z", "primary+z"],
    ["redo", "primary+shift+z", "primary+y"],
    ["Save the file, please", "primary+s", "primary+s"],
    ["Hey Tellhand, close this tab", "primary+w", "primary+w"],
    ["refresh the page", "primary+r", "primary+r"],
    ["go to the top", "primary+up", "ctrl+home"],
  ]) {
    assert.deepEqual(local(input, "en", "darwin"), press(mac), input);
    assert.deepEqual(local(input, "en", "win32"), press(other), input);
    assert.deepEqual(local(input, "en", "linux"), press(other), input);
  }
  assert.deepEqual(local("scroll down a lot"), { action: "scroll", dy: 1800 });
  assert.deepEqual(local("scroll up a lot"), { action: "scroll", dy: -1800 });
});

test("window, volume and music words use what each system has", () => {
  for (const [input, key, mac] of [
    ["minimize this window", "minimizewindow", "primary+m"],
    ["Maximize", "maximizewindow"],
    ["close the window", "closewindow", "primary+w"],
    ["show desktop", "meta+d"],
    ["show all windows", "meta+tab", "ctrl+up"],
    ["volume up", "volumeup", "volumeup"],
    ["mute", "volumemute", "volumemute"],
    ["next song", "nexttrack"],
    ["full screen", "fullscreen", "ctrl+primary+f"],
  ]) {
    const step = local(input, "en", "win32");
    assert.deepEqual(step, press(key), input);
    assert.deepEqual(validate([step]), [step]);
    assert.deepEqual(local(input, "en", "darwin"), mac && press(mac), input);
    assert.equal(local(input, "en", "linux"), undefined, input);
  }
  for (const text of ["ctrl+closewindow", "shift+volumeup", "f4", "alt+f4"])
    assert.throws(() => validate([press(text)]), /Unsupported shortcut/, text);
});

test("filler words around a complete command change nothing", () => {
  const chrome = { action: "open", text: "chrome" };
  for (const input of [
    "Um, open Chrome",
    "I want to open Chrome now",
    "uh can you open chrome right now, please",
  ])
    assert.deepEqual(local(input, "en", "win32"), chrome, input);
  for (const input of [
    "now",
    "um",
    "I want to",
    "I don't want to open Chrome",
    "open Chrome now and then close it",
    "copy the second row",
    "copy this and paste it",
    "save it as budget",
    "close all windows",
    "close the window behind this one",
    "don't close window",
    "minimize costs",
    "mute John",
    "print money",
    "undo the last three changes",
  ])
    assert.equal(local(input, "en", "win32"), undefined, input);
});

test("words that can go on wait before they run", () => {
  for (const input of ["save", "copy this", "close window", "um press enter"])
    assert.equal(complete(input, new LocalCommands(), "en"), false, input);
  for (const input of ["volume up", "next song", "open chrome"])
    assert.equal(complete(input, new LocalCommands(), "en"), true, input);
});

test("sites open their fixed home page and nothing else", () => {
  assert.deepEqual(local("open twitter"), { action: "open", text: "x" });
  assert.deepEqual(local("go to wikipedia"), {
    action: "open",
    text: "wikipedia",
  });
  for (const input of ["open x and y", "go to x", "open wikipedia cats"])
    assert.equal(local(input, "en", "win32"), undefined, input);
  for (const { url } of Object.values(sites))
    assert.equal(new URL(url).protocol, "https:");
});

test("an AI still has to ask before it closes a window", () => {
  assert.equal(keyNames("closewindow", "win32"), "Close Window");
  assert.equal(keyNames("volumeup", "win32"), "Volume Up");
  const app = { name: "Notepad", exe: "notepad.exe" };
  const ask = (text, platform) =>
    cost({ action: "press", effect: "none", text }, { app, platform });
  assert.equal(ask("closewindow", "win32"), "unknown");
  assert.equal(ask("meta+r", "win32"), "unknown");
  for (const text of ["volumeup", "minimizewindow", "meta+d"])
    assert.equal(ask(text, "win32"), null, text);
  assert.equal(ask("meta+d", "darwin"), "unknown");
});
