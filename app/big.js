// The AI's answer, large on the screen. This decides what's shown and for how
// long. The window only draws it and takes no clicks.
const plain = (text) =>
  text
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/^[^\S\n]*(?:#{1,6}|[-*•])[^\S\n]+/gm, "")
    .trim();
// Everything fits on the screen, so the bar doesn't need to show it too. A
// question or an address stays in the bar, where people can act on it.
const fits = (text) => {
  const all = plain(text);
  return all.length <= 90 && !/[\n?？؟]|https?:\/\//.test(all);
};
// The first sentence of a longer answer.
function lead(text) {
  if (fits(text)) return plain(text);
  const [first] = plain(text).split(/(?<=[.!?؟]["”’)]?)\s+|(?<=[。！？])|\n/);
  if (first.length <= 120) return first;
  const cut = first.slice(0, 118);
  // Some languages have no spaces to cut at.
  return cut.slice(0, cut.lastIndexOf(" ") + 1 || cut.length).trim() + "…";
}
// Long enough to read it once without hurrying.
const hold = (text) => Math.min(8000, Math.max(2000, 1500 + 60 * text.length));

class BigWords {
  // leftOut: whether pictures of the screen really go without this window.
  constructor({ win, bounds, leftOut = () => true }) {
    Object.assign(this, { win, bounds, leftOut });
  }
  show(text) {
    const { win } = this;
    if (!text || win.isDestroyed()) return false;
    clearTimeout(this.timer);
    clearTimeout(this.hiding);
    if (!win.isVisible()) {
      win.setBounds(this.bounds());
      win.setContentProtection(true);
      win.showInactive();
      // Windows 10 can't leave out a see-through window. An AI would read it.
      if (!this.leftOut()) {
        win.hide();
        return false;
      }
    }
    win.webContents.send("words", text);
    this.timer = setTimeout(() => this.fade(), hold(text));
    return true;
  }
  // Whether the bar can leave out the answer.
  answer(text) {
    return this.show(lead(text)) && fits(text);
  }
  fade() {
    if (this.win.isDestroyed()) return;
    this.win.webContents.send("words", "");
    this.hiding = setTimeout(() => this.clear(), 450);
  }
  // Right away, for Stop, a question or a new request.
  clear() {
    clearTimeout(this.timer);
    clearTimeout(this.hiding);
    if (this.win.isDestroyed() || !this.win.isVisible()) return;
    this.win.hide();
    this.win.webContents.send("clear");
  }
}
module.exports = { BigWords, fits, hold, lead };
