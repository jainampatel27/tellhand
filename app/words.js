const box = document.getElementById("words");
// Words that are already there stay still. Only new ones fade in.
function showWords(text) {
  if (!text) return box.classList.add("gone");
  if (box.classList.contains("gone")) box.replaceChildren();
  box.classList.remove("gone");
  const words = text.split(/\s+/).filter(Boolean);
  let same = 0;
  while (
    same < words.length &&
    box.children[same]?.textContent.trimEnd() === words[same]
  )
    same++;
  while (box.children.length > same) box.lastElementChild.remove();
  for (const [i, word] of words.slice(same).entries()) {
    const el = document.createElement("span");
    el.style.setProperty("--i", i);
    el.textContent = word + " ";
    box.append(el);
  }
}
sky.on("words", showWords);
sky.on("clear", () => {
  box.replaceChildren();
  box.classList.remove("gone");
});

// Reading an answer aloud. Only a voice on this computer may do it, so the text
// never leaves it.
let saying = 0;
// A Mac lists its joke voices among the others.
const good = /^(?:Samantha|Alex|Daniel|Karen|Moira)\b/;
function voiceFor(language) {
  const tag = (value) => value.toLowerCase().replace("_", "-");
  const wanted = tag(language);
  const base = wanted.split("-")[0];
  const here = speechSynthesis
    .getVoices()
    .filter((v) => v.localService && tag(v.lang).split("-")[0] === base);
  const same = here.filter((v) => tag(v.lang) === wanted);
  for (const list of [same, here]) {
    const voice =
      list.find((v) => v.default) || list.find((v) => good.test(v.name));
    if (voice) return voice;
  }
  return same[0] || here[0];
}
async function voicesReady() {
  if (speechSynthesis.getVoices().length) return;
  await new Promise((done) => {
    speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 2000);
  });
}
sky.on("say", async ({ id, text, language }) => {
  saying = id;
  const ended = () => sky.send("said", id);
  await voicesReady();
  if (saying !== id) return;
  const voice = voiceFor(language);
  // No voice for this language. The words are on the screen.
  if (!voice) return ended();
  const speech = new SpeechSynthesisUtterance(text);
  speech.voice = voice;
  speech.lang = voice.lang;
  speech.onend = speech.onerror = ended;
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
});
sky.on("hush", () => {
  saying = 0;
  speechSynthesis.cancel();
});
