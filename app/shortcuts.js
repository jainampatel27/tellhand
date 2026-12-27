// Each phrase maps to one action. Keep unrecognized clauses intact for the model.
const keys = {
  "new tab": "primary+t",
  "open a new tab": "primary+t",
  "open new tab": "primary+t",
  "next tab": "ctrl+tab",
  "previous tab": "ctrl+shift+tab",
  "last tab": "primary+9",
  "reopen closed tab": "primary+shift+t",
  "reopen the last tab": "primary+shift+t",
  "address bar": "primary+l",
  "select the address bar": "primary+l",
  "focus the address bar": "primary+l",
  "find on page": "primary+f",
  "find on this page": "primary+f",
  "zoom in": "primary+=",
  "zoom out": "primary+-",
  "reset zoom": "primary+0",
  "actual size": "primary+0",
  "page down": "pagedown",
  "page up": "pageup",
  "select all": "primary+a",
  "copy selection": "primary+c",
  "copy the selection": "primary+c",
  "copy selected text": "primary+c",
  "bold the selection": "primary+b",
  "bold selected text": "primary+b",
  "italicize the selection": "primary+i",
  "italicize selected text": "primary+i",
  "underline the selection": "primary+u",
  "underline selected text": "primary+u",
};
// Other ways people say them. Each group is one shortcut, on a Mac and elsewhere.
const everyday = [
  [["primary+c"], "copy", "copy this", "copy that", "copy it"],
  [["primary+x"], "cut", "cut this", "cut that", "cut it"],
  [
    ["primary+v"],
    "paste",
    "paste it",
    "paste this",
    "paste that",
    "paste here",
  ],
  [["primary+z"], "undo", "undo that", "undo this", "undo it"],
  [["primary+shift+z", "primary+y"], "redo", "redo that", "redo it"],
  [["primary+s"], "save", "save this", "save it", "save file", "save the file"],
  [["primary+p"], "print", "print this", "print this page"],
  [["primary+n"], "new window", "open a new window", "open new window"],
  [["primary+w"], "close tab", "close this tab", "close the tab"],
  [
    ["primary+r"],
    ...["refresh", "refresh the page", "refresh page", "refresh this page"],
    ...["reload", "reload the page", "reload page", "reload this page"],
  ],
  [["primary+d"], "bookmark this page"],
  [["primary+b"], "make it bold", "make this bold"],
  [["primary+i"], "make it italic", "make this italic"],
  [["primary+u"], "underline it", "underline this"],
  [["primary+up", "ctrl+home"], "scroll to top", "go to the top"],
  [["primary+down", "ctrl+end"], "scroll to bottom", "go to the bottom"],
];
const said = new Map(
  everyday.flatMap(([chords, ...phrases]) =>
    phrases.map((phrase) => [phrase, chords]),
  ),
);
// For the window in front and the sound. A Mac has a shortcut for some of these,
// and Windows for all of them.
const macKeys = {
  closewindow: "primary+w",
  minimizewindow: "primary+m",
  fullscreen: "ctrl+primary+f",
  "meta+tab": "ctrl+up",
  volumeup: "volumeup",
  volumedown: "volumedown",
  volumemute: "volumemute",
};
const windowsKeys = new Map(
  [
    ["closewindow", "close window", "close this window", "close the window"],
    ["minimizewindow", "minimize", "minimize window", "minimize this window"],
    ["minimizewindow", "minimize the window", "minimize it"],
    ["maximizewindow", "maximize", "maximize window", "maximize this window"],
    ["maximizewindow", "maximize the window", "maximize it"],
    ["restorewindow", "restore window", "restore this window"],
    ["meta+left", "snap left", "snap window left", "move window to the left"],
    ["meta+right", "snap right", "snap window right"],
    ["meta+right", "move window to the right"],
    ["meta+d", "show desktop", "show the desktop", "show my desktop"],
    ["meta+tab", "task view", "show all windows"],
    ["ctrl+escape", "start menu", "open start menu", "open the start menu"],
    ["fullscreen", "full screen", "make it full screen", "exit full screen"],
    ["volumeup", "volume up", "turn up the volume", "turn the volume up"],
    ["volumeup", "louder", "make it louder"],
    ["volumedown", "volume down", "turn down the volume"],
    ["volumedown", "turn the volume down", "quieter", "make it quieter"],
    ["volumemute", "mute", "unmute", "mute the sound", "unmute the sound"],
    ["playpause", "pause music", "pause the music", "pause the song"],
    ["playpause", "resume music", "resume the music", "play the music"],
    ["nexttrack", "next song", "next track", "skip song", "skip this song"],
    ["previoustrack", "previous song", "previous track", "last song"],
  ].flatMap(([chord, ...phrases]) => phrases.map((phrase) => [phrase, chord])),
);
const navigation = {
  "go back": ["primary+[", "alt+left"],
  "go forward": ["primary+]", "alt+right"],
  "switch apps": ["primary+tab", "alt+tab"],
  "scroll to the top": ["primary+up", "ctrl+home"],
  "scroll to the bottom": ["primary+down", "ctrl+end"],
  "start of line": ["primary+left", "home"],
  "end of line": ["primary+right", "end"],
  "select to the start of the line": ["primary+shift+left", "shift+home"],
  "select to the end of the line": ["primary+shift+right", "shift+end"],
  "select previous word": ["alt+shift+left", "ctrl+shift+left"],
  "select next word": ["alt+shift+right", "ctrl+shift+right"],
};
const press = (text) => ({ action: "press", text });
function shortcut(text, platform) {
  if (Object.hasOwn(navigation, text))
    return press(navigation[text][platform === "darwin" ? 0 : 1]);
  if (Object.hasOwn(keys, text)) return press(keys[text]);
  const chords = said.get(text);
  if (chords) return press(platform === "darwin" ? chords[0] : chords.at(-1));
  const system = windowsKeys.get(text);
  if (system && platform === "win32") return press(system);
  if (system && platform === "darwin" && Object.hasOwn(macKeys, system))
    return press(macKeys[system]);
  const relative =
    /^(?:go|switch) to (?:the )?((?:next|previous|last) tab)$/.exec(text);
  if (relative) return press(keys[relative[1]]);
  const tab = /^(?:go to |switch to )?tab ([1-9])$/.exec(text);
  if (tab) return press("primary+" + tab[1]);
  const arrow = /^press (?:the )?(left|right|up|down) arrow(?: key)?$/.exec(
    text,
  );
  if (arrow) return press(arrow[1]);
  const scroll =
    /^scroll (up|down)(?: (a (?:little(?: bit)?|bit)(?: more)?|a lot|more|again|\d+))?$/.exec(
      text,
    );
  if (scroll) {
    const [, direction, amount] = scroll;
    const dy =
      amount === "a lot"
        ? 1800
        : amount?.startsWith("a ")
          ? 200
          : !amount || amount === "more" || amount === "again"
            ? 600
            : Number(amount);
    return { action: "scroll", dy: direction === "up" ? -dy : dy };
  }
  if (/^(?:right|double)[ -]click$/.test(text))
    return {
      action: text.startsWith("right") ? "right_click" : "double_click",
    };
  if (/^(?:take a |copy a )?screenshot$/.test(text))
    return { action: "copy_region", x: 0, y: 0, w: 1000, h: 1000 };
}
module.exports = { shortcut };
