const { test } = require("node:test");
const assert = require("node:assert/strict");
const { local, validate } = require("../app/commands");
const { macApps, sites, label } = require("../app/launch-list");
const { createOpen } = require("../app/headless/open");
const { complete } = require("../app/complete");
const { LocalCommands } = require("../app/commands");

const opens = (input, platform = "darwin") => {
  const step = local(input, "auto", platform);
  return step?.action === "open" ? step.text : undefined;
};

test("everyday ways to ask for an app need no AI", () => {
  for (const [input, name] of [
    ["Launch Chrome.", "chrome"],
    ["Start Spotify", "spotify"],
    ["Open Chrome for me.", "chrome"],
    ["Could you open Chrome for me, please?", "chrome"],
    ["Okay, open Chrome.", "chrome"],
    ["OK, Hey Tellhand, launch Slack", "slack"],
    ["Would you open the calculator app?", "calculator"],
    ["Open Google Chrome browser", "chrome"],
    ["Launch my downloads folder", "downloads"],
  ])
    for (const platform of ["darwin", "win32", "linux"])
      assert.equal(opens(input, platform), name, input);
  const shortcuts = new LocalCommands();
  assert.equal(complete("Launch Chrome", shortcuts, "auto"), true);
  assert.equal(complete("Open YouTube", shortcuts, "auto"), true);
});

test("a Mac switches to an open app by name", () => {
  assert.equal(opens("Switch to Chrome."), "chrome");
  assert.equal(opens("Go to Spotify"), "spotify");
  // Elsewhere, opening it again can start a second window.
  assert.equal(opens("Switch to Chrome", "win32"), undefined);
  assert.equal(opens("Switch to Chrome", "linux"), undefined);
});

test("words that can mean something in the open app go to the AI", () => {
  for (const input of [
    "Go to settings",
    "Switch to calendar",
    "Go to downloads",
    "Start music",
    "Start camera",
    "Go to messages",
    "Switch to terminal",
    "Start recording",
    "Go to the next page",
  ])
    assert.notEqual(local(input, "auto", "darwin")?.action, "open", input);
});

test("nothing but a whole request for a listed name opens", () => {
  for (const input of [
    "Don't launch Chrome",
    "Launch Chrome and search for cats",
    "Open YouTube and play music",
    "Open Chrome for Sam",
    "Open YouTube settings",
    "Open the YouTube folder",
    "Launch constructor",
    "Open youtube.com.example.org",
    "Okay",
    "Start",
    "Hey, tell Sam to open Chrome",
  ])
    assert.equal(opens(input), undefined, input);
});

test("common Mac apps and sites are on the list", () => {
  for (const [input, name] of [
    ["Open VS Code.", "vscode"],
    ["Open Visual Studio Code", "vscode"],
    ["Open FaceTime", "facetime"],
    ["Open WhatsApp", "whatsapp"],
    ["Open Terminal", "terminal"],
    ["Open Microsoft Word", "word"],
  ])
    assert.equal(opens(input), name, input);
  assert.equal(opens("Open FaceTime", "win32"), undefined);
  for (const platform of ["darwin", "win32", "linux"]) {
    assert.equal(opens("Open YouTube", platform), "youtube");
    assert.equal(opens("Go to Gmail", platform), "gmail");
  }
  const steps = [{ action: "open", text: "YouTube", effect: "none" }];
  validate(steps);
  assert.equal(steps[0].text, "youtube");
  assert.equal(label("vscode", "darwin"), "Visual Studio Code");
  assert.equal(label("youtube"), "YouTube");
  assert.equal(label("calculator"), "Calculator");
  for (const { url } of Object.values(sites))
    assert.equal(new URL(url).protocol, "https:");
});

test("headless opens the same list, with fixed arguments and no shell", async () => {
  const calls = [];
  const exec = async (...call) => calls.push(call);
  const open = createOpen({ platform: "darwin", exec });
  await open("vscode");
  await open("youtube");
  assert.deepEqual(calls, [
    ["/usr/bin/open", ["-a", "Visual Studio Code"]],
    ["/usr/bin/open", [sites.youtube.url]],
  ]);
  await assert.rejects(open("constructor"), /Unsupported app/);
});

test("an app that isn't installed is named, and WhatsApp has its own site", async () => {
  const calls = [];
  const exec = async (file, args) => {
    calls.push(args);
    if (args[0] === "-a") throw Error("Command failed: /usr/bin/open");
  };
  const open = createOpen({ platform: "darwin", exec });
  await assert.rejects(open("figma"), {
    message: "Could not open Figma. Is it installed?",
  });
  await open("whatsapp");
  assert.deepEqual(calls, [
    ["-a", macApps.figma.app],
    ["-a", "WhatsApp"],
    [macApps.whatsapp.url],
  ]);
});
