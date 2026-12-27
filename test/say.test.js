const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const { Speaker, aloud, tongue } = require("../app/say");
const { setOption } = require("../app/options");

function setup() {
  const sent = [];
  const state = { now: 0, ends: 0 };
  const speaker = new Speaker({
    send: (...message) => sent.push(message),
    ended: () => state.ends++,
    now: () => state.now,
  });
  return { speaker, sent, state };
}

test("an answer is read without its marks, code and addresses", () => {
  assert.equal(aloud("**Click** `Insert` 🎉"), "Click Insert");
  assert.equal(
    aloud("Two ways:\n- Copy it\n- Move it"),
    "Two ways: Copy it. Move it",
  );
  assert.equal(
    aloud("See https://example.org/a?b=c for more."),
    "See for more.",
  );
  assert.equal(aloud("```\nrm -rf\n```"), "");
});

test("only the start of a long answer is read", () => {
  const long = "First one. Second one. " + "And more words here. ".repeat(30);
  assert.equal(aloud(long), "First one. Second one.");
  assert(aloud("word ".repeat(200)).length <= 121);
});

test("the voice matches the language of the words", () => {
  assert.equal(tongue("Hello", "auto", "en-GB"), "en-GB");
  assert.equal(tongue("Hola", "es", "en-US"), "es");
  assert.equal(tongue("नमस्ते", "auto", "en-US"), "hi");
  assert.equal(tongue("નમસ્તે", "auto", "en-US"), "gu");
  assert.equal(tongue("你好", "zh-Hant", "en-US"), "zh-Hant");
  assert.equal(tongue("Hello", "auto", "ko"), "en");
});

test("the microphone hears nothing until the voice and its echo are gone", () => {
  const { speaker, sent, state } = setup();
  const bytes = new Uint8Array([1, 2, 3, 4]);
  assert.equal(speaker.listen(bytes), bytes);
  assert.equal(speaker.say("Allow", "en"), true);
  assert.deepEqual(speaker.listen(bytes), new Uint8Array(4));
  speaker.ended(sent[0][1].id);
  state.now = 399;
  assert.deepEqual(speaker.listen(bytes), new Uint8Array(4));
  state.now = 400;
  assert.equal(speaker.listen(bytes), bytes);
  assert.equal(state.ends, 1);
});

test("stop silences it once, and an old end can't cut off a new answer", () => {
  const { speaker, sent, state } = setup();
  speaker.stop();
  assert.deepEqual(sent, []);
  speaker.say("One", "en");
  speaker.say("Two", "en");
  assert.deepEqual(
    sent.map(([name]) => name),
    ["say", "hush", "say"],
  );
  speaker.ended(1);
  assert.equal(speaker.busy, true);
  speaker.stop();
  speaker.stop();
  assert.equal(speaker.busy, false);
  assert.equal(sent.length, 4);
  assert.equal(state.ends, 2);
});

test("a voice that never ends gives the microphone back", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { speaker, sent } = setup();
  speaker.say("Hello", "en");
  t.mock.timers.tick(30000);
  assert.equal(speaker.busy, false);
  assert.equal(sent.at(-1)[0], "hush");
});

test("only a voice on this computer that knows the language is used", async () => {
  const listeners = {};
  const spoken = [];
  const said = [];
  const voice = (name, lang, localService, isDefault = false) => ({
    name,
    lang,
    localService,
    default: isDefault,
  });
  let voices = [];
  const box = { classList: { add() {}, remove() {}, contains() {} } };
  vm.runInNewContext(readFileSync(join(__dirname, "../app/words.js"), "utf8"), {
    document: { getElementById: () => box },
    setTimeout,
    speechSynthesis: {
      getVoices: () => voices,
      cancel() {},
      speak: (speech) => {
        spoken.push([speech.text, speech.voice.name]);
        speech.onend();
      },
    },
    SpeechSynthesisUtterance: function (text) {
      this.text = text;
    },
    sky: {
      on: (name, fn) => (listeners[name] = fn),
      send: (...message) => said.push(message),
    },
  });
  voices = [
    voice("Online", "en-US", false, true),
    voice("Albert", "en-US", true),
    voice("Samantha", "en-US", true),
    voice("Amélie", "fr_CA", true),
  ];
  await listeners.say({ id: 1, text: "Hello", language: "en-US" });
  await listeners.say({ id: 2, text: "Bonjour", language: "fr" });
  await listeners.say({ id: 3, text: "नमस्ते", language: "hi" });
  assert.deepEqual(spoken, [
    ["Hello", "Samantha"],
    ["Bonjour", "Amélie"],
  ]);
  assert.deepEqual(said, [
    ["said", 1],
    ["said", 2],
    ["said", 3],
  ]);
});

test("reading aloud is a plain switch", () => {
  assert.equal(setOption({}, "speakReplies", true).speakReplies, true);
  assert.throws(() => setOption({}, "speakReplies", "yes"));
});
