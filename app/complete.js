const { navigation, plain } = require("./commands");
const { numberCommand } = require("./controls/numbers");

// Are these words a whole built-in command, so Tellhand can act after a short
// pause? This only decides how long to wait. It never runs anything.
// “Click” can go on with “the second tab”, and typed words or a pressed key
// may be only the start. Those wait, and so does anything for the AI.
// “Save” can go on with “it as budget”, and “copy” with “the second row”.
const mayGoOn =
  /^(?:copy|cut|paste|undo|redo|save|print|close|refresh|reload|mute|unmute|minimize|maximize|bookmark|make|underline (?:it|this))\b/;
function complete(text, shortcuts, language) {
  if (["show", "hide"].includes(numberCommand(text, false, language)))
    return true;
  const step = shortcuts.peek(text, language);
  if (["scroll", "open", "copy_region"].includes(step?.action)) return true;
  return (
    step?.action === "press" &&
    (navigation(step) ||
      !(/^press\b/.test(plain(text)) || mayGoOn.test(plain(text))))
  );
}
module.exports = { complete };
