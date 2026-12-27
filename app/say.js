// Reads the AI's answer aloud with a voice that is already on this computer.
// This decides what is said and in which language. The window of the big words
// says it, because only a page can reach the system's voices.
const { lead } = require("./big");

// The start of an answer. The rest stays on the screen.
function aloud(text) {
  const said = text
    .replace(/```[\s\S]*?(?:```|$)/g, " ")
    .replace(/\bhttps?:\/\/\S+/g, " ")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/`([^`\n]*)`/g, "$1")
    .replace(/^[^\S\n]*(?:#{1,6}|[-*•])[^\S\n]+/gm, "")
    .replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "")
    .replace(/([^\s.!?。！？:;,])[^\S\n]*\n+/g, "$1. ")
    .replace(/\s+/g, " ")
    .trim();
  if (said.length <= 220) return said;
  const [first, second = ""] = said.split(
    /(?<=[.!?؟]["”’)]?)\s+|(?<=[。！？])/,
  );
  const both = (first + " " + second).trim();
  return both.length <= 220 ? both : lead(first);
}
const scripts = [
  ["ja", /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
  ["ko", /\p{Script=Hangul}/u],
  ["zh", /\p{Script=Han}/u],
  ["hi", /\p{Script=Devanagari}/u],
  ["gu", /\p{Script=Gujarati}/u],
  ["pa", /\p{Script=Gurmukhi}/u],
  ["bn", /\p{Script=Bengali}/u],
  ["ta", /\p{Script=Tamil}/u],
  ["te", /\p{Script=Telugu}/u],
  ["th", /\p{Script=Thai}/u],
  ["ar", /\p{Script=Arabic}/u],
  ["he", /\p{Script=Hebrew}/u],
  ["el", /\p{Script=Greek}/u],
  ["ru", /\p{Script=Cyrillic}/u],
];
const shared = {
  hi: ["mr", "ne", "sa"],
  bn: ["as"],
  ar: ["fa", "ur", "ps", "sd"],
  he: ["yi"],
  ru: ["uk", "be", "bg", "sr", "mk", "kk", "mn", "tg", "tt", "ba"],
  zh: ["yue", "ja"],
};
// The language somebody chose, or their system's. An answer in another script
// needs a voice for that one, or none: an English voice can't read Hindi.
function tongue(text, chosen, system = "en") {
  const wanted = !chosen || chosen === "auto" ? system : chosen;
  const base = wanted.toLowerCase().split("-")[0];
  const found = scripts.find(([, letters]) => letters.test(text))?.[0];
  if (!found)
    return scripts.some(([id]) => id === base) ||
      Object.values(shared).flat().includes(base)
      ? "en"
      : wanted;
  return found === base || shared[found]?.includes(base) ? wanted : found;
}

class Speaker {
  busy = false;
  last = 0;
  quiet = 0;
  constructor({ send, ended, now = Date.now }) {
    Object.assign(this, { send, onEnd: ended, now });
  }
  say(text, language, system) {
    const words = aloud(text);
    if (!words) return false;
    if (this.busy) this.stop();
    this.busy = true;
    this.send("say", {
      id: ++this.last,
      text: words,
      language: tongue(words, language, system),
    });
    // A voice that never reports its end can't keep the microphone closed.
    this.timer = setTimeout(() => this.stop(), 30000);
    return true;
  }
  // Only the end of the latest answer counts.
  ended(id) {
    if (!this.busy || id !== this.last) return;
    clearTimeout(this.timer);
    this.busy = false;
    // The room still echoes for a moment.
    this.quiet = this.now() + 400;
    this.onEnd();
  }
  stop() {
    if (!this.busy) return;
    this.send("hush");
    this.ended(this.last);
  }
  // The microphone hears this voice too. It must never count as a request, and
  // never as “Allow”, so nothing else is heard until it's quiet.
  listen(bytes) {
    return this.busy || this.now() < this.quiet
      ? new Uint8Array(bytes.byteLength)
      : bytes;
  }
}
module.exports = { Speaker, aloud, tongue };
